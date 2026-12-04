/**
 * CGo OpenMap - 城市配置与能力接口 (city/fuzhou/fuzhou.js)
 *
 * 城市运行时元数据 + 共享层薄配置（window.CGO_ROUTE_CONFIG 的 reader / fare）。
 * 票价只查官网抓取的站间票价表，不做站距推算；契约自检见 tools/fuzhou_check.js。
 */

(function () {
    const FuzhouCity = {
        id: "fuzhou",
        name: "福州",
        themeColor: "#079445",
        searchCity: "福州",
        /* 首屏视点：上藤 / 达道 / 南公园 三站站心的几何中心（台江—鼓楼老城核心） */
        center: { x: 745, y: 560 },
        defaultScale: 1.0,
        /* 画布（world 坐标）：须覆盖全部内容，内容外接盒到 x≈1931 / y≈1239，故取 1972×1530 */
        mapSize: { width: 1972, height: 1530 },
        /* 官网线路查询入口；与 city/data.js 注册项一致（{city}.js 末尾会以本对象覆盖注册表） */
        officialMapUrl: "https://www.fzmtr.com/xlcx",
        LINE_META: {},
        LINE_SORT_ORDER: ["M1", "M2", "M4", "M5", "M6", "BE"],
        LINE_SYNC_GROUPS: [],
        SUBURBAN_LINES: [],
        MERGE_STATIONS: [],
        CROSS_PLATFORM_STATIONS: [],
        dataFiles: {
            stanameCsvUrl: "./city/fuzhou/staname.csv",
            amapDataUrl: "./city/fuzhou/amap_data.json"
        },
        getNavigationUrl(stationName) {
            return `https://uri.amap.com/search?keyword=${encodeURIComponent(`${stationName}(地铁站)`)}&city=${encodeURIComponent("福州")}`;
        },
        formatOwnerName(rawOwnerName) {
            return rawOwnerName && rawOwnerName !== "未知运营" ? rawOwnerName : "福州轨道交通";
        },
        formatCompanyString(companyList) {
            const normalized = companyList.map((name) => this.formatOwnerName(name));
            return [...new Set(normalized)].join("，") || this.formatOwnerName("");
        },
        stacard: {
            script: "./city/fuzhou/stacard/script.js",
            geoDataUrl: "./city/fuzhou/amap_data.json",
            basePath: "./city/fuzhou/stacard/",
            getRenderer: () => window.FuzhouStaCard || window.StaCard || null
        },
        async initStaCard(options = {}) {
            return await this.stacard.getRenderer()?.init?.({
                basePath: this.stacard.basePath,
                geoDataUrl: this.stacard.geoDataUrl,
                ...options
            });
        },
        hasStaCard(stationId, lineId, stationInfo) {
            return Boolean(this.stacard.getRenderer()?.hasCard?.(stationId, lineId, stationInfo));
        },
        getStaCardHtml(station, lineInfo, isCrossPlatform = false) {
            return this.stacard.getRenderer()?.getCardPlaceholderHtml?.(station, lineInfo, isCrossPlatform) || "";
        },
        async renderStaCards(infoPanel, station) {
            return await this.stacard.getRenderer()?.renderPanelCards?.(infoPanel, station);
        },
        stationBoard: {
            scripts: [
                "modules/fuzhou_timetable.js",
                "modules/fuzhou_site_space.js",
                "modules/fuzhou_cultural.js",
                "modules/fuzhou_airport.js",
                "modules/fuzhou_railway.js"
            ],
            modules: {
                "stacard": { enabled: true, order: 10, targetTab: "line-tab" },
                "fuzhou-line-timetable": { enabled: true, order: 22, targetTab: "line-tab" },
                // 文旅卡片：本站名胜指引 + 附近景点（点景点前往服务它的车站）
                "fuzhou-cultural-tip": { enabled: true, order: 14, targetTab: "station-info" },
                // 车站空间示意图与出入口是车站级资料（换乘站各线为同一张图），放在「车站信息」栏目
                "fuzhou-station-space": { enabled: true, order: 15, targetTab: "station-info" },
                // 机场联络：只挂机场站（BE02），说明两座航站楼的步行距离与航司分工
                "fuzhou-airport-tip": { enabled: true, order: 16, targetTab: "station-info" },
                // 国铁联络：只挂与国铁直接接驳的三站（M104 福州站 / M121 福州南站 / BE06 长乐站）
                "fuzhou-railway-tip": { enabled: true, order: 17, targetTab: "station-info" }
            }
        }
    };

    /* 行程规划的城市侧配置（window.CGO_ROUTE_CONFIG）：共享层管算法与面板，
       本城只描述数据 —— coords 坐标兜底、lineCodes 徽标编号、reader 时刻摊平、fare 查票价表 */

    /**
     * 站序分组（一条交路一组，与共享层 stationGroups 同口径）。
     * 福州当前无分支线，但交路数是 1～99 条的开放集合，故一律走交路模型而非 way1 / way2。
     */
    function lineStationGroups(line) {
        const routing = window.CGoLineRouting;
        if (routing) {
            return routing.ways(line)
                .map((way) => way.ids)
                .filter((ids) => Array.isArray(ids) && ids.length);
        }
        if (line?.hasbranch) {
            return ["way1", "way2"].map((way) => line[`stationIds-${way}`] || []).filter((ids) => ids.length);
        }
        return line?.stationIds ? [line.stationIds] : [];
    }

    /**
     * 线路内「终点站中文名 → 车站 ID」解析表。
     *
     * 官网时刻表给的终点站名是与本站同线的车站中文名（如 1 号线「三江口」「象峰」），
     * 而规划内核的 dest 只认车站 ID、或 "line-first" / "line-last" 两个端点代号
     * （见 shared/route/route-data.js 的 chainDirection）——认不出来的链会被整条丢弃，
     * 区间用时只能退化成坐标模型估算，故这里必须翻译。
     *
     * 同名不唯一时不写进表：宁可退化成端点代号，也不要认错方向。
     * 端点站在站序两端，翻译成端点代号后语义完全等价。
     */
    let cachedTerminusIndex = null;
    function buildTerminusIndex() {
        if (cachedTerminusIndex) return cachedTerminusIndex;
        const index = {};
        if (typeof linesData === "undefined" || !Array.isArray(linesData)) return index;
        const stations = typeof stationsData !== "undefined" ? stationsData : {};
        linesData.forEach((line) => {
            lineStationGroups(line).forEach((ids) => {
                const byName = new Map();
                ids.forEach((sid) => {
                    const cn = stations[sid]?.cn;
                    if (!cn) return;
                    byName.set(cn, byName.has(cn) ? null : sid);
                });
                const table = index[line.id] || (index[line.id] = {});
                byName.forEach((sid, cn) => {
                    if (!sid || table[cn]) return;
                    table[cn] = sid === ids[0] ? "line-first"
                        : sid === ids[ids.length - 1] ? "line-last" : sid;
                });
            });
        });
        cachedTerminusIndex = index;
        return cachedTerminusIndex;
    }

    /**
     * 滨海快线某方向的一格时刻 → 按列车类别拆分的首末班。
     *
     * 官网在同一格里写明「第三列(普通) 06:51 | 末班车(普通) 23:14」，另有直达 / 大站快车，
     * 例如「第一列(直达) 06:34 | 第二列(大站) 06:41」「第一列(直达) 05:55 | 第二列(大站) 06:00」。
     * 一格里可以混排多类车，故按「(类别) 时刻」逐段切分，再按「第 N 列 → 首班、末班车 → 末班」
     * 归位。类别必须各成一条链——大站快车跳站，与普通车串在一根链上逐站差值立刻失真。
     *
     * 取值一律来自官网原文里的时刻；不做任何推算。普通车与官网结构化的 first / last 冗余，
     * 只登记原文里确实列出的类别（大站 / 直达），避免同一时刻被两条链重复登记。
     *
     * @returns {{ first: Record<string,string>, last: Record<string,string> }}
     */
    function parseBinhaiClasses(text) {
        const first = {};
        const last = {};
        String(text || "").split("|").forEach((chunk) => {
            const match = /\(([^)]+)\)\s*(\d{1,2}:\d{2})/.exec(chunk);
            if (!match) return;
            const type = match[1];
            const time = match[2];
            // 「末班车(普通)」常与首班同格；同类只登记一次，避免同一时刻进两条链
            if (/末班/.test(chunk)) { if (!last[type]) last[type] = time; }
            else if (/第\s*\d+\s*列/.test(chunk) && !first[type]) first[type] = time;
        });
        return { first, last };
    }

    /**
     * 滨海快线某站的时刻条目：普通车取官网结构化的 first / last，其余类别按原文拆分。
     * 返回 [period, label, time] 三元组，交给构建器按「终点 | 期 | 标注」分链。
     */
    function binhaiEntries(times) {
        const entries = [["first", "普通首", times.first], ["last", "普通末", times.last]];
        const classes = parseBinhaiClasses(times.text);
        Object.keys(classes.first).forEach((type) => {
            if (type === "普通") return;
            entries.push(["first", `${type}首`, classes.first[type]]);
        });
        Object.keys(classes.last).forEach((type) => {
            if (type === "普通") return;
            entries.push(["last", `${type}末`, classes.last[type]]);
        });
        return entries;
    }

    /** 计费系统名：福州全网同网同价（滨海快线新区段是段内费率差，不是另一个售票系统） */
    const FUZHOU_FARE_SYSTEM = "metro";

    window.CGO_ROUTE_CONFIG = {
        coords: FuzhouCity.dataFiles.amapDataUrl,
        cityIcon: "fuzhou",
        /** 滨海快线是城际快线，编号按官方口径写作 F1（F 为小号修饰字） */
        lineCodes: { BE: { prefix: "F", code: "1" } },
        /**
         * 首末班取值：官网结构化的 first / last 一律是「HH:MM」或「次日HH:MM」，
         * 本城两种写法都有，这里统一交给 hourSlots；末班跨日用 period "last" 区分，
         * 不做跨零点合并——区间用时由构建器自行按 ±1440 处理。
         */
        reader(line, sid) {
            const info = (typeof GLOBAL_SCHEDULE_DATA !== "undefined" ? GLOBAL_SCHEDULE_DATA : null)?.[line.id]?.[sid];
            if (!info) return [];
            const slot = window.CGoRouteData.hourSlots;
            const terminuses = buildTerminusIndex()[line.id] || {};
            return Object.entries(info.directions || {}).flatMap(([key, times]) => {
                /**
                 * 方向键有两种写法：
                 *   · 普通线路 / 6 号线：「潘墩」
                 *   · 滨海快线：「文岭 · 普通」「文岭 · 大站」「文岭 · 直达」
                 * 后者必须拆出车种，让构建器把不同车种分成不同的链（大站快车跳站，
                 * 与普通车串在一根链上逐站差值会立刻失真），同时终点名仍要能解析成站 id。
                 */
                const matched = /^(.+?)\s*·\s*(直达|大站|普通)$/.exec(key);
                const baseName = matched ? matched[1] : key;
                const cls = matched ? matched[2] : null;
                const dest = terminuses[baseName] || baseName;
                // 只登记确有时刻的项：某站不停该车种时不要产出空链，否则链内会出现
                // 「本站无时刻 → 相邻站时刻」的巨大伪差值（自检会判失真）。
                const first = times.first;
                const last = times.last;
                /**
                 * 快车类（大站 / 直达）多数格子只有「第 N 列」首班、没有末班，
                 * 数据里 last 与 first 相同即为「无末班信息」，此时不产出末班链，
                 * 否则链内会拿别的站的真末班去比，出现几百分钟的伪差值。
                 */
                const hasLast = cls && cls !== "普通" ? Boolean(last) && last !== first : Boolean(last);
                const entries = [
                    ["first", cls ? cls + "首" : "首", first],
                    hasLast ? ["last", cls ? cls + "末" : "末", last] : null
                ].filter((item) => item && item[2]);
                return slot(dest, entries);
            });
        },
        /**
         * 票价：只查官网抓取的官方站间票价表（10302 组），不按站距反算 ——
         * 计价站距与土建站距不同源，套费率会在档位分界附近错档。
         * 查不到（未开通站 / 同站进出）返回 null，内核按「票价未知」处理。
         */
        /**
         * 候车（时间依赖规划用；仅「时间最快」目标 + 指定了出发时刻时生效）。
         *
         * 只有滨海快线的**大站快车**（网络线 BE#2）有真实班距可依：
         * 7:00–22:00、每站每小时一班，各站分钟数见 data_express.js。
         * 其余口径，宁可保守也不凭空造等车时间：
         *   - 普通车（BE）：班距最小 7.5 分 ⇒ 期望候车取 4 分；
         *   - 直达快车（BE#3）：每日仅 05:55 一班且无逐站时刻 → null（不可乘），避免给出纸面方案；
         *   - 其它线路：0（没有全日出车时刻，硬编班距会污染「时间最快」的比较）。
         */
        /**
         * 乘车段头部扩展：交给 modules/fuzhou_express_service.js 实现。
         * 这里只做一行转发，本地业务（三颗药丸、途经站、发车提示）全部在该模块里。
         */
        rideExtrasHtml(line, fromSid, toSid, stopsCount, minutes) {
            const mod = window.CGO_FuzhouExpress;
            return mod && typeof mod.renderPills === "function"
                ? mod.renderPills(line, fromSid, toSid, stopsCount, minutes) : "";
        },
        /**
         * 官方票价档（同一 OD 可能有 A / B 两档，例如是否经滨海中央商务区闸机）。
         * 供票价图等只读消费者区分展示；寻路仍走 fareBest。
         */
        /** 票价图「档位」切换用：0 = A 档（不经闸机），1 = B 档（经闸机）；index < 0 表示取最低 */
        fareTierFare(from, to, index) {
            const tiers = this.fareTiers(from, to);
            if (!Array.isArray(tiers) || !tiers.length) return null;
            const i = Number(index);
            if (!Number.isFinite(i) || i < 0) return Math.min(...tiers);
            return Number.isFinite(tiers[i]) ? tiers[i] : null;
        },
        /** 票价图的档位按钮文案（福州专属语义，共享层只负责渲染） */
        fareTierLabels() {
            return [
                { index: -1, text: "最低价" },
                { index: 0, text: "A 不经闸机" },
                { index: 1, text: "B 经闸机" }
            ];
        },
        fareTierText(from, to) {
            const tiers = this.fareTiers(from, to);
            if (!Array.isArray(tiers) || tiers.length < 2) return null;
            return `A ${tiers[0]} 元（不经闸机）/ B ${tiers[1]} 元（经闸机）`;
        },
        fareTiers(from, to) {
            const table = typeof FUZHOU_OFFICIAL_FARE !== "undefined" ? FUZHOU_OFFICIAL_FARE : null;
            if (!table || !from || !to) return null;
            const raw = table[`${from}|${to}`] ?? table[`${to}|${from}`];
            if (raw === undefined || raw === null) return null;
            /**
             * 官方表里每档带一个「是否经滨海中央商务区换乘闸机」标记：
             *   标记 0 = **不经过**闸机  → A 档
             *   标记 1 = **经过**闸机    → B 档
             * 返回时按 A→B 排序，调用方可以直接用下标 0/1 取档。
             */
            const list = (Array.isArray(raw) ? raw : [raw]).map((item) => {
                if (Array.isArray(item)) return { price: item[0], via: Number(item[1]) === 1 };
                return { price: item, via: false };
            });
            list.sort((x, y) => Number(x.via) - Number(y.via));
            return list.map((item) => item.price);
        },
        fareSystems: {},
        /**
         * 官方票价结算（表内查，不做任何里程推算）。
         *
         * 福州同一对起终点可能有两套计价口径 —— 取决于是否在**滨海中央商务区（BE03）
         * 经换乘闸机**进滨海快线：经闸机走分段计费（票价 A，常更便宜），
         * 绕行不经闸机则按连续里程（票价 B，常更贵）。二者差距可达数倍
         * （万沙·三中滨海 → 机场：5 元 vs 20 元）。
         *
         * 表结构因此允许两种形态：
         *   "起点|终点" = 数字                    单一口径
         *   "起点|终点" = [[价, 经BE03], ...]      多口径
         * 共享层结算时会把本段用过的线路与换线站放进 context（lines / transfersAt），
         * 这里据此挑出**与乘客实际走法对应**的那一档，而不是永远取最低价。
         */
        fare: {
            [FUZHOU_FARE_SYSTEM](km, context = {}) {
                const entry = String(context.entry ?? "");
                const exit = String(context.exit ?? "");
                const table = typeof FUZHOU_OFFICIAL_FARE !== "undefined" ? FUZHOU_OFFICIAL_FARE : null;
                if (!table || !entry || !exit || entry === exit) return null;
                // 票价与方向无关，表只存上三角，两个方向都试
                const raw = table[`${entry}|${exit}`] ?? table[`${exit}|${entry}`];
                if (Array.isArray(raw)) {
                    const transfers = Array.isArray(context.transfersAt) ? context.transfersAt : [];
                    const lines = Array.isArray(context.lines) ? context.lines : [];
                    const viaBE03 = transfers.includes("BE03")
                        && lines.some((id) => String(id).startsWith("BE"));
                    const hit = raw.find((o) => Boolean(o[1]) === viaBE03) || raw[0];
                    return hit && Number.isFinite(hit[0]) ? hit[0] : null;
                }
                return Number.isFinite(raw) ? raw : null;
            }
        },
        /**
         * 「票价最低」的真正实现：**穷举候选走法再按票价表比价**。
         *
         * 票价矩阵不可按边分解（A/B 两档且关系不固定），无法用 Dijkstra 直接优化，
         * 故改用枚举：直达 + 逐个换乘站作为强制换乘点，各规划一次，
         * 取官方表结算后票价最低的那条（同价取用时短的）。
         * 共享层只负责把它并入结果列表，不参与任何城市判断。
         */
        fareBest(from, to, plan, options) {
            if (window.CGO_ROUTE_DEBUG) console.log("[fz-fareBest] 开始穷举", from, "→", to);
            const stations = typeof stationsData !== "undefined" ? stationsData : null;
            if (!stations || !from || !to) return null;

            /**
             * 票价辅助函数住在 modules/fuzhou_route_schemes.js 的 IIFE 里，
             * 只能从 window.CGO_FuzhouRouteSchemes 取；不能再当自由变量直接调用，
             * 否则执行到相应分支就是 ReferenceError（会被共享层的 try/catch 静默吞掉）。
             * 模块缺失时仍保留「直达 + 换乘站枚举」，只是跳过需要查表的付费出站换乘组合。
             */
            const schemes = window.CGO_FuzhouRouteSchemes || null;
            const priceOf = schemes && typeof schemes.priceOf === "function" ? schemes.priceOf : null;
            const viaBE03 = schemes && typeof schemes.viaBE03 === "function" ? schemes.viaBE03 : null;
            const lineSeqOf = (steps) => {
                if (schemes && typeof schemes.lineSeq === "function") return schemes.lineSeq(steps);
                // 与模块同口径的兜底：连续去重，避免模块缺失时整个 fareBest 失效
                const seq = [];
                (steps || []).forEach((s) => {
                    if (s.t !== "ride") return;
                    const id = String(s.line || "").split("#")[0];
                    if (id && seq[seq.length - 1] !== id) seq.push(id);
                });
                return seq;
            };
            const noPaidWalk = options?.noPaidWalk === true;

            const hubs = new Set();
            Object.entries(stations).forEach(([id, st]) => {
                if (st && String(st.type) === "tsf") hubs.add(id);
            });
            const maps = [
                typeof VIRTUAL_TRANSFER_MAP !== "undefined" ? VIRTUAL_TRANSFER_MAP : null,
                typeof VIRTUAL_FREE_TRANSFER_MAP !== "undefined" ? VIRTUAL_FREE_TRANSFER_MAP : null
            ];
            maps.forEach((m) => {
                if (!m) return;
                Object.entries(m).forEach(([a, list]) => {
                    hubs.add(a);
                    (list || []).forEach((b) => hubs.add(b));
                });
            });

            const cands = [];

            /**
             * 付费出站换乘候选：vias 只能在同站换线，跨站步行（水部⇄闽都、三叉街⇄三叉街）
             * 这种「两段分别购票」的走法拆不出来，导致「票价最低」漏掉更便宜的方案。
             * 这里直接按站对拼两段：from→A（乘车）+ A→B（出站步行）+ B→to（乘车），
             * 票价按两段分别查表相加。
             */
            const walkPairs = [
                ["M216", "BE11", 10], ["BE11", "M216", 10],   // 水部 ⇄ 闽都
                ["M113", "BE09", 6], ["BE09", "M113", 6]      // 三叉街 ⇄ 三叉街(滨海快线)
            ];
            // 「仅站内换乘」时不能把人工拼接的付费出站换乘边放进候选；
            // 模块缺失（拿不到 priceOf / viaBE03）时也跳过这一组查表组合。
            const canUsePaidWalk = !noPaidWalk
                && typeof priceOf === "function" && typeof viaBE03 === "function";
            if (canUsePaidWalk) {
                walkPairs.forEach(([a, b, minutes]) => {
                    if (!a || !b) return;
                    const legA = plan(from, a);
                    const legB = plan(b, to);
                    if (!legA || !legB || !legA.steps || !legB.steps) return;
                    const steps = [...legA.steps,
                        { t: "walk", a, b, minutes, free: false, kind: "transfer" },
                        ...legB.steps];
                    const ridesA = legA.steps.filter((x) => x.t === "ride");
                    const ridesB = legB.steps.filter((x) => x.t === "ride");
                    if (!ridesA.length || !ridesB.length) return;
                    const p1 = priceOf(ridesA[0].stops[0], ridesA[ridesA.length - 1].stops.slice(-1)[0],
                        viaBE03(legA.steps));
                    const p2 = priceOf(ridesB[0].stops[0], ridesB[ridesB.length - 1].stops.slice(-1)[0],
                        viaBE03(legB.steps));
                    if (p1 === null || p2 === null) return;
                    cands.push({
                        steps,
                        fare: p1 + p2,
                        minutes: (legA.minutes || 0) + minutes + (legB.minutes || 0),
                        stops: (legA.stops || 0) + (legB.stops || 0),
                        transfers: (legA.transfers || 0) + 1 + (legB.transfers || 0)
                    });
                });
            } else if (window.CGO_ROUTE_DEBUG && !noPaidWalk) {
                console.warn("[fz-fareBest] 缺少 CGO_FuzhouRouteSchemes，跳过付费出站换乘候选");
            }

            const dbg = Boolean(window.CGO_ROUTE_DEBUG);
            const seqOf = (route) => (route.steps || []).filter((x) => x.t === "ride")
                .map((x) => String(x.line || "").split("#")[0]).join(">");
            let tried = 0, failed = 0;
            const consider = (route, note) => {
                if (route && Array.isArray(route.steps) && route.steps.length
                    && Number.isFinite(route.fare)) {
                    cands.push(route);
                    if (dbg) console.log("[fz-fareBest]  ✓", note, "｜", seqOf(route), "｜", route.fare, "元 /", Math.round(route.minutes), "分");
                } else {
                    failed += 1;
                    if (dbg) console.log("[fz-fareBest]  ✗", note, "无解");
                }
            };
            consider(plan(from, to), "直达");
            hubs.forEach((hub) => {
                if (hub === from || hub === to) return;
                tried += 1;
                /**
                 * 滨海中央商务区的特殊处理：
                 * 只写 vias:[BE03] 时，第一条腿可能**直接坐滨海快线**过去
                 *（福州火车站本身就在滨海快线上），两条腿同线 → viaTransfer 判为
                 * 「穿过该站」而拒绝。故追加「先换到 6 号线、再在 BE03 换滨海快线」的组合，
                 * 保证在闸机处真的换线。其它换乘站按普通经由处理。
                 */
                if (hub === "BE03") {
                    // 第一段禁乘滨海快线 → 必然从 6 号线进 BE03；第二段再换滨海快线
                    const combos = [
                        [{ id: "BE03", banIn: ["BE"] }],    // 必须从 6 号线进站
                        [{ id: "BE03", banOut: ["BE"] }],   // 必须换出到 6 号线
                        ["BE03"]                            // 不限
                    ];
                    let picked = false;
                    combos.forEach((vias) => {
                        if (picked) return;
                        const label = "经" + vias.map((v) => (typeof v === "string" ? v : v.id)).join("→");
                        const r = plan(from, to, { vias, viaTransfer: true });
                        if (window.CGO_ROUTE_DEBUG) {
                            console.log("[fz-fareBest]  BE03 试", label,
                                "→", r ? `有解 ${r.fare} 元 / ${Math.round(r.minutes)} 分` : "无解");
                        }
                        if (r && Number.isFinite(r.fare)) {
                            picked = true;
                            consider(r, label);
                        }
                    });
                    if (!picked) failed += 1;
                    return;
                }
                consider(plan(from, to, { vias: [hub], viaTransfer: true }), "经" + hub);
            });
            if (dbg) console.log("[fz-fareBest] 统计：尝试", tried, "个换乘点，成功", cands.length - 1, "个，无解", failed, "个；BE03 在候选里？",
                hubs.has("BE03") ? "是" : "否");
            if (!cands.length) return null;
            /**
             * 按**线路序列**去重：
             * 有些相邻站是同两条线共用的（如 1号线与 6号线 共用梁厝、下洋），
             * 从哪个站换乘票价完全一样，只差一站路程。若按「步骤签名」去重会得到两条
             * 各自挂着「票价最低」的方案，页签重复且毫无意义。
             * 同一线路序列只保留「票价最低、其次用时最短」的一条。
             */
            // 开关处于「不经过」态时，剔除经该站换乘的候选
            /**
             * 拒绝「下车后又上同一条线」的候选。
             * 例：闽都 --滨海快线--> 帝封江 --4号线--> … --6号线--> 滨商 --滨海快线--> 机场
             * 票价表会把它算成经 BE03 换乘的 11 元，但它只是靠分段计费刷低票价，
             * 对乘客毫无意义（同一趟车下车上车），必须剔除。
             */
            const reboardSameLine = (route) => {
                const seq = lineSeqOf(route.steps) || [];
                const seen = new Set();
                for (let i = 0; i < seq.length; i += 1) {
                    const id = String(seq[i]).split("#")[0];
                    // 相邻重复不算（同线续乘），隔段再出现才算「下车又上车」
                    if (i > 0 && String(seq[i - 1]).split("#")[0] === id) continue;
                    if (seen.has(id)) return true;
                    seen.add(id);
                }
                return false;
            };

            const seqKey = (route) => (route.steps || []).filter((x) => x.t === "ride")
                .map((x) => String(x.line || "").split("#")[0]).join(">");
            const bySeq = new Map();
            cands.filter((route) => !reboardSameLine(route)).forEach((route) => {
                const key = seqKey(route);
                const cur = bySeq.get(key);
                if (!cur || route.fare < cur.fare
                    || (route.fare === cur.fare && route.minutes < cur.minutes)) {
                    bySeq.set(key, route);
                }
            });
            const uniq = [...bySeq.values()];
            /**
             * 排序：票价 → 用时 → 站数。
             * 用时已把「同台换乘 1 分钟」与「站厅/通道换乘 2~5 分钟」算进去，
             * 所以 1号线 ⇄ 6号线 这种双站可换的情形会自然选**梁厝（同向同台，1 分钟）**
             * 而不是下洋（站厅换乘，2 分钟）；站数只做最后的同分裁决。
             */
            uniq.sort((x, y) => (x.fare - y.fare)
                || (x.minutes - y.minutes)
                || ((x.stops || 0) - (y.stops || 0)));
            if (window.CGO_ROUTE_DEBUG) {
                console.log("[fz-fareBest]", from, "→", to,
                    "候选项", uniq.length,
                    "｜最优", uniq[0].fare, "元 /", Math.round(uniq[0].minutes), "分",
                    "｜其它", uniq.slice(1, 4).map((c) => `${c.fare}元/${Math.round(c.minutes)}分`).join(" , "));
            }
            return uniq[0];
        },
        /**
         * 结果下方的「另一套计价口径」提示，交给 modules/fuzhou_route_schemes.js。
         * 共享层只调用这个钩子，不含福州判断；其它城市不实现即无影响。
         */
        /**
         * 摘要区说明：当前方案若在滨海中央商务区换乘闸机换线，就在「约 X 分钟」右侧
         * 提示这一点，并给一个可点的入口切换「强制经闸机」方案。
         * 这里**自己算**，不依赖 city/fuzhou/modules 里那个模块是否加载成功
         *（模块只负责滑块开关与路线枚举，缺了也不该让说明文字消失）。
         */
        routeSummaryExtrasHtml(route) {
            const steps = (route && route.steps ? route.steps : []).filter((x) => x.t === "ride");
            let via = false;
            for (let i = 1; i < steps.length; i += 1) {
                const prev = (steps[i - 1].stops || []);
                const cur = (steps[i].stops || []);
                const tail = prev[prev.length - 1];
                const head = cur[0];
                if (tail === "BE03" && head === "BE03"
                    && String(steps[i].line || "").startsWith("BE")) { via = true; break; }
            }
            if (window.CGO_ROUTE_DEBUG) {
                console.log("[fz-summary] 经BE03？", via, "｜强制？", Boolean(window.__FZ_BE03_FORCED),
                    "｜线路：", steps.map((x) => x.line).join(">"));
            }
            if (!via) return "";
            return '<div class="fz-be03-note" style="margin:4px 0 2px;font-size:11px;'
                + 'line-height:1.5;color:var(--text-light)">'
                + '本方案需经过滨海中央商务区换乘闸机</div>';
        },

        /* 站外换乘步行时间（分钟），逐对覆盖共享层默认 6 分：水部⇄闽都 10 分、三叉街⇄三叉街 6 分 */
        walkMinutes: {
            "M216|BE11": 10, "BE11|M216": 10,     // 水部 ⇄ 闽都
            "M113|BE09": 6, "BE09|M113": 6        // 三叉街 ⇄ 三叉街(滨海快线)
        },
        /* 站内换乘方式与用时（分钟），键为换乘站 ID；出站换乘走上面的 walkMinutes。
           未列出的换乘站用共享层默认 2 分；pairs 用于同一站不同线路对方式不同的情形。 */
        transferAt: {
            /**
             * 滨海中央商务区：6 号线 ⇄ 滨海快线，经换乘闸机换乘（该闸机也是官方分档计费的
             * 判定点，见 data_official_fare.js 的多档票价）。站台为站厅换乘，用时暂按共享层
             * 默认 2 分——官网未公布该站换乘步行实测值，取得后替换。
             */
            "BE03": { mode: "站厅换乘（经换乘闸机）", minutes: 2 },  // 滨海中央商务区 6号线 ⇄ 滨海快线
            "M104": { mode: "通道换乘", minutes: 5 },      // 福州火车站 1号线 ⇄ 滨海快线
            "M108": { mode: "十字节点换乘", minutes: 1 },  // 东街口 1号线 ⇄ 4号线
            "M109": { mode: "通道换乘", minutes: 4 },      // 南门兜 1号线 ⇄ 2号线
            "M118": { mode: "站厅换乘", minutes: 3 },      // 城门 1号线 ⇄ 4号线
            "M121": { mode: "通道换乘", minutes: 5 },      // 福州火车南站 1号线 ⇄ 5号线
            /**
             * 梁厝：1 号线与 6 号线同台换乘 —— 同台的是「1 号线往三江口方向 ⇄
             * 6 号线往万寿方向」这一对，1 分钟；反方向要绕到对面站台，2 分钟。
             *
             * 方向按各线 stationIds 的顺序编码：dir "+" 表示沿站序递增、"−" 递减。
             *   · 1 号线：梁厝(M123) 在索引 22，往三江口(M125, 索引 24) 即 "+"
             *   · 6 号线：梁厝(M123) 在索引 12，往万寿(M601, 索引 0)  即 "−"
             * 故同台对写作 "M1+M6-"（线对顺序无关，两种写法都认）。
             *
             * 这里用 sameDir **显式指定**而不是靠几何判定 —— 站台实际布置以现场为准。
             */
            "M123": {
                mode: "同台换乘", minutes: 2,
                sameDir: { "M1+M6-": 1, "M1-M6+": 1 }
            },
            "M124": { mode: "站厅换乘", minutes: 2 },      // 下洋 1号线 ⇄ 6号线
            "M210": { mode: "T型节点换乘", minutes: 1 },   // 金山 2号线 ⇄ 5号线
            "M219": { mode: "T型节点换乘", minutes: 1 },   // 前屿 2号线 ⇄ 4号线
            "M403": { mode: "L型节点换乘", minutes: 2 },   // 洪塘 4号线 ⇄ 5号线
            "M410": { mode: "通道换乘", minutes: 4 },      // 东门 4号线 ⇄ 滨海快线
            "M420": { mode: "T型节点换乘", minutes: 1 },   // 林浦 4号线 ⇄ 6号线
            /**
             * 帝封江（主理人核定）：4/5 号线同台与否取决于方向 ——
             * 4 号线到站 → 5 号线往荆溪厚屿、5 号线往火车南站 → 4 号线往半洲为同台 1 分，
             * 4 号线到站 → 5 号线往火车南站走站厅 2 分，换滨海快线一律通道 5 分。
             * 方向按站序编码（+ 递增 / − 递减），故同台写作 "M4-M5+" / "M5+M4-"；
             * sameDir 值写成 { mode, minutes }，未命中的方向取该 pairs 自身值。
             * 键按字典序归一化，换滨海快线的键写作 "BE|M4" / "BE|M5"。
             */
            "M423": {
                pairs: {
                    /* 4 ⇄ 5 号线：同台的那一对方向 1 分钟，其余方向走站厅 2 分钟 */
                    "M4|M5": {
                        mode: "站厅换乘", minutes: 2,
                        sameDir: {
                            "M4+M5-": { mode: "同台换乘", minutes: 1 },
                            "M5+M4-": { mode: "同台换乘", minutes: 1 }
                        }
                    },
                    /* 换滨海快线：一律通道，5 分钟 */
                    "BE|M4": { mode: "通道换乘", minutes: 5 },
                    "BE|M5": { mode: "通道换乘", minutes: 5 }
                }
            }
        }
    };

    /* 加载共享层与城市专属模块（须在核心引擎执行前同步写入）：
       route-data → route-planner → route-panel 顺序不可颠倒，sidebar-refit / map-tools 须晚于 route-panel */
    function loadStationBoardModules() {
        if (typeof document === "undefined" || typeof document.write !== "function") return;
        const version = (typeof window !== "undefined" && window.CGO_ASSET_VERSION) || "261204.234700";
        const shared = "./core/shared";
        const write = (src) => document.write(`<script src="${src}?v=${version}"><\/script>`);

        // 官方站间票价表（行程规划与票价图唯一价格来源；须早于 route-data / route-panel 建图）
        write("./city/fuzhou/data_official_fare.js");
      write("./city/fuzhou/data_search_pinyin.js");   // 拼音全拼 / 简拼索引（检索用）
      // 载入后把拼音补进车站别名：检索面板对别名与中英文名同等打分
      /**
       * 拼音别名要同时写进两处：
       *   · stationsData —— 城市原始数据；
       *   · window.processedStations —— 核心克隆（检索优先读它）。
       * 核心可能在城市脚本之后才克隆，故延后一拍再补一次。
       */
      (function applyPinyinAliases() {
          if (typeof FUZHOU_STATION_PINYIN === "undefined") return;
          const targets = [typeof stationsData !== "undefined" ? stationsData : null,
              window.processedStations || null].filter(Boolean);
          targets.forEach((table) => {
              const byName = {};
              Object.entries(table).forEach(([id, st]) => { byName[st.cn] = id; });
              Object.entries(FUZHOU_STATION_PINYIN).forEach(([cn, list]) => {
                  const id = byName[cn];
                  if (!id) return;
                  const st = table[id];
                  st.aliases = Array.from(new Set([...(st.aliases || []), ...list]));
              });
          });
      })();
      // 核心克隆可能晚于本脚本：有定时器时延后补一次（自检环境无 setTimeout，跳过）
      if (typeof setTimeout === "function") {
          setTimeout(() => {
              if (!window.processedStations || typeof FUZHOU_STATION_PINYIN === "undefined") return;
              Object.entries(FUZHOU_STATION_PINYIN).forEach(([cn, list]) => {
                  const hit = Object.values(window.processedStations).find((st) => st.cn === cn);
                  if (!hit) return;
                  hit.aliases = Array.from(new Set([...(hit.aliases || []), ...list]));
              });
          }, 1200);
      }
      // 大站快车 / 直达快车时刻（同线快慢车的时刻依据；须早于规划面板建图）
      write("./city/fuzhou/data_express.js");
      // 滨海快线的车种药丸（普通车 / 大站快车 / 直达快车）；须早于规划面板渲染
      write("./city/fuzhou/modules/fuzhou_express_service.js");
      // 多经由方案（票价 A / B 对照），仅福州；共享层通过 routeAlternativesHtml 调用
      write("./city/fuzhou/modules/fuzhou_route_schemes.js");
        // 文旅景点名录（含建库时算好的最近车站与直线距离），供车站信息板的文旅卡片使用
        write("./city/fuzhou/data_attractions.js");
        // 环线方向文案（内环 / 外环）：须早于行程规划与时刻表渲染
        write(`${shared}/route/loop-direction.js`);
        // 浮层遮挡：声明浮层占用的边缘尺寸，由引擎据此收窄平移边界与居中区
        write(`${shared}/base/viewport-inset.js`);

        // 行程规划：数据构建器 → 内核 → 面板（顺序不可颠倒）
        write(`${shared}/route/route-data.js`);
        write(`${shared}/route/route-planner.js`);
        write(`${shared}/route/route-panel-icons.js`);
        write(`${shared}/route/route-panel-search.js`);
        write(`${shared}/route/route-panel.js`);
        // 公共栅格化零件（分享卡海报与沿革视频导出共用，须早于 poster.js 与 opening-history.export.js）
        write(`${shared}/base/svg-raster.js`);
        // 分享卡（车站卡 / 行程卡）：接管两个面板的分享按钮；出图基建 poster.js 须先于其加载
        write(`${shared}/base/poster.js`);
        write(`${shared}/base/share-card.js`);
        // 跨城市「查找最近车站」：接管核心的 findNearestStation 及其「距离较远」confirm
        write(`${shared}/station/nearest-station.js`);
        // 固定侧栏「浮岛卡片」改造（须晚于 route-panel.js，样式表以本层为准）
        write(`${shared}/base/sidebar-refit.js`);
        // 地图小工具（票价图 / 等时圈 / 多人汇合）：入口在车站详情与路线结果的页签栏
        write(`${shared}/tools/map-tools-color.js`);
        write(`${shared}/tools/map-tools.js`);
        // 线网发展史：沿革时间线（城市数据）→ 内核 → 状态计算 → 视频导出，顺序不可颠倒
        document.write(`<script src="./city/fuzhou/data_opening_history.js?v=${version}"><\/script>`);
        document.write(`<script src="./core/shared/tools/opening-history.js?v=${version}"><\/script>`);
        document.write(`<script src="./core/shared/tools/opening-history.model.js?v=${version}"><\/script>`);
        document.write(`<script src="./core/shared/tools/opening-history.export.js?v=${version}"><\/script>`);

        // 城市专属数据与模块（城市数据文件由 main.html 统一加载，此处只补模块所需的数据）
        write("./city/fuzhou/data_site_space.js");
        (FuzhouCity.stationBoard?.scripts || []).forEach((scriptPath) => {
            write(`./city/fuzhou/${scriptPath}`);
        });
    }

    /**
     * 福州官方换乘图标（矢量重绘，按官方 PNG 实测比例）：
     *   外环 = 按经停线路分色的圆环（左上 225° 处起，依次顺时针分段）；
     *   内部 = 与线路同色的**实心箭头**（弧带 + 楔形箭头一体，官方为手绘造型），
     *          箭杆两端各一枚，顺时针推进。
     *
     * 实测归一化（以外环外径 = 20 为基准，量自官方 931px 图标）：
     *   环中心半径 18.4 / 环宽 3.3 / 白芯 16.75
     *   箭头中心半径 9.1 / 杆宽 3.7 / 头长 6.2 / 头底半宽 3.8
     */
    function fuzhouInterchangeSvg(colors) {
        const list = (Array.isArray(colors) ? colors : []).filter(Boolean);
        const palette = list.length ? list : ["#006098"];
        const n = palette.length;

        const C = 20;
        const RING_R = 17.6;   // 环中心半径（外缘 17.6+1.49=19.1，留 0.9 余量防裁切）
        const RING_W = 3.12;
        const ARROW_R = 10.15;
        const ARROW_W = 3.52;
        const HEAD_LEN = 6.84;
        const HEAD_HALF = 3.47;   // 头略收窄：头太宽会「漏」进相邻箭头的缺口，看起来就不匀
        const TAIL_RATIO = 0.35;   // 箭尾宽度 = 杆宽 × 0.35（尾部收细）
        const START = -135;

        const rad = (deg) => (deg * Math.PI) / 180;
        const pt = (r, deg) => [C + r * Math.cos(rad(deg)), C + r * Math.sin(rad(deg))];
        const fmt = (p) => p[0].toFixed(2) + " " + p[1].toFixed(2);

        /** 沿圆弧采样成折线（SVG 里直接当折线路径用，1.5° 一步足够平滑） */
        const arcPts = (r, a0, a1) => {
            const steps = Math.max(2, Math.round(Math.abs(a1 - a0) / 3));   // 3°/步，17.5px 图标已足够平滑
            const out = [];
            for (let i = 0; i <= steps; i += 1) out.push(pt(r, a0 + ((a1 - a0) * i) / steps));
            return out;
        };

        /** 实心箭头：内弧 → 内角 → 尖 → 外角 → 外弧，闭合成一个填充多边形 */
        const arrowPath = (a0, a1) => {
            const delta = (HEAD_LEN / ARROW_R) * (180 / Math.PI);
            const base = a1 - delta;
            const N = 24;
            const widthAt = (t) => ARROW_W * (TAIL_RATIO + (1 - TAIL_RATIO) * t);
            const pts = [];
            // 外缘：从尾部细 → 头部粗
            for (let i = 0; i <= N; i += 1) {
                const t = i / N;
                pts.push(pt(ARROW_R + widthAt(t) / 2, a0 + (base - a0) * t));
            }
            pts.push(pt(ARROW_R + HEAD_HALF, base));   // 外角
            pts.push(pt(ARROW_R, a1));                 // 尖
            pts.push(pt(ARROW_R - HEAD_HALF, base));   // 内角
            // 内缘：从头部粗 → 尾部细（回程）
            for (let i = N; i >= 0; i -= 1) {
                const t = i / N;
                pts.push(pt(ARROW_R - widthAt(t) / 2, a0 + (base - a0) * t));
            }
            return "M " + pts.map(fmt).join(" L ") + " Z";
        };

        /**
         * ① 分色外环
         * 先画一整圈底色（第一段颜色），再把后续分段**略微压到前一段上**（重叠 0.8°）。
         * 若各段严格首尾相接，抗锯齿会在接缝处留出一道白线/台阶（看着像「平口」）；
         * 重叠一点就没有缝了。
         */
        const step = 360 / n;
        const ringParts = ['<path d="' + "M " + arcPts(RING_R, 0, 360).map(fmt).join(" L ")
            + '" fill="none" stroke="' + palette[0] + '" stroke-width="' + RING_W + '"/>'];
        for (let i = 1; i < n; i += 1) {
            const a0 = START + i * step - 0.8;
            const a1 = START + (i + 1) * step;
            ringParts.push('<path d="' + "M " + arcPts(RING_R, a0, a1).map(fmt).join(" L ")
                + '" fill="none" stroke="' + palette[i] + '" stroke-width="' + RING_W + '"/>');
        }
        const ring = ringParts.join("");

        /* ② 内部实心箭头：两线用实测角度，多线按线路数等分 */
        const spans = n <= 2
            ? [[196, 341], [8, 172]]
            : Array.from({ length: n }, (_, i) => [
                START + i * step + 5,
                START + (i + 1) * step - 5   // 每枚 110°，n 枚合计留白 30°
            ]);
        const arrows = spans
            .map((span, i) => '<path d="' + arrowPath(span[0], span[1]) + '" fill="'
                + palette[i % n] + '"/>')
            .join("");

        return '<svg viewBox="0 0 40 40" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
            // 底图色内芯（贴色环内缘，亮暗主题随 --map-bg 自适应）；不再额外加晕，否则会在图标外留一圈亮边
            + '<circle cx="20" cy="20" r="' + (RING_R - RING_W / 2).toFixed(2) + '" fill="var(--map-bg)"/>'
            + ring + arrows + '</svg>';
    }

    /**
     * 核心钩子：换乘站用官方风格图标；普通站 / 未开通站返回 null 交回核心默认画法。
     * 返回对象形态 { html, width, height } —— 核心只认对象，字符串会被忽略。
     */
    FuzhouCity.renderStationIcon = function (station) {
        if (!station || station.type !== "tsf") return null;
        const colors = Array.isArray(station.lineColors) ? station.lineColors : [];
        if (colors.length < 2) return null;
        const size = window.CGoStationIcons?.sizeFor?.("tsf") || 17.5;
        return { html: fuzhouInterchangeSvg(colors), width: size, height: size };
    };

    window.FUZHOU_CITY = FuzhouCity;
    window.CURRENT_CITY = FuzhouCity;
    loadStationBoardModules();
    window.CityDataManager?.registerCity?.({
        id: FuzhouCity.id,
        name: FuzhouCity.name,
        folder: "./city/fuzhou",
        mainLogic: "./city/fuzhou/fuzhou.js",
        center: FuzhouCity.center,
        defaultScale: FuzhouCity.defaultScale,
        mapSize: FuzhouCity.mapSize,
        searchCity: FuzhouCity.searchCity,
        title: "CGo OpenMap - 福州轨道交通线路图",
        keywords: "CGo OpenMap, 福州, 轨道交通, 线路图",
        description: "尝试性的功能，使用线路编辑器直接制作的福州轨道交通线路图。",
        registerDate: "2026-09-16",
        status: "active",
        maintainers: [],
        isDefault: false,
        ...FuzhouCity
    });
})();
