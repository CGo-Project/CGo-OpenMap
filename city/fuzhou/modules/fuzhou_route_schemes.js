/**
 * 福州「多经由方案」扩展（城市专属）
 *
 * 背景：滨海中央商务区（BE03）设换乘闸机，经闸机进滨海快线与绕行不进闸机是两种计费口径；
 * 同时福州还有**站外换乘**（三叉街 1号线 ⇄ 滨海快线 等），同样会改变票价与用时。
 * 官方对同一对起终点会给出多种走法（如 上藤→机场：经三叉街/福州火车站、1-4-BE、1-6-BE），
 * 只按票价档位合并会把不同走法误并成一条，故本模块**按走法枚举**。
 *
 * 这里对若干「经由站」做 from→hub + hub→to 的两段规划并拼接，按线路序列去重。
 * 共享层不含任何福州判断；其它城市不实现该钩子即零影响。
 *
 * 票价来源：data_official_fare.js（官方表，多档为 [[价, 是否经BE03], …]）。
 * 站外换乘按两段分别计价后相加 —— 乘客出了付费区就是两次购票。
 */
(function () {
    "use strict";

    const BE03 = "BE03";

    /**
     * 候选经由站 = 框架内**所有合法换乘点**：
     *   · stationsData 里 type === "tsf" 的换乘站；
     *   · 站外虚拟换乘（VIRTUAL_TRANSFER_MAP / VIRTUAL_FREE_TRANSFER_MAP）两端的车站。
     * 每座经由站做 from→hub + hub→to 两段规划，拼出的走法若线路序列合法即入选。
     */
    function transferHubs() {
        const out = new Set();
        const stations = typeof stationsData !== "undefined" ? stationsData : null;
        if (stations) {
            Object.entries(stations).forEach(([id, s]) => {
                if (s && String(s.type) === "tsf") out.add(id);
            });
        }
        const maps = [
            typeof VIRTUAL_TRANSFER_MAP !== "undefined" ? VIRTUAL_TRANSFER_MAP : null,
            typeof VIRTUAL_FREE_TRANSFER_MAP !== "undefined" ? VIRTUAL_FREE_TRANSFER_MAP : null
        ];
        maps.forEach((m) => {
            if (!m) return;
            Object.entries(m).forEach(([from, list]) => {
                out.add(from);
                (list || []).forEach((to) => out.add(to));
            });
        });
        return [...out];
    }

    const table = () => (typeof FUZHOU_OFFICIAL_FARE !== "undefined" ? FUZHOU_OFFICIAL_FARE : null);
    const stationName = (sid) => {
        const s = typeof stationsData !== "undefined" ? stationsData[sid] : null;
        return s ? s.cn : sid;
    };
    const lineName = (id) => {
        const lines = typeof linesData !== "undefined" ? linesData : null;
        const l = lines && lines.find((x) => String(x.id) === String(id));
        return l ? l.name : String(id);
    };

    /** 单段行程的票价；带 viaBE03 时优先取对应档 */
    function priceOf(from, to, viaBE03) {
        const t = table();
        if (!t || !from || !to || from === to) return null;
        const raw = t[`${from}|${to}`] ?? t[`${to}|${from}`];
        if (raw === undefined) return null;
        if (!Array.isArray(raw)) return Number.isFinite(raw) ? raw : null;
        const hit = raw.find((o) => Boolean(o[1]) === Boolean(viaBE03)) || raw[0];
        return hit && Number.isFinite(hit[0]) ? hit[0] : null;
    }

    /** 该站对的全部官方计价档位 [{ price, viaBE03 }] */
    function fareOptions(from, to) {
        const t = table();
        if (!t || !from || !to) return [];
        const raw = t[`${from}|${to}`] ?? t[`${to}|${from}`];
        if (raw === undefined) return [];
        if (Array.isArray(raw)) return raw.map((o) => ({ price: o[0], viaBE03: Boolean(o[1]) }));
        return Number.isFinite(raw) ? [{ price: raw, viaBE03: false }] : [];
    }

    /** 合并后的步骤里，是否在 BE03 换乘进滨海快线 */
    function viaBE03(steps) {
        const rides = (steps || []).filter((s) => s.t === "ride");
        for (let i = 1; i < rides.length; i += 1) {
            const prev = rides[i - 1];
            const cur = rides[i];
            const at = (cur.stops && cur.stops[0]) || null;
            const tail = (prev.stops && prev.stops[prev.stops.length - 1]) || null;
            if (at === BE03 && tail === BE03 && String(cur.line || "").startsWith("BE")) return true;
        }
        return false;
    }

    /** 线路序列（连续去重），如 ["M1","M4","BE"] */
    function lineSeq(steps) {
        const seq = [];
        (steps || []).forEach((s) => {
            if (s.t !== "ride") return;
            const id = String(s.line || "").split("#")[0];
            if (id && seq[seq.length - 1] !== id) seq.push(id);
        });
        return seq;
    }

    /** 结算一条合并路径：站外换乘按两段相加，否则按整段查表 */
    function fareOf(steps) {
        const rides = (steps || []).filter((s) => s.t === "ride");
        if (!rides.length) return null;
        const entry = rides[0].stops[0];
        const exit = rides[rides.length - 1].stops[rides[rides.length - 1].stops.length - 1];
        // 找出付费出站换乘（walk.free === false）：这类要拆成两次购票
        const idx = (steps || []).findIndex((s) => s.t === "walk" && s.free === false);
        if (idx >= 0) {
            const before = steps.slice(0, idx).filter((s) => s.t === "ride");
            const after = steps.slice(idx + 1).filter((s) => s.t === "ride");
            if (before.length && after.length) {
                const a = before[before.length - 1];
                const b = after[0];
                const p1 = priceOf(entry, a.stops[a.stops.length - 1], viaBE03(before));
                const p2 = priceOf(b.stops[0], exit, viaBE03(after));
                return p1 !== null && p2 !== null ? p1 + p2 : null;
            }
        }
        return priceOf(entry, exit, viaBE03(steps));
    }

    /** 枚举缓存：同一对站只算一次（规划调用较重） */
    const cache = new Map();

    /**
     * 枚举框架内成立的换乘走法。
     * 去重键 = 线路序列 + 经由站 —— 同为「1号线→滨海快线」，
     * 经三叉街出站换乘与经福州火车站是两条不同的方案，不能合并。
     */
    function enumerate(from, to, plan) {
        const cacheKey = `${from}|${to}`;
        if (cache.has(cacheKey)) return cache.get(cacheKey);

        const seen = new Map();
        const add = (steps, hubId) => {
            const seq = lineSeq(steps);
            if (seq.length < 2) return;
            const key = `${seq.join("-")}@${hubId || "direct"}`;
            if (seen.has(key)) return;
            const fare = fareOf(steps);
            if (fare === null) return;
            const minutes = (steps || []).reduce((n, s) => n + (Number(s.minutes) || 0), 0);
            seen.set(key, {
                key,
                seq,
                hubId: hubId || "",
                label: seq.map(lineName).join(" → "),
                viaBE03: viaBE03(steps),
                minutes,
                fare,
                transfers: seq.length - 1
            });
        };

        const direct = plan(from, to);
        if (direct) add(direct.steps, "");

        transferHubs().forEach((hubId) => {
            if (hubId === from || hubId === to) return;
            const a = plan(from, hubId);
            const b = plan(hubId, to);
            if (!a || !b || !a.steps || !b.steps) return;
            add([...a.steps, ...b.steps], hubId);
        });

        const list = [...seen.values()].sort((x, y) => x.minutes - y.minutes);
        cache.set(cacheKey, list);
        return list;
    }

    /** 该站被哪些线路服务 */
    function linesOfStation(sid) {
        const lines = typeof linesData !== "undefined" ? linesData : null;
        if (!lines) return [];
        return lines.filter((l) => {
            const ids = l.stationIds || l["stationIds-way1"] || [];
            return ids.includes(sid);
        }).map((l) => String(l.id).split("#")[0]);
    }

    let forcedVia = null;

    /** 强制在指定站换乘（起点只在快线上则反向拆解） */
    function forceVia(sid) {
        const panel = window.CGoRoutePanel;
        if (!panel || typeof panel.setQueryOptions !== "function") return;
        const eps = typeof panel.getEndpoints === "function" ? panel.getEndpoints() : null;
        const fromSid = eps && eps.from;
        const fromLines = fromSid ? linesOfStation(fromSid) : [];
        const beOnly = fromLines.length > 0 && fromLines.every((id) => id === "BE");
        const node = beOnly ? { id: sid, banOut: ["BE"] } : { id: sid, banIn: ["BE"] };
        forcedVia = sid;
        window.__FZ_BE03_FORCED = sid;
        window.CGO_ROUTE_QUERY_OPTIONS = { vias: [node], viaTransfer: true, fallback: {} };
        panel.setQueryOptions({ vias: [node], viaTransfer: true, fallback: {} });
        if (typeof panel.requery === "function") panel.requery();
        try { syncToggles(); } catch (e) { /* 忽略 */ }
    }

    /**
     * 「少乘/不乘快线」= 让方案在滨海中央商务区换乘闸机处换线（快线只坐最后一小段）。
     * 起点若只在快线上则反向拆解；该 OD 无此走法时退回普通寻路。
     */
    function avoidVia(sid) {
        forcedVia = null;
        window.__FZ_BE03_FORCED = null;
        window.__FZ_AVOID_BE03 = sid || true;
        const panel = window.CGoRoutePanel;
        if (panel && typeof panel.setQueryOptions === "function") {
            const eps = typeof panel.getEndpoints === "function" ? panel.getEndpoints() : null;
            const fromSid = eps && eps.from;
            const fromLines = fromSid ? linesOfStation(fromSid) : [];
            const beOnly = fromLines.length > 0 && fromLines.every((id) => id === "BE");
            const node = beOnly ? { id: sid, banOut: ["BE"] } : { id: sid, banIn: ["BE"] };
            window.CGO_ROUTE_QUERY_OPTIONS = { vias: [node], viaTransfer: true, fallback: {} };
            panel.setQueryOptions({ vias: [node], viaTransfer: true, fallback: {} });
        }
        if (panel && typeof panel.requery === "function") panel.requery();
        try { syncToggles(); } catch (e) { /* 忽略 */ }
    }

    /** 恢复默认（优先乘坐快线） */
    function clearVia() {
        forcedVia = null;
        window.__FZ_BE03_FORCED = null;
        window.__FZ_AVOID_BE03 = null;
        const panel = window.CGoRoutePanel;
        if (panel && typeof panel.setQueryOptions === "function") panel.setQueryOptions(null);
        if (panel && typeof panel.requery === "function") panel.requery();
        try { syncToggles(); } catch (e) { /* 忽略 */ }
    }

    /** 结果下方：按走法列出候选方案；枚举失败或不足两条时，退回官方票价两档 */
    /**
     * 结果摘要（「约 X 分钟」下方）的两行说明：
     *   · 本方案需经过滨海中央商务区换乘闸机
     *   · 点此查看经过滨海中央商务区的其它换乘方案（可点，切换强制经由）
     * 仅当当前方案确实在 BE03 换乘时才显示。
     */
    function summaryHtml(route) {
        const via = route && ridesViaBE03(route);
        if (window.CGO_ROUTE_DEBUG) {
            console.log("[fz-summary] 是否经 BE03 换乘：", via,
                "｜steps:", (route && route.steps || []).filter((x) => x.t === "ride")
                    .map((x) => `${x.line}${x.stops ? "(" + x.stops[0] + "→" + x.stops[x.stops.length - 1] + ")" : ""}`).join(" > "));
        }
        if (!via) return "";
        const on = Boolean(forcedVia);
        return `<span class="fz-be03-note" style="margin-left:10px;font-size:11px;line-height:1.5;color:var(--text-light);display:inline-block;vertical-align:middle">`
            + `本方案需经过滨海中央商务区换乘闸机<br>`
            + `<button type="button" data-fz-via-link="1" style="all:unset;cursor:pointer;text-decoration:underline dotted">`
            + `${on ? "点此取消强制经由" : "点此查看经过滨海中央商务区的其它换乘方案"}</button></span>`;
    }

    /* ── 「经滨海中央商务区换乘」开关：规划卡 + 结果头部 ───────────── */

    const TOGGLE_ATTR = "data-fz-be03-toggle";

    /**
     * 规划卡里的**滑块开关**：左侧是轨道+滑块，右侧是文字标签。
     * 开启态轨道用主题色、滑块右移；关闭态灰底、滑块左移。
     */
    /**
     * 规划卡里的**双药丸分段选择器**：左「优先乘坐快线」、右「少乘/不乘快线」。
     * 用两个普通 button 自己管状态 —— 不用 label+checkbox，避免表单默认行为与事件双触发。
     */
    /* ── 两组切换药丸：快线偏好 + 换乘偏好 ─────────────────────── */

    const MODE_GROUPS = [
        { key: "be", options: [
            { key: "fast", text: "优先乘坐快线" },
            { key: "avoid", text: "少乘/不乘快线" }
        ] },
        { key: "xfer", options: [
            { key: "in", text: "仅站内换乘", hint: "禁止出站再进站的付费换乘" },
            { key: "out", text: "允许出站换乘", hint: "含站内换乘，出站与站内一起比" }
        ] },

    ];

    /* 默认：优先快线 + 站内换乘优先 */
    const MODE_STATE = { be: "fast", xfer: "in" };

    /** 面板初始化会重置 queryOptions；这里按状态静默重下发一次，避免被覆盖 */
    let lastAppliedOptions = null;
    /** 唯一真源：按当前两组状态生成查询选项（两条下发路径都必须用它） */
    function buildModeOptions() {
        const opts = {};
        if (MODE_STATE.xfer === "in") opts.noPaidWalk = true;
        if (MODE_STATE.be === "avoid") {
            /**
             * 「少乘/不乘快线」按**快线里程**计代价（新区段 0.3 元/km 是线性计费）：
             * 每坐 1 km 滨海快线按 +2「分钟」计权，让方案把快线里程压到最短。
             * 软约束：机场 / 大数据 / 首占 这类只有快线服务的站照常乘坐。
             */
            opts.linePenaltyPerKm = { BE: 2 };
        }
        return opts;
    }

    function syncQueryOptionsQuiet() {
        const panel = window.CGoRoutePanel;
        if (!panel || typeof panel.setQueryOptions !== "function") return;
        const opts = buildModeOptions();
        const json = JSON.stringify(opts);
        if (json === lastAppliedOptions) return;
        lastAppliedOptions = json;
        window.CGO_ROUTE_QUERY_OPTIONS = Object.keys(opts).length ? opts : null;
        panel.setQueryOptions(Object.keys(opts).length ? opts : null);
        /**
         * 只下发选项，**绝不 requery**：requery 会让面板重渲染，重渲染又触发观察器，
         * 形成 requery → 渲染 → requery 的死循环，主线程被占满后地图拖不动、缩放无响应。
         * 真正需要重查的场合只有用户点击药丸（走 applyModeOptions）。
         */
    }

    /** 把两组选择合成一份查询选项，交给面板的中立接口 */
    function applyModeOptions() {
        const panel = window.CGoRoutePanel;
        if (!panel || typeof panel.setQueryOptions !== "function") return;
        const opts = buildModeOptions();
        // 只有一项都没加时才传 null；「仅站内换乘」本身就是一条有效约束
        window.CGO_ROUTE_QUERY_OPTIONS = Object.keys(opts).length ? opts : null;
        panel.setQueryOptions(Object.keys(opts).length ? opts : null);
        lastAppliedOptions = JSON.stringify({ ...opts, vias: undefined });
        if (typeof panel.requery === "function") panel.requery();
        try { syncToggles(); } catch (e) { /* 忽略 */ }
    }

    function buildSwitch() {
        const wrap = document.createElement("div");
        wrap.setAttribute(TOGGLE_ATTR, "plan");
        wrap.style.cssText = "display:flex;flex-direction:column;gap:6px;margin:10px 0 0;";

        MODE_GROUPS.forEach((group) => {
            const row = document.createElement("div");
            row.style.cssText = "display:inline-flex;align-items:center;gap:2px;padding:2px;"
                + "border-radius:999px;border:1px solid var(--border-color,#d9dee5);"
                + "background:var(--panel-bg,#fff);align-self:flex-start;";
            group.options.forEach((opt) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.dataset.fzGroup = group.key;
                btn.dataset.fzMode = opt.key;
                btn.textContent = opt.text;
                if (opt.hint) btn.title = opt.hint;
                btn.style.cssText = "all:unset;cursor:pointer;padding:6px 12px;border-radius:999px;"
                    + "font-size:12px;line-height:1.2;white-space:nowrap;"
                    + "transition:background .15s,color .15s;";
                btn.addEventListener("click", (ev) => {
                    ev.preventDefault();
                    ev.stopPropagation();
                    MODE_STATE[group.key] = opt.key;
                    forcedVia = null;
                    window.__FZ_BE03_FORCED = null;
                    window.__FZ_AVOID_BE03 = group.key === "be" && opt.key === "avoid" ? "BE03" : null;
                    applyModeOptions();
                });
                row.appendChild(btn);
            });
            wrap.appendChild(row);
        });
        paintSwitch(wrap);
        return wrap;
    }

    function paintSwitch(wrap) {
        wrap.querySelectorAll("[data-fz-group]").forEach((btn) => {
            const group = btn.dataset.fzGroup;
            const on = MODE_STATE[group] === btn.dataset.fzMode;
            btn.style.background = on ? "var(--primary-color,#006098)" : "transparent";
            btn.style.color = on ? "#fff" : "var(--text-color,#333)";
            btn.style.fontWeight = on ? "700" : "400";
            btn.setAttribute("aria-pressed", on ? "true" : "false");
        });
    }


    function placeToggles() {
        const actions = document.querySelector("#cgo-route-card .cgo-rt-actions");
        const card = document.getElementById("cgo-route-card");
        const host = actions || card;
        if (host && !host.querySelector(`[${TOGGLE_ATTR}]`)) {
            host.appendChild(buildSwitch());
        }
    }

    /** 状态变化时刷新勾选态（不重建元素，避免打断点击） */
    function syncToggles() {
        document.querySelectorAll(`[${TOGGLE_ATTR}]`).forEach(paintSwitch);
    }

    function installToggles() {
        if (installToggles.done) return;
        installToggles.done = true;
        placeToggles();

        /**
         * 观察器必须防自激：回调里会补节点/改文案，这些改动本身又会触发观察。
         * 处理办法：① rAF 合并同一帧的多次变更；② 执行时先 disconnect，做完再 observe，
         * 保证「自己造成的改动」不会再触发自己。
         */
        let queued = false;
        const run = () => {
            queued = false;
            mo.disconnect();
            try {
                placeToggles();
                placeQuickPicks();
                lastAppliedOptions = null;   // 面板重渲染会清空 state.queryOptions，强制重下发
                syncQueryOptionsQuiet();
                syncToggles();
            } finally {
                mo.observe(document.body, { childList: true, subtree: true });
            }
        };
        /**
         * 节流：演示动画（线网发展史）每帧都会改动 DOM，若不限制，
         * 这里会跟着每帧重建药丸/快速选择，页面会越用越卡。
         * 只在「距上次执行 ≥ 400ms」时才真正干活。
         */
        let lastRunAt = 0;
        const mo = new MutationObserver(() => {
            if (queued) return;
            const now = Date.now();
            if (now - lastRunAt < 400) return;
            queued = true;
            lastRunAt = now;
            (window.requestAnimationFrame || ((cb) => setTimeout(cb, 16)))(run);
        });
        mo.observe(document.body, { childList: true, subtree: true });
    }

    /* 启动：把双药丸与快速选择注入规划卡（面板可能晚于本模块渲染，靠观察器补） */
    if (typeof document !== "undefined") {
        const boot = () => {
            installToggles();
            placeQuickPicks();
            syncQueryOptionsQuiet();
            // 首次查询前先下发默认约束（仅站内换乘 / 优先快线），否则第一次结果不受开关控制
            const panel = window.CGoRoutePanel;
            if (panel && typeof panel.setQueryOptions === "function") {
                const opts = {};
                if (MODE_STATE.xfer === "in") opts.noPaidWalk = true;
                window.CGO_ROUTE_QUERY_OPTIONS = Object.keys(opts).length ? opts : null;
                panel.setQueryOptions(Object.keys(opts).length ? opts : null);
            }
        };
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", boot, { once: true });
        } else {
            boot();
        }
    }

    /* ── 快速选择：火车站 / 机场 / 景点（数据全在福州模块里） ─────────── */

    const QUICK_GROUPS = [
        { title: "火车站", items: [
            { label: "福州火车站", sid: "M104" },
            { label: "福州火车南站", sid: "M121" }
        ] },
        { title: "机场", items: [{ label: "机场", sid: "BE02" }] },
        { title: "景点", items: [
            { label: "三坊七巷", hint: "东街口站 C口", sid: "M108", code: "C" },
            { label: "于山", hint: "南门兜站 M口", sid: "M109", code: "M" },
            { label: "乌山", hint: "南门兜站 D1口", sid: "M109", code: "D1" },
            { label: "上下杭", hint: "达道站 A口", sid: "M111", code: "A" },
            { label: "烟台山", hint: "上藤站 B口", sid: "M112", code: "B" },
            { label: "鼓山", hint: "鼓山站 A口", sid: "M221", code: "A" },
            { label: "西湖公园", hint: "西门站 B口", sid: "M407", code: "B" }
        ] }
    ];

    function buildQuickPicks() {
        const wrap = document.createElement("div");
        wrap.setAttribute("data-fz-quickpicks", "1");
        wrap.style.cssText = "margin-top:10px;padding-top:8px;border-top:1px dashed var(--border-color,#e2e6eb);"
            + "display:flex;flex-direction:column;gap:4px;";
        QUICK_GROUPS.forEach((group) => {
            const row = document.createElement("div");
            row.style.cssText = "display:flex;flex-wrap:wrap;gap:6px;align-items:center;";
            const title = document.createElement("span");
            title.textContent = group.title;
            title.style.cssText = "font-size:11px;color:var(--text-light);min-width:44px;";
            row.appendChild(title);
            group.items.forEach((item) => {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.textContent = item.hint ? `${item.label}（${item.hint}）` : item.label;
                btn.title = item.hint || item.label;
                btn.style.cssText = "all:unset;cursor:pointer;font-size:11px;padding:3px 8px;"
                    + "border-radius:999px;border:1px solid var(--border-color,#d9dee5);"
                    + "color:var(--text-main,#333);white-space:nowrap;";
                btn.addEventListener("click", (ev) => {
                    ev.preventDefault();
                    ev.stopPropagation();
                    const panel = window.CGoRoutePanel;
                    if (!panel || typeof panel.setEndpoint !== "function") return;
                    const eps = typeof panel.getEndpoints === "function" ? panel.getEndpoints() : {};
                    const field = eps.from ? "to" : "from";
                    panel.setEndpoint(field, item.sid, item.code);
                    const after = typeof panel.getEndpoints === "function" ? panel.getEndpoints() : {};
                    if (after.from && after.to && typeof panel.requery === "function") panel.requery();
                });
                row.appendChild(btn);
            });
            wrap.appendChild(row);
        });
        return wrap;
    }

    function placeQuickPicks() {
        const card = document.getElementById("cgo-route-card");
        if (!card) return;
        if (card.querySelector("[data-fz-quickpicks]")) return;
        const host = card.querySelector(".cgo-rt-actions") || card;
        host.appendChild(buildQuickPicks());
    }


    window.CGO_FuzhouRouteSchemes = { enumerate, fareOf, priceOf, lineSeq, viaBE03,
        forceVia, avoidVia, clearVia, installToggles, summaryHtml
    };
})();
