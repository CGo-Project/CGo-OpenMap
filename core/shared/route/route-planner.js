/**
 * CGo OpenMap - 路线规划内核（共享层）
 *
 * ⚠️ 临时共享位置：本文件与 stacard-engine.js 等同处 core/shared/，
 * 由沈阳、大连、长春三城共用，计划随共享层整体迁入 core/。
 *
 * 职责边界
 * - 本文件负责：网络索引构建、Dijkstra 寻路、步骤压缩。**不含任何城市数据**。
 * - 城市侧负责：把本站数据整理成 network（线路站序、区间用时、换乘代价、出站步行）。
 *
 * 为什么状态必须含「行车方向」
 *   只按站点建图会允许「中途掉头」，算出图上根本不存在的走法。状态取
 *   (站, 线, 支, 方向) 四元组，与香港实现的做法一致。
 *
 * 为什么不做班次时刻匹配
 *   采用频率式图：乘车按区间用时累加、换乘计一次固定代价（等车 + 站内步行），
 *   不逐班次对齐时刻表。需要体现候车时间时，由城市侧在 xfer 钩子里调。
 *
 * network 契约（由城市适配器提供）
 * {
 *   lines: [{
 *     id: "SYM01",
 *     ways: [["0101","0102",...]],   // 站序；分支线多条 way，环线需 loop: true
 *     loop: false,                    // 环线：末站与首站相接，方向取模
 *     hop(a, b) -> number|null,       // a→b 区间用时（分钟）；null 视为不可通行
 *     xfer(sid, fromLine, toLine) -> number|null   // 可选：该站换乘代价覆盖
 *   }],
 *   stations: { "0101": { type: "dot"|"tsf"|"no" } },  // type "no" 一律不可达
 *   walk: { "0101": [{ to: "0201", minutes: 6 }] },     // 出站虚拟换乘，双向须各写一次
 *   xferMinutes: 2                                       // 同站换乘默认代价
 * }
 *
 * plan() 返回
 * {
 *   minutes, stops, transfers,
 *   steps: [
 *     { t: "ride", line, way, dir, stops: [sid...], minutes, km },
 *     { t: "xfer", at, fromLine, toLine, minutes },
 *     { t: "walk", a, b, minutes, free, kind }   // kind: transfer | board | exit
 *   ]
 * }
 *
 * transfers 口径：站内换乘 (xfer) 与「下车 → 出站步行 → 再上车」(walk.kind === "transfer")
 * 各计一次换乘；起点出站步行上车 (board) 与下车后步行直达终点 (exit) 属于进出站步行，不计换乘。
 */
(function () {
    "use strict";

    const DEFAULT_XFER_MINUTES = 2;
    const INF = Infinity;

    /** 最小二叉堆；元素 [cost, key]。避免用数组 sort 冒充堆 */
    function createHeap() {
        const heap = [];
        const swap = (i, j) => { const t = heap[i]; heap[i] = heap[j]; heap[j] = t; };
        return {
            get size() { return heap.length; },
            push(cost, key) {
                heap.push([cost, key]);
                let i = heap.length - 1;
                while (i > 0) {
                    const parent = (i - 1) >> 1;
                    if (heap[parent][0] <= heap[i][0]) break;
                    swap(parent, i);
                    i = parent;
                }
            },
            pop() {
                if (!heap.length) return null;
                const top = heap[0];
                const last = heap.pop();
                if (heap.length) {
                    heap[0] = last;
                    let i = 0;
                    for (;;) {
                        const l = 2 * i + 1, r = l + 1;
                        let min = i;
                        if (l < heap.length && heap[l][0] < heap[min][0]) min = l;
                        if (r < heap.length && heap[r][0] < heap[min][0]) min = r;
                        if (min === i) break;
                        swap(min, i);
                        i = min;
                    }
                }
                return top;
            }
        };
    }

    /**
     * 建立规划器
     * @param {object} network 见文件头契约
     */
    function create(network) {
        const stations = network?.stations || {};
        const walkMap = network?.walk || {};
        const defaultXfer = Number.isFinite(network?.xferMinutes)
            ? Number(network.xferMinutes) : DEFAULT_XFER_MINUTES;
        const lines = (network?.lines || []).filter((line) => !line.exclude && Array.isArray(line.ways));
        const lineById = new Map(lines.map((line) => [line.id, line]));

        /** 站 → 可乘状态（线路 / 支 / 该支内下标） */
        const boardable = new Map();
        lines.forEach((line) => {
            line.ways.forEach((way, wi) => {
                way.forEach((sid, idx) => {
                    if (!boardable.has(sid)) boardable.set(sid, []);
                    boardable.get(sid).push({ lineId: line.id, wi, idx });
                });
            });
        });

        /**
         * 能否在该站上下车：未开通车站（type "no"）不行。
         * 起讫点、上车站、换乘落地都以此为准。
         */
        const canBoardAt = (sid) => stations[sid]?.type !== "no";

        /**
         * 能否乘车经过该站。
         *
         * 未开通车站里还要再分两种：落在未开通区段上的（整线未开通，如长春 5 号线）
         * 连穿过都不行；已开通线路上的暂缓开通站（如北京陶然桥）则列车照常经过、
         * 只是不停车——所以能穿过。这个区别由 route-data 在建图时判定并写入 passThrough。
         * stations 未收录的站按可用处理，避免数据不全而阻塞。
         */
        const passable = (sid) => {
            const station = stations[sid];
            if (!station || station.type !== "no") return true;
            return Boolean(station.passThrough);
        };

        /**
         * 贯通直通索引：`衔接站|从线|到线` → 声明。
         * 命中即表示这两条线在该站跑的是同一列车（如大连 3 号线支线 ⇄ 13 号线在九里贯通），
         * 通过时既不算换乘、也不付换乘耗时——乘客是坐在车上过去的，没有下车再上车这回事。
         */
        const throughMap = new Map(
            (network.through || []).map((pair) => [`${pair.at}|${pair.from}|${pair.to}`, pair])
        );

        const stateKey = (sid, lineId, wi, dir) => `${sid}|${lineId}|${wi}|${dir}`;

        /** 沿当前状态前进一步；越界且非环线则无去路 */
        function step(state) {
            const line = lineById.get(state.lineId);
            if (!line) return null;
            const way = line.ways[state.wi];
            let i = state.idx + state.dir;
            if (i < 0 || i >= way.length) {
                if (!line.loop) return null;
                i = (i + way.length) % way.length;
            }
            if (line.loop && i === state.idx) return null;
            return { sid: way[i], idx: i };
        }

        /** 该方向是否有车可上（非环线时端点站的反向不可上） */
        function hasService(line, wi, idx, dir) {
            if (line.loop) return true;
            const next = idx + dir;
            return next >= 0 && next < line.ways[wi].length;
        }

        /**
         * 从 (way, idx) 沿 dir 一路往前，能否经过 target；环线两个方向都算能到。
         * 给「贯通声明带方向」用：城市可以声明「只在某一侧贯通」（如苏州有轨 2 / 5 号线
         * 只在航船浜往苏州新区火车站方向是同一列车，往龙康路 / 文昌路方向要换车）。
         */
        function leadsTo(line, wi, idx, dir, target) {
            if (!target) return true;
            if (line.loop) return true;
            const way = line.ways[wi];
            for (let i = idx + dir; i >= 0 && i < way.length; i += dir) {
                if (String(way[i]) === target) return true;
            }
            return false;
        }

        function hopMinutes(line, a, b) {
            const value = typeof line.hop === "function" ? line.hop(a, b) : null;
            return Number.isFinite(value) ? value : null;
        }

        /**
         * 站内换乘用时（分钟）。城市的线路对象可用 `xfer(sid, fromLine, toLine, fromDir, toDir)`
         * 按「换乘站 + 线路对 + 方向」给出精确值（见 route-data.js 的 transferAt）；
         * 返回非有限值时用全城默认值。
         */
        function xferMinutes(sid, fromLine, toLine, fromDir, toDir) {
            const line = lineById.get(toLine);
            const value = typeof line?.xfer === "function"
                ? line.xfer(sid, fromLine, toLine, fromDir, toDir) : null;
            return Number.isFinite(value) ? value : defaultXfer;
        }

        /** 该换乘的换乘方式文案（同台/节点/站厅/通道换乘），城市未配置时为空串 */
        function xferModeName(sid, fromLine, toLine, fromDir, toDir) {
            const line = lineById.get(toLine);
            const value = typeof line?.xferMode === "function"
                ? line.xferMode(sid, fromLine, toLine, fromDir, toDir) : null;
            return value ? String(value) : "";
        }

        function hopKm(line, a, b) {
            const value = typeof line.hopKm === "function" ? line.hopKm(a, b) : null;
            return Number.isFinite(value) ? value : null;
        }

        /**
         * 计费系统：同一系统内连续乘车合并计费（地铁网内换乘免费），跨系统重新购票。
         * 默认与制式一致；城市用 fareSystems 把同一制式下各自购票的线路拆开
         * ——浑南有轨换乘线路、大连 201 与 202、长春 G54 与 G55 都属此列。
         */
        const lineSystem = (lineId) => {
            const line = lineById.get(String(lineId).split("#")[0]);
            return line?.system || line?.mode || "metro";
        };

        /**
         * 多目标：图结构完全不变，只是每条边取不同权重，因此只需一份 Dijkstra。
         * 「最省」用的是边际票价值近似（有轨单价高于地铁），而非严格票价——
         * 票价不可分解为边权和（分段计价是非线性的），最终票价由 computeFare 按实际里程结算。
         * 步行边分两种：boardingWalk 是「下车 → 出站步行 → 再上车」的出站换乘，
         * walk 是起点步行上车 / 下车后步行直达终点。除「最少换乘」外两者权重一致。
         */
        const OBJECTIVES = {
            time: {
                label: "时间最快",
                hop: (line, a, b) => hopMinutes(line, a, b),
                xfer: (sid, from, to, fromDir, toDir) => xferMinutes(sid, from, to, fromDir, toDir),
                walk: (minutes) => minutes,
                boardingWalk: (minutes) => minutes
            },
            /**
             * 注：**没有「距离最短」目标**。
             * 乘客更关心少换乘与时间短；而且在轨道交通里最短距离与观感关系不大，
             * 刻意追求最短距离常反而更耗时（直线走廊未必有直达车，多一次换乘就多几分钟）。
             * 各城市的候选项统一为「时间最快 / 最少换乘 / 票价最低」三种，
             * 不设按城市开关 —— 曾经用 disabledObjectives 让个别城市单独撤下，
             * 现改为全部城市一致（需求：所有城市都不再计算距离最短方案）。
             *
             * 里程本身仍然保留：结果里的 distance 字段、等时圈的用时口径、
             * 按段计价线路的结算等都要用它，只是不再作为一种**寻路目标**。
             */
            /**
             * 「最少换乘」：换乘次数是主目标（每次换乘计 1，出站换乘同样计 1），
             * 区间用时缩到远小于 1 作为次目标，使换乘次数相同时仍倾向耗时更短的走法，
             * 避免为了少换乘而绕出任意长的路径。进出站步行不计换乘，只留极小时间项。
             */
            transfers: {
                label: "最少换乘",
                hop: (line, a, b) => {
                    const minutes = hopMinutes(line, a, b);
                    return Number.isFinite(minutes) ? minutes * 1e-4 : null;
                },
                xfer: () => 1,
                walk: (minutes) => minutes * 1e-4,
                boardingWalk: (minutes) => 1 + minutes * 1e-4
            },
            fare: {
                label: "票价最低",
                hop: (line, a, b) => {
                    const km = hopKm(line, a, b);
                    return km === null ? null : km * (line.mode === "tram" ? 1.6 : 1);
                },
                xfer: () => 0.5,
                walk: (minutes) => minutes,
                boardingWalk: (minutes) => minutes
            }
        };

        /**
         * 规划一条路径。
         *
         * `options.full` 为真时**跑满**：不按终点截断，一直搜到堆空，返回
         * `Map<车站 ID, 该目标下的最优代价>`。`extremes` 靠它一次拿到"某起点到全网"的代价 ——
         * 单目标寻路要凑出全网极值得 N² 次（百余座站就是上万次），色标一算就要好几秒。
         * 状态定义、松弛规则、换乘与步行边的处理仍只有这一份，跑满只是不提前停。
         *
         * @returns {object|Map|null} 不可达或起讫点未开通时返回 null
         */
        function plan(from, to, objectiveKey = "time", options) {
            /**
             * 虚拟中途点（共享层中立能力）：options.vias = [sid, …]
             * 逐段规划后拼接，用于「强行经过某站」的查询（例如要求必须经过某座
             * 换乘闸机型车站）。共享层不理解为何要经过，只负责拼接。
             * 递归时清空 vias，避免自我递归。
             */
            const vias = Array.isArray(options?.vias) ? options.vias.filter(Boolean) : null;
            if (vias && vias.length && from && to) {
                /**
                 * 节点可写成字符串（只表示经过）或 { id, banLines }（从该节点出发的那一段
                 * 禁乘这些线路）。后者用于「必须从特定线路进入某站」的强制经由。
                 */
                /**
                 * 节点字段：
                 *   banIn  —— 到达该站这一段禁乘的线路（逼你换别的线进站）
                 *   banOut —— 从该站出发这一段禁乘的线路（逼你换别的线出站）
                 *   banLines 是 banIn 的旧写法，保留兼容。
                 */
                const asNode = (v) => {
                    if (typeof v === "string") return { id: v, banIn: null, banOut: null };
                    const o = v || {};
                    return {
                        id: o.id,
                        banIn: o.banIn || o.banLines || null,
                        banOut: o.banOut || null
                    };
                };
                const nodes = [from, ...vias.filter((v) => {
                    const id = typeof v === "string" ? v : v && v.id;
                    return id && id !== from && id !== to;
                }), to].map(asNode);
                const chain = nodes.map((n) => n.id);
                // 调用方传入的全局禁线必须保留：下面只叠加本段两端节点的 banOut / banIn，
                // 不能直接覆盖，否则 { vias, banLines } 同时出现时全局禁线会静默失效。
                const inheritedBan = [].concat(options?.banLines || []).filter(Boolean);
                const legs = [];
                for (let i = 1; i < nodes.length; i += 1) {
                    const legBan = [].concat(
                        inheritedBan,
                        nodes[i - 1].banOut || [],
                        nodes[i].banIn || []
                    ).filter(Boolean).map((x) => String(x).split("#")[0]);
                    const leg = plan(nodes[i - 1].id, nodes[i].id, objectiveKey, {
                        ...options,
                        vias: null,
                        banLines: [...new Set(legBan)]
                    });
                    if (!leg) return null;
                    legs.push(leg);
                }
                /**
                 * 换乘型经由（options.viaTransfer = true）：
                 * 「经过某站」不等于「在该站换乘」。拼接后逐段核对 ——
                 * 上一段的末段线路与下一段的首段线路必须不同，否则说明只是同一趟车
                 * 穿过该站，不构成换乘闸机计费，直接判定本次经由无解。
                 */
                if (options?.viaTransfer === true) {
                    for (let i = 1; i < legs.length; i += 1) {
                        const prevRides = (legs[i - 1].steps || []).filter((x) => x.t === "ride");
                        const nextRides = (legs[i].steps || []).filter((x) => x.t === "ride");
                        const arriveLine = prevRides.length
                            ? String(prevRides[prevRides.length - 1].line || "").split("#")[0] : null;
                        const departLine = nextRides.length
                            ? String(nextRides[0].line || "").split("#")[0] : null;
                        if (!arriveLine || !departLine || arriveLine === departLine) return null;
                    }
                }
                /**
                 * 段之间必须插入换乘步骤：否则下游（面板）看到「上一段最后一段ride」
                 * 紧跟「下一段第一段ride」且中间没有 xfer，会判定为**同一列车贯通**，
                 * 于是把前后两条线合并成一条并沿用后一条线的终点站名。
                 */
                const steps = [];
                let xferTotal = 0;
                legs.forEach((leg, i) => {
                    if (i > 0) {
                        const prevRides = (legs[i - 1].steps || []).filter((x) => x.t === "ride");
                        const nextRides = (leg.steps || []).filter((x) => x.t === "ride");
                        const fromLine = prevRides.length
                            ? String(prevRides[prevRides.length - 1].line).split("#")[0] : null;
                        const toLine = nextRides.length
                            ? String(nextRides[0].line).split("#")[0] : null;
                        // 换乘发生在两段的交汇站，即第 i 段的起点（chain[i]）
                        const at = chain[i];
                        const mm = xferMinutes(at, fromLine, toLine,
                            prevRides.length ? prevRides[prevRides.length - 1].dir : null,
                            nextRides.length ? nextRides[0].dir : null);
                        xferTotal += mm;
                        steps.push({ t: "xfer", at, minutes: mm, from: fromLine, to: toLine });
                    }
                    steps.push(...(leg.steps || []));
                });
                const minutes = legs.reduce((n, l) => n + (l.minutes || 0), 0) + xferTotal;
                const stops = legs.reduce((n, l) => n + (l.stops || 0), 0);
                const distance = Math.round(legs.reduce((n, l) => n + (l.distance || 0), 0) * 10) / 10;
                const transfers = legs.reduce((n, l) => n + (l.transfers || 0), 0) + Math.max(0, legs.length - 1);
                return { minutes, stops, transfers, distance, fare: computeFare(steps), steps, vias: chain.slice(1, -1) };
            }
            const objective = OBJECTIVES[objectiveKey] || OBJECTIVES.time;
            /** 禁乘线路：经由（vias）逐段禁线依赖它，供「某一段不走某条线」使用 */
            const banned = new Set((options?.banLines || []).map((x) => String(x).split("#")[0]));
            /** 站内换乘优先：true 时禁止「付费出站换乘」（出站再进站，等于买两张票） */
            const noPaidWalk = options?.noPaidWalk === true;
            /**
             * 线路代价（分钟/跳）：城市用它表达「尽量少坐某条线」。
             * 软约束 —— 该线是唯一解法时照常乘坐（机场、大数据、首占只有快线）。
             */
            const linePenalty = options?.linePenalty || null;
            const linePenaltyPerKm = options?.linePenaltyPerKm || null;
            /**
             * 线路代价：城市用它表达「尽量少坐某条线」。
             *   linePenalty      : { 线路ID: 分钟/跳 }
             *   linePenaltyPerKm : { 线路ID: 分钟/公里 } —— 快线按里程计费时用它更贴合
             * 软约束：该线是唯一解法时照常乘坐（机场 / 大数据 / 首占 只有快线）。
             */
            const penaltyOf = (lineId, a, b) => {
                const base = String(lineId).split("#")[0];
                let total = 0;
                if (linePenalty) {
                    const v = Number(linePenalty[base] ?? linePenalty[lineId]);
                    if (Number.isFinite(v)) total += v;
                }
                if (linePenaltyPerKm) {
                    const rate = Number(linePenaltyPerKm[base] ?? linePenaltyPerKm[lineId]);
                    if (Number.isFinite(rate) && rate > 0) {
                        const km = hopKm(lineById.get(lineId), a, b);
                        if (Number.isFinite(km)) total += km * rate;
                    }
                }
                return total;
            };

            const full = options?.full === true;
            if (!from) return null;
            if (!canBoardAt(from)) return null;
            if (!full && !to) return null;
            if (to && !canBoardAt(to)) return null;
            if (to && from === to) return { minutes: 0, stops: 0, transfers: 0, distance: 0, fare: 0, steps: [] };

            const dist = new Map();
            const prev = new Map();
            const heap = createHeap();

            const relax = (key, cost, fromKey, info) => {
                const known = dist.get(key);
                if (known !== undefined && known <= cost) return;
                dist.set(key, cost);
                prev.set(key, { from: fromKey, info });
                heap.push(cost, key);
            };

            /** 在某站登上所有可乘状态；info 记录这次上车前发生了什么（起点 / 换乘 / 步行） */
            const board = (sid, base, fromKey, info) => {
                if (!canBoardAt(sid)) return;
                (boardable.get(sid) || []).forEach(({ lineId, wi, idx }) => {
                    const line = lineById.get(lineId);
                    if (banned.size && banned.has(String(lineId)) || banned.has(String(lineId).split("#")[0])) return;
                    [1, -1].forEach((dir) => {
                        if (!hasService(line, wi, idx, dir)) return;
                        relax(stateKey(sid, lineId, wi, dir), base, fromKey, info);
                    });
                });
            };

            board(from, 0, null, null);
            // 起点直接出站步行：属于前往乘车，不计换乘
            (walkMap[from] || []).forEach((link) => {
                if (noPaidWalk && link.free === false) return;
                const minutes = Number(link.minutes) || 0;
                board(link.to, objective.walk(minutes), null,
                    { t: "walk", a: from, b: link.to, minutes, free: link.free !== false });
            });

            let goalKey = null;
            while (heap.size) {
                const top = heap.pop();
                if (!top) break;
                const [cost, key] = top;
                if (cost > (dist.get(key) ?? INF)) continue;
                const [sid, lineId, wiRaw, dirRaw] = key.split("|");
                const wi = Number(wiRaw), dir = Number(dirRaw);
                if (to && sid === to) { goalKey = key; break; }

                const line = lineById.get(lineId);
                // ① 乘车：前进一站（idx 由站序反查，故状态键无需携带下标）
                const idx = line.ways[wi].indexOf(sid);
                const next = idx < 0 ? null : step({ lineId, wi, idx, dir });
                if (next && passable(next.sid)) {
                    const minutes = hopMinutes(line, sid, next.sid);
                    const weight = objective.hop(line, sid, next.sid);
                    // 该目标缺数据（如区间无坐标）时退化为时间口径，保证各目标的连通性一致
                    const stepCost = (Number.isFinite(weight) ? weight : minutes) + penaltyOf(lineId, sid, next.sid);
                    if (stepCost !== null) {
                        relax(stateKey(next.sid, lineId, wi, dir), cost + stepCost, key, { t: "ride", line: lineId });
                    }
                }

                // 被穿过的未开通车站：列车只是经过，不能在此下车换乘或出站（只能继续乘车）
                if (!canBoardAt(sid)) continue;

                // ② 同站换乘：切到本站其他线路（同线不同支也算换乘）。
                //    命中贯通声明的则不是换乘——那是同一列车换了条线继续开，代价为 0。
                (boardable.get(sid) || []).forEach(({ lineId: toLineId, wi: toWi, idx: toIdx }) => {
                    if (banned.size && banned.has(String(toLineId)) || banned.has(String(toLineId).split("#")[0])) return;
                    if (toLineId === lineId && toWi === wi) return;
                    if (!lineById.has(toLineId)) return;
                    const throughPair = throughMap.get(`${sid}|${lineId}|${toLineId}`) || null;
                    const toLine = lineById.get(toLineId);
                    [1, -1].forEach((toDir) => {
                        if (!hasService(toLine, toWi, toIdx, toDir)) return;
                        // 贯通可以只声明一侧：声明了 toward 时，只有沿该方向能坐到 toward 才算同一列车，
                        // 反方向 / 另一条支线仍按正常换乘计（苏州有轨 2 / 5 号线即如此）
                        const direct = throughPair
                            && (!throughPair.toward || leadsTo(toLine, toWi, toIdx, toDir, String(throughPair.toward)))
                            ? throughPair : null;
                        // 换乘方式（同台/节点/站厅/通道换乘）与用时都可能与方向有关
                        // （「同向同台」：同向恰好同台、反向要绕对面站台），
                        // 故对每个 toDir 单独问一次。
                        const dirMinutes = direct ? 0 : xferMinutes(sid, lineId, toLineId, dir, toDir);
                        const dirWeight = direct ? 0 : objective.xfer(sid, lineId, toLineId, dir, toDir);
                        const dirMode = direct ? "" : xferModeName(sid, lineId, toLineId, dir, toDir);
                        relax(stateKey(sid, toLineId, toWi, toDir), cost + dirWeight, key,
                            direct
                                ? { t: "xfer", at: sid, fromLine: lineId, toLine: toLineId, minutes: 0, through: true, name: direct.name, mode: dirMode }
                                : { t: "xfer", at: sid, fromLine: lineId, toLine: toLineId, minutes: dirMinutes, mode: dirMode });
                    });
                });

                // ③ 出站步行换乘；步行落地即终点站时属于出站到达，不计换乘
                (walkMap[sid] || []).forEach((link) => {
                    const minutes = Number(link.minutes) || 0;
                    const toGoal = Boolean(to) && String(link.to) === String(to);
                    /**
                     * 「仅站内换乘」只约束**换乘**：付费出站后走到终点属于「出站步行」，
                     * 不是换乘，不该被禁（例如 三叉街 1号线 → 三叉街(滨海快线)，
                     * 出站穿过商场即可到达）。
                     */
                    if (noPaidWalk && link.free === false && !toGoal) return;
                    const weight = toGoal ? objective.walk(minutes) : objective.boardingWalk(minutes);
                    board(link.to, cost + weight, key,
                        { t: "walk", a: sid, b: link.to, minutes, free: link.free !== false });
                });
            }

            // 跑满模式：把状态代价按车站聚合取最优，交调用方去取极值
            if (full) {
                const best = new Map();
                dist.forEach((cost, key) => {
                    const sid = key.slice(0, key.indexOf("|"));
                    if (!canBoardAt(sid)) return;      // 不可上车的站不能当终点
                    const known = best.get(sid);
                    if (known === undefined || cost < known) best.set(sid, cost);
                });
                return best;
            }

            if (!goalKey) return null;

            // ── 回溯并压缩为步骤 ──────────────────────────────────────────────
            const chain = [];
            for (let key = goalKey; key; ) {
                const entry = prev.get(key);
                chain.unshift({ key, info: entry?.info || null });
                key = entry?.from || null;
            }

            const steps = [];
            let ride = null;
            let cursor = from;   // 当前所在站：用于给 ride 段补上「上车站」
            const flush = () => { if (ride) { steps.push(ride); ride = null; } };

            chain.forEach(({ key, info }) => {
                if (!info) return;                      // 起点状态本身
                if (info.t === "xfer") {
                    // 记录「上一段乘车」的方向，作为换乘的来向 —— 换乘方式与用时
                    // 可能随方向不同（「同向同台」），下游要按它复算。
                    const fromDir = ride ? ride.dir : null;
                    flush();
                    // 整条透传：贯通衔接会多带 through / name 两个字段给下游按「同一列车」展示
                    steps.push({ ...info, fromDir });
                    cursor = info.at;
                    return;
                }
                if (info.t === "walk") {
                    flush();
                    steps.push({
                        t: "walk", a: info.a, b: info.b,
                        minutes: info.minutes, free: info.free !== false
                    });
                    cursor = info.b;
                    return;
                }
                const [sid, lineId, wiRaw, dirRaw] = key.split("|");
                const wi = Number(wiRaw), dir = Number(dirRaw);
                if (!ride || ride.line !== lineId || ride.wi !== wi || ride.dir !== dir) {
                    flush();
                    ride = { t: "ride", line: lineId, wi, dir, stops: [cursor], minutes: 0, km: 0 };
                }
                const minutes = hopMinutes(lineById.get(lineId), cursor, sid);
                const km = hopKm(lineById.get(lineId), cursor, sid);
                ride.stops.push(sid);
                ride.minutes += minutes === null ? 0 : minutes;
                ride.km += km === null ? 0 : km;
                cursor = sid;
            });
            flush();

            // 出站步行的语义按上下文定位：夹在乘车段之间才是换乘，起点步行上车 / 下车后
            // 步行直达终点都只是进出站步行——这与寻路时 walk / boardingWalk 的权重口径一致
            steps.forEach((step, index) => {
                if (step.t !== "walk") return;
                const riddenBefore = steps.slice(0, index).some((item) => item.t === "ride");
                const riddenAfter = steps.slice(index + 1).some((item) => item.t === "ride");
                step.kind = riddenBefore && riddenAfter ? "transfer" : riddenBefore ? "exit" : "board";
            });

            const stops = steps.filter((s) => s.t === "ride")
                .reduce((sum, s) => sum + Math.max(0, s.stops.length - 1), 0);
            // 贯通衔接不计入换乘：那是同一列车换了条线继续开，不是下车再上车
            const transfers = steps.filter((s) => (s.t === "xfer" && !s.through)
                || (s.t === "walk" && s.kind === "transfer")).length;
            const distance = Math.round(steps.filter((s) => s.t === "ride")
                .reduce((total, s) => total + (s.km || 0), 0) * 10) / 10;
            // 用时/里程/票价一律由实际步骤结算，不能取该目标下的搜索代价：
            // 各目标的代价量纲不同（分钟 / 公里 / 站数），直接当分钟用会算错
            const minutes = Math.round(steps.reduce((total, s) => total + (s.minutes || 0), 0) * 10) / 10;

            return {
                minutes, stops, transfers, distance,
                fare: computeFare(steps),
                steps
            };
        }

        /**
         * 全网极值：给色标锚定参照 —— 等时圈的红端代表**任意起终点**里最长的用时、
         * 蓝端代表最短的；票价图的粉端代表最高的票价、黄端代表最低的。
         *
         * 早先按几个起点抽样估算，会低估极值（色标就锚不住，换个起点整条色带跟着漂）。
         * 这里改成：每座可上车车站各跑一次**跑满的** Dijkstra（用时一遍），
         * 全起点取极值 —— 那就落在「任意起终点」的字面口径上。
         * 用时的最近 / 最远直接从这一遍里取；票价的最高端取「**耗时最远**」那一对的
         * 结算票价（票价按计费里程分档、随里程单调不减，最长的那趟行程即最高票价），
         * 取值走 cheapestFare（各优先级横比取小），与票价图同一口径。
         * 最低票价就是起步价，问一次价目表即可，不必寻路。
         *
         * 曾经试过「逐站穷举真实最高票价」（横比该站到所有其它站的 cheapestFare），
         * 实测与上述近似口径**结果完全相同**（本城均为 21 元），而耗时从数秒涨到近 30 秒，
         * 故不值得，仍用近似。
         *
         * 代价是每个城市约「6 × 车站数」次寻路（百余座站即近千次，几秒），
         * 由调用方按城市缓存——同一会话里只算这一回。
         */
        function extremes() {
            let minMinutes = Infinity;
            let maxMinutes = 0;
            let minFare = Infinity;
            let maxFare = 0;
            boardable.forEach((_, from) => {
                // 用时：跑满一遍就够（最近 / 最远都在里面，票价上限也借它的「最远」那一对）
                const byTime = plan(from, null, "time", { full: true });
                let farSid = null;
                let farCost = -1;
                if (byTime) {
                    let nearCost = Infinity;
                    byTime.forEach((cost, sid) => {
                        if (sid === from) return;
                        if (cost > farCost) { farCost = cost; farSid = sid; }
                        if (cost < nearCost) nearCost = cost;
                    });
                    if (Number.isFinite(nearCost)) minMinutes = Math.min(minMinutes, nearCost);
                    if (farCost > maxMinutes) maxMinutes = farCost;
                }
                // 票价最高端：耗时最远的那一对（同上，实测与穷举口径一致）
                if (farSid) {
                    const fare = cheapestFare(from, farSid);
                    if (Number.isFinite(fare) && fare > maxFare) maxFare = fare;
                }
                // 最低票价就是该站的起步价（同站进出），不必再跑一次寻路
                const boarding = boardingFare(from);
                if (Number.isFinite(boarding)) minFare = Math.min(minFare, boarding);
            });
            return {
                minutes: { min: Number.isFinite(minMinutes) ? minMinutes : 0, max: maxMinutes },
                fare: { min: Number.isFinite(minFare) ? minFare : 0, max: maxFare }
            };
        }

        /**
         * 计费系统内最短里程：真实计费不认乘客实际走法，而是按「进站—出站」之间的最短里程定价
         * （同一系统内换乘不重复计费，绕行更远也不会多收）。
         * 故在只含该系统线路的子图上跑一次最短路，权重取区间里程；
         * 状态只用车站——计费口径就是物理最短路，与乘客是否改乘无关。
         */
        function minKmWithin(from, to, system) {
            if (!from || !to) return null;
            if (from === to) return 0;
            const dist = new Map([[from, 0]]);
            const heap = createHeap();
            heap.push(0, from);
            while (heap.size) {
                const top = heap.pop();
                if (!top) break;
                const [cost, sid] = top;
                if (cost > (dist.get(sid) ?? INF)) continue;
                if (sid === to) return cost;
                (boardable.get(sid) || []).forEach(({ lineId, wi, idx }) => {
                    const line = lineById.get(lineId);
                    if (!line || lineSystem(line.id) !== system) return;
                    [1, -1].forEach((dir) => {
                        if (!hasService(line, wi, idx, dir)) return;
                        const next = step({ lineId, wi, idx, dir });
                        if (!next || !passable(next.sid)) return;
                        const km = hopKm(line, sid, next.sid);
                        if (km === null) return;
                        const nextCost = cost + km;
                        if (nextCost < (dist.get(next.sid) ?? INF)) {
                            dist.set(next.sid, nextCost);
                            heap.push(nextCost, next.sid);
                        }
                    });
                });
            }
            return null;
        }

        /**
         * 票价结算：同一计费系统内连续乘车合并计费，切到别的系统就分别结算
         * ——浑南有轨「换乘线路乘车须重新购票」、大连 201 与 202 各自购票、
         * 长春 G54 与 G55 各自购票，都由城市用 fareSystems 拆成独立系统表达。
         * 付费出站换乘同样要重新购票：乘客已经出了付费区，同系统也不能并成一段按最低里程计
         * （城市把这类连通登记在 VIRTUAL_TRANSFER_MAP 里，免费的那种在 VIRTUAL_FREE_TRANSFER_MAP）。
         * 每段的计费里程取该段「进站—出站」之间的最短里程，而非所选路线的实际里程；
         * 按段计价的线路（如大连 201 路）改用结算上下文里的实际乘车站序自行判定。
         */
        function computeFare(steps) {
            const rules = network?.fare;
            if (!rules) return null;
            let total = 0, system = null, entry = null, exit = null, riddenKm = 0, stops = [];
            /**
             * 本计费段用过的线路与换线地点。
             *
             * 为什么要传：有些城市同一对起终点有**多种计费口径**，取决于走法与换乘闸机
             * （如同一换乘站设闸机、经闸机换乘走分段计费，票价更低；
             *  绕行不经该闸机则按连续里程，票价 B，两者可差数倍）。
             * 只给 entry/exit 城市无法判断走了哪条，故把这些一并放进结算上下文；
             * 其它城市不读这两个字段，行为不受影响。
             */
            let lines = [], transfersAt = [];
            const settle = () => {
                if (!system || !entry) return;
                const rule = rules[system];
                if (typeof rule === "function") {
                    const billed = minKmWithin(entry, exit, system) ?? riddenKm;
                    if (billed > 0) total += rule(billed, { entry, exit, stops, lines, transfersAt });
                }
                system = null; entry = exit = null; riddenKm = 0; stops = [];
                lines = []; transfersAt = [];
            };
            steps.forEach((s) => {
                // 付费出站换乘：计费段到此为止，后半程另行购票
                if (s.t === "walk" && s.free === false) { settle(); return; }
                if (s.t !== "ride") return;
                const next = lineSystem(s.line);
                if (system && next !== system) settle();
                if (!system) entry = s.stops[0];
                system = next;
                exit = s.stops[s.stops.length - 1];
                riddenKm += s.km || 0;
                stops.push(...(s.stops || []));
                // 记录线路与换线站（线 id 归一，去掉 #2 这类交路后缀）
                const lineId = String(s.line || "").split("#")[0];
                if (!lineId) return;
                if (lines.length && lines[lines.length - 1] !== lineId) {
                    // 换线发生在「本段乘车的第一站」，即乘客下车换乘的那座车站
                    const at = (s.stops && s.stops[0]) || null;
                    if (at) transfersAt.push(at);
                }
                if (lines[lines.length - 1] !== lineId) lines.push(lineId);
            });
            settle();
            return total;
        }

        /**
         * 同站进出的票价：乘客刷卡进站又出站，里程为 0，但地铁不会因此免费 ——
         * 按该站的起步价收取。`plan(from, from)` 走的是「里程 0 不结算」那条路
         * （见 computeFare 里的 `if (billed > 0)`），返回的是 0，故这里单独问一次
         * 价目表在 0 公里处的档位。
         *
         * @returns {number|null} 起步价；城市未配票价、或该站不参与规划时返回 null
         */
        function boardingFare(sid) {
            const rules = network?.fare;
            if (!rules) return null;
            const entry = (boardable.get(sid) || [])[0];
            if (!entry) return null;
            const rule = rules[lineSystem(entry.lineId)];
            if (typeof rule !== "function") return null;
            const fare = rule(0, { entry: sid, exit: sid, stops: [] });
            return Number.isFinite(fare) ? fare : null;
        }

        /** 路线里是否含「付费出站再乘车」换乘（不是出站步行到终点） */
        function hasPaidTransferWalk(steps) {
            return (steps || []).some((s) => s && s.t === "walk"
                && s.free === false && s.kind === "transfer");
        }

        /** 路线是否乘坐了本次查询禁乘的线路 */
        function usesBannedLine(steps, banLines) {
            const banned = new Set((banLines || []).map((x) => String(x).split("#")[0]));
            if (!banned.size) return false;
            return (steps || []).some((s) => s && s.t === "ride"
                && banned.has(String(s.line || "").split("#")[0]));
        }

        /**
         * 按多种优先级分别寻路，再合并完全相同的路线（labels 记录它赢得的优先级）；
         * 结果按时间升序，第一条即最推荐。
         */
        function planAll(from, to, options) {
            const found = new Map();
            const fareLabel = OBJECTIVES.fare.label;
            const hasFareObjective = Object.keys(OBJECTIVES).includes("fare");
            Object.entries(OBJECTIVES).forEach(([key, objective]) => {
                const result = plan(from, to, key, options);
                if (!result) return;
                const signature = result.steps.map((s) => (s.t === "ride"
                    ? `R:${String(s.line).split("#")[0]}:${s.dir}`
                    : s.t === "xfer" ? `X:${s.at}` : `W:${s.a}-${s.b}`)).join(">");
                const seen = found.get(signature);
                // 「票价最低」**不在这一轮挂标签**（见下方 fareWinner 段）：
                // 它的评判标准是实际结算票价，而该目标的边权只是边际票价的近似，
                // 找到的未必真最便宜。若在此挂上、后面再摘，就会出现
                // 「只剩这一枚标签的候选被摘空 → 页签渲染 labels[0] 显示 undefined」。
                const mine = key === "fare" ? [] : [objective.label];
                if (seen) { seen.labels.push(...mine); return; }
                found.set(signature, { id: key, labels: [...mine], ...result });
            });
            // 城市可选：穷举候选后按票价表选出的真最便宜走法
            if (typeof network?.fareBest === "function") {
                try {
                    /**
                     * 穷举比价也要遵守本次查询的约束（禁线 / 仅站内换乘等），
                     * 否则「票价最低」会给出违反开关的方案；只去掉 vias 相关（那是本次查询的目标本身）。
                     */
                    const constraintOpts = { ...options };
                    delete constraintOpts.vias;
                    delete constraintOpts.viaTransfer;
                    delete constraintOpts.fallback;
                    const best = network.fareBest(from, to,
                        (a, b, opts) => plan(a, b, "time", { ...constraintOpts, ...(opts || {}) }),
                        constraintOpts);
                    if (window.CGO_ROUTE_DEBUG) {
                        console.log("[planAll] fareBest 结果：",
                            best ? `${best.fare} 元 / ${Math.round(best.minutes)} 分 / ${best.stops} 站` : "null");
                    }
                    // 城市 fareBest 可以自行拼接步骤（如福州的两段付费出站换乘），
                    // 这里再统一守一道：候选不得违反本次查询的禁线 / 仅站内换乘约束。
                    const violatesNoPaidWalk = constraintOpts.noPaidWalk === true
                        && hasPaidTransferWalk(best?.steps);
                    const violatesBan = usesBannedLine(best?.steps, constraintOpts.banLines);
                    if (best && (violatesNoPaidWalk || violatesBan)) {
                        if (window.CGO_ROUTE_DEBUG) {
                            console.log("[planAll] fareBest 候选违反查询约束，已丢弃：",
                                violatesNoPaidWalk ? "含付费出站换乘" : "乘坐了禁乘线路");
                        }
                    } else if (best && Array.isArray(best.steps) && best.steps.length) {
                        const sig = best.steps.map((s) => (s.t === "ride"
                            ? `R:${String(s.line).split("#")[0]}:${s.dir}`
                            : s.t === "xfer" ? `X:${s.at}` : `W:${s.a}-${s.b}`)).join(">");
                        const seen = found.get(sig);
                        const bestLabel = best.__label || fareLabel;
                        if (seen) {
                            if (!seen.labels.includes(bestLabel)) seen.labels.push(bestLabel);
                            if (window.CGO_ROUTE_DEBUG) console.log("[planAll] fareBest 与既有路线相同，仅加标签");
                        } else {
                            found.set(sig, { id: "fare", labels: [bestLabel], ...best });
                            if (window.CGO_ROUTE_DEBUG) console.log("[planAll] fareBest 作为新方案加入列表");
                        }
                    }
                } catch (e) { /* 城市实现异常不影响主流程 */ }
            }
            const list = [...found.values()];
            const fareWinner = hasFareObjective ? list.reduce((pick, item) => (
                Number.isFinite(item.fare) && (!pick || item.fare < pick.fare) ? item : pick
            ), null) : null;
            // 先把历史遗留的「票价最低」标签全部清掉，再只挂到真正的赢家头上，
            // 避免「穷举候选」与「票价目标」各自贴过标签、结果贴错人。
            list.forEach((item) => {
                item.labels = item.labels.filter((x) => x !== fareLabel);
            });
            if (fareWinner && !fareWinner.labels.some((x) => x.includes("票价最低"))) {
                // 只挂在**实际结算票价最低**的那条上（横比全部候选，而非看它是否由票价目标找到）；
                // 城市已给出带「票价最低」字样的专属标签时不再叠加通用标签。
                fareWinner.labels.push(fareLabel);
            }
            if (window.CGO_ROUTE_DEBUG) {
                console.log("[planAll] 候选：" + list.map((i) =>
                    `${i.labels.join("/") || "(无标签)"}=${i.fare}元/${Math.round(i.minutes)}分`).join(" ｜ "));
            }
            // 丢掉遍历结束后仍无标签的候选：找到它的优先级已被移除（如「距离最短」已不再
            // 作为寻路目标），本就不该出现在候选列表里。留着会让页签渲染 labels[0] 得到 undefined。
            return list
                .filter((item) => item.labels.length > 0)
                .sort((a, b) => a.minutes - b.minutes);
        }

        /**
         * 两点之间的**最低票价**。
         *
         * 不能只看「票价最低」那个目标找出来的路线 —— 理由同 planAll 里那段注释：它的边权是
         * 边际票价的近似，未必真最便宜。故把各优先级给出的候选都拿来，按**实际结算票价**横比取小。
         * 代价是每对起讫点 4 次寻路（每个优先级一次）。
         *
         * @returns {number|null} 最低票价；城市未配票价、或起讫点不可达时 null
         */
        function cheapestFare(from, to) {
            let best = null;
            planAll(from, to).forEach((item) => {
                if (!Number.isFinite(item.fare)) return;
                if (best === null || item.fare < best) best = item.fare;
            });
            return best;
        }

        return {
            plan,
            planAll,
            extremes,
            cheapestFare,
            boardingFare,
            // 供自检核对「内核到底提供哪几种优先级」—— 例如断言「距离最短」已整体移除。
            // 注意不能用 plan(key) 判断：plan 对未知 key 会回落到 time，照样返回结果。
            OBJECTIVES,
            linesAt: (sid) => (boardable.get(sid) || []).map((item) => item.lineId),
            stationsOfLine: (lineId) => (lineById.get(lineId)?.ways || []).flat()
        };
    }

    window.CGoRoutePlanner = { create, DEFAULT_XFER_MINUTES };
})();
