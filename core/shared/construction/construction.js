/**
 * CGo OpenMap - 建设进度共享层（数据 API + 车站信息板卡片）
 *
 * 多城共用：城市侧只提供「数据长什么样」与「卡片文案」，数据读取、状态判定、
 * 上一/下一区间查找、信息板渲染都在这里。视觉沿用沈阳「车站设施」列表
 * （info-row + 左侧 cgo-icon + 右侧状态/条数 + 详情折叠 + 底部来源注）。
 *
 *   CGoConstruction.register({
 *       idPrefix: "shenyang",
 *       dataGlobal: "SHENYANG_CONSTRUCTION_DATA",     // 或 dataGlobals: ["...", "..."]
 *       title: "建设进度",
 *       order: 24,                                    // 默认 24
 *       targetTab: "line-tab",                        // 默认 line-tab
 *       sourceNote: "以上进度来自官方公开报道，更新至 2026-12-16；具体以官方公告为准"
 *   });
 *
 * 数据 schema（与青岛一致）：
 *   window[dataGlobal] = {
 *     [lineId]: {
 *       stations: { [stationId]: { date, status, side, sourceName } },
 *       segments: {
 *         "A-B": { name, from, to, details: [{ side, date, status, estimated? }] },
 *         "C-D": { name, from, to, parts: [{ name, details: [...] }] }
 *       }
 *     }
 *   }
 *   - date 可为 "YYYY-MM-DD" / "YYYY-MM" / "—"；estimated: true 时界面追加「（推测）」。
 *   - 既有运营站可不录站体条目；只要相邻区间有 details，边界站仍显示该区间。
 *   - 缺失日期不会反推；未确认的「全线洞通」等推断不写入、也不展示。
 *
 * 对外接口（window.CGoConstruction）：
 *   register(config)                幂等：同一 idPrefix 保留首次配置、不重复注册模块
 *   getApi(idPrefix)                返回 { data, getLine, getStation, getSegment,
 *                                          getSegmentDetails, classifyStatus, statusColor,
 *                                          renderSegmentDetails, getStationName }
 *   registered                      idPrefix → config 的 Map（只读用途）
 *   STATUS_COLORS                   状态分类 → 语义色（供专题图复用）
 *
 * getApi 说明：
 *   - data 是 getter：每次读取 window[dataGlobal]（多全局时按线路合并），数据晚到也能取到；
 *     无数据时返回空对象 {}。若只配置一个全局，返回的就是该全局对象本身。
 *   - getSegment(lineId, a, b) 正反键均可（先查 "a-b" / "b-a"，再按 from/to 兜底）。
 *   - getSegmentDetails 展平 parts 并为每条明细附 partName（无 parts 时为区间名）。
 *   - classifyStatus / statusColor 沿用青岛口径，并把 "—" 视为无日期。
 *   - renderSegmentDetails(segment) 返回设施列表风格的明细 HTML 片段，供专题图区间弹窗复用。
 *   - getApi 可在 register 之前调用：未注册时按 <IDPREFIX>_CONSTRUCTION_DATA 约定兜底读数据。
 *
 * 信息板模块：`<idPrefix>-construction-progress`，挂 line-tab，默认 order 24。
 * 行顺序：上一区间 → 本站 → 下一区间（缺失的跳过；区间无 details 不出行）。
 * 站序优先走 CGoLineRouting（分支/环线安全），回退 context.lineInfo.stationIds，
 * 再回退 linesData 的 stationIds。站名取 processedStations || stationsData。
 *
 * 页面可能没有 StationBoard（register 不会抛错，API 仍可用）；若之后 StationBoard
 * 就绪，会在 DOMContentLoaded / load 或下一次 register 时补注册。样式自动注入
 * （currentScript.src → 同名 .css，保留 ?v=；<link data-cgo-construction-style>）。
 *
 * @event cgo:city-module-ready
 * @property {{ cityId: string, moduleId: string }} detail
 */
(function () {
    "use strict";

    const W = typeof window !== "undefined" ? window : globalThis;
    const doc = typeof document !== "undefined" ? document : null;

    const STYLE_FLAG_ATTR = "data-cgo-construction-style";
    const MODULE_SUFFIX = "-construction-progress";
    const DEFAULT_TARGET_TAB = "line-tab";
    const DEFAULT_ORDER = 24;
    const DEFAULT_TITLE = "建设进度";
    const DEFAULT_MORE_LABEL = "详情";
    const EXPANDED_LABEL = "收起";

    /** 状态分类 → 语义色（与卡片色点一致，供专题图等消费方复用） */
    const STATUS_COLORS = Object.freeze({
        building: "#e3a62f",
        complete: "#2f9d63",
        "not-started": "#9aa0a6"
    });

    /** 日期占位符：不视为「已有日期」，避免 "—" 被 truthy 误判为完成 */
    const DATE_PLACEHOLDERS = new Set(["", "—", "-", "–", "－", "未知", "暂无", "无", "N/A", "TBD"]);

    /** 无数据时的稳定空表（避免每个调用方各自处理 null） */
    const EMPTY_DATA = Object.freeze({});

    const SELF_URL = (() => {
        try {
            return (doc && doc.currentScript && doc.currentScript.src) || "";
        } catch (err) {
            return "";
        }
    })();

    /* ── 配置 / API 注册表 ───────────────────────────────────────────── */

    /** idPrefix → 归一化后的 config（首次注册为准） */
    const configs = new Map();
    /** idPrefix → API 对象（同一 idPrefix 始终返回同一对象） */
    const apis = new Map();
    /** idPrefix → "registered" | "pending"（StationBoard 尚未就绪） */
    const moduleStates = new Map();
    /** 换乘站在建线路入口模块的注册状态 */
    const linkModuleStates = new Map();
    /** 等待 StationBoard 的 idPrefix 集合 */
    const pendingPrefixes = new Set();

    /* ── 基础工具 ────────────────────────────────────────────────────── */

    function escapeHtml(value) {
        return String(value ?? "").replace(/[&<>"']/g, (ch) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[ch]));
    }

    const escapeAttribute = escapeHtml;

    /** 去掉 <br>、首尾空白；空值 / 占位符（—、未知…）统一视为「没有文本」 */
    function cleanText(value) {
        if (value === undefined || value === null) return "";
        const text = String(value).replace(/<br\s*\/?>/gi, "").trim();
        if (!text || DATE_PLACEHOLDERS.has(text)) return "";
        return text;
    }

    function hasRealDate(date) {
        if (date === undefined || date === null) return false;
        return !DATE_PLACEHOLDERS.has(String(date).trim());
    }

    function formatDate(detail) {
        const raw = detail && detail.date !== undefined && detail.date !== null
            ? String(detail.date).trim()
            : "";
        // 找不到真实“开始掘进/贯通”日期时留空，不再用 “—” 占位成可见文字。
        const text = hasRealDate(raw) ? raw : "";
        if (!text) return "";
        if (detail && detail.estimated) return `${text}（推测）`;
        return text;
    }

    /* ── 状态分类 / 颜色（沿用青岛口径） ─────────────────────────────── */

    /**
     * 状态分类：
     *   暂未/未开/未施工/未掘进 → not-started
     *   掘进中/施工中/主体结构施工/开挖中/建设中 → building
     *   封顶/贯通/完成/验收/已预留 → complete
     * 其余按是否有真实日期兜底（"—" / 空 / 未知 都不算日期，避免误判完成）。
     */
    function classifyStatus(status, date) {
        const text = String(status ?? "");
        if (/暂未|未开|未施工|未掘进/.test(text)) return "not-started";
        if (/掘进中|施工中|主体结构施工|开挖中|建设中/.test(text)) return "building";
        if (/封顶|贯通|完成|验收|已预留/.test(text)) return "complete";
        return hasRealDate(date) ? "complete" : "not-started";
    }

    function statusColor(status, date) {
        return STATUS_COLORS[classifyStatus(status, date)] || STATUS_COLORS["not-started"];
    }

    /* ── 站名 ────────────────────────────────────────────────────────── */

    /**
     * 站名：优先 processedStations，其次 stationsData（window 或全局词法绑定）。
     * 某张表缺该站时继续找下一张；都没有则回退站 ID，保证界面不空、不抛错。
     */
    function stationName(sid) {
        if (sid === undefined || sid === null) return "";
        const key = String(sid);
        if (!key) return "";

        const maps = [];
        if (W.processedStations && typeof W.processedStations === "object") maps.push(W.processedStations);
        if (W.stationsData && typeof W.stationsData === "object") maps.push(W.stationsData);
        try {
            if (typeof stationsData !== "undefined" && stationsData && typeof stationsData === "object") {
                maps.push(stationsData);
            }
        } catch (err) { /* 忽略未定义 / TDZ */ }

        for (const map of maps) {
            const station = map[key];
            if (!station || typeof station !== "object") continue;
            const name = cleanText(station.cn !== undefined ? station.cn : station.name);
            if (name) return name;
        }
        return key;
    }

    /* ── 数据读取（支持 dataGlobal / dataGlobals；晚到数据也能取到） ── */

    function normalizeConfig(config) {
        if (!config || typeof config !== "object") return null;
        const idPrefix = typeof config.idPrefix === "string" ? config.idPrefix.trim() : "";
        if (!idPrefix) return null;
        return { ...config, idPrefix };
    }

    /**
     * 解析该配置要读的全局名：dataGlobals 数组在前、dataGlobal 兜底；
     * 两者都没有时按 `<IDPREFIX>_CONSTRUCTION_DATA` 约定推断（供 getApi 先于 register 调用）。
     */
    function globalNamesFor(idPrefix) {
        const config = configs.get(idPrefix);
        const names = [];
        const push = (name) => {
            if (typeof name !== "string") return;
            const trimmed = name.trim();
            if (trimmed && !names.includes(trimmed)) names.push(trimmed);
        };
        if (config) {
            if (Array.isArray(config.dataGlobals)) config.dataGlobals.forEach(push);
            push(config.dataGlobal);
        }
        if (!names.length) {
            const guess = String(idPrefix || "").trim().toUpperCase().replace(/[^A-Z0-9]+/g, "_");
            if (guess) push(`${guess}_CONSTRUCTION_DATA`);
        }
        return names;
    }

    /** 读取全局：先直接按属性名，再兼容 "window.X" / "a.b" 这类点路径写法 */
    function readGlobal(name) {
        try {
            if (Object.prototype.hasOwnProperty.call(W, name)) return W[name];
            if (name.includes(".")) {
                return name.split(".").reduce((obj, part) => (obj === null || obj === undefined ? undefined : obj[part]), W);
            }
        } catch (err) { /* 忽略 */ }
        return undefined;
    }

    /** 多全局合并：按 lineId 合并 stations / segments，其余字段后者覆盖前者 */
    function mergeDataTables(tables) {
        const merged = {};
        tables.forEach((table) => {
            Object.keys(table).forEach((lineId) => {
                const source = table[lineId];
                if (!source || typeof source !== "object") return;
                let target = merged[lineId];
                if (!target || typeof target !== "object") target = merged[lineId] = {};
                Object.keys(source).forEach((field) => {
                    if (field === "stations" || field === "segments") {
                        const sourceMap = source[field];
                        if (!sourceMap || typeof sourceMap !== "object") return;
                        if (!target[field] || typeof target[field] !== "object") target[field] = {};
                        Object.assign(target[field], sourceMap);
                        return;
                    }
                    target[field] = source[field];
                });
            });
        });
        return merged;
    }

    /* ── 查询辅助 ────────────────────────────────────────────────────── */

    function findLine(data, lineId) {
        if (!data || lineId === undefined || lineId === null) return null;
        const key = String(lineId);
        if (!key) return null;
        const line = data[key];
        return line && typeof line === "object" ? line : null;
    }

    function findStation(data, lineId, stationId) {
        const line = findLine(data, lineId);
        if (!line || stationId === undefined || stationId === null) return null;
        const key = String(stationId);
        if (!key) return null;
        const stations = line.stations;
        if (!stations || typeof stations !== "object") return null;
        const detail = stations[key];
        return detail && typeof detail === "object" ? detail : null;
    }

    /**
     * 区间查找：正反键均可。
     * 先查 "a-b" / "b-a"；键名写法不同时再按 from/to 扫一遍兜底（同一个区间只存一份）。
     */
    function findSegment(data, lineId, a, b) {
        const line = findLine(data, lineId);
        if (!line || a === undefined || a === null || b === undefined || b === null) return null;
        const A = String(a);
        const B = String(b);
        if (!A || !B || A === B) return null;

        const segments = line.segments;
        if (!segments || typeof segments !== "object") return null;

        const forward = segments[`${A}-${B}`];
        if (forward && typeof forward === "object") return forward;
        const reverse = segments[`${B}-${A}`];
        if (reverse && typeof reverse === "object") return reverse;

        for (const key of Object.keys(segments)) {
            const segment = segments[key];
            if (!segment || typeof segment !== "object") continue;
            const from = segment.from === undefined || segment.from === null ? "" : String(segment.from);
            const to = segment.to === undefined || segment.to === null ? "" : String(segment.to);
            if ((from === A && to === B) || (from === B && to === A)) return segment;
        }
        return null;
    }

    /**
     * 展平区间明细：parts 按顺序拆开并为每条附 partName；
     * 无 parts 时 partName 取区间名（便于调用方统一按 partName 分组）。
     */
    function flattenSegmentDetails(segment) {
        if (!segment || typeof segment !== "object") return [];
        const baseName = cleanText(segment.name);
        const out = [];
        const parts = Array.isArray(segment.parts) ? segment.parts : [];
        const direct = Array.isArray(segment.details) ? segment.details : [];

        if (parts.length) {
            parts.forEach((part) => {
                const partName = cleanText(part && part.name) || baseName;
                const details = part && Array.isArray(part.details) ? part.details : [];
                details.forEach((detail) => {
                    if (detail && typeof detail === "object") out.push({ ...detail, partName });
                });
            });
            // 兼容同一区间同时写 details 与 parts 的情况：details 归入区间名分组
            direct.forEach((detail) => {
                if (detail && typeof detail === "object") out.push({ ...detail, partName: baseName });
            });
            return out;
        }

        direct.forEach((detail) => {
            if (detail && typeof detail === "object") out.push({ ...detail, partName: baseName });
        });
        return out;
    }

    /* ── 明细渲染（卡片展开区 + 专题图弹窗共用） ─────────────────────── */

    function groupSegmentDetails(segment) {
        if (!segment || typeof segment !== "object") return [];
        const details = flattenSegmentDetails(segment);
        if (!details.length) return [];

        const baseName = cleanText(segment.name);
        const hasParts = Array.isArray(segment.parts) && segment.parts.length > 0;
        if (!hasParts) return [{ name: "", details }];

        const groups = [];
        const byName = new Map();
        details.forEach((detail) => {
            const name = typeof detail.partName === "string" ? detail.partName.trim() : "";
            let group = byName.get(name);
            if (!group) {
                group = { name, details: [] };
                byName.set(name, group);
                groups.push(group);
            }
            group.details.push(detail);
        });
        // 仅当分段名能提供额外信息时才显示分组标题（partName === 区间名时不重复）
        const showHeading = groups.length > 1 || groups.some((group) => group.name && group.name !== baseName);
        return groups.map((group) => ({ ...group, showHeading }));
    }

    function detailItemHtml(detail) {
        if (!detail || typeof detail !== "object") return "";
        const sideText = cleanText(detail.side);
        const statusRaw = typeof detail.status === "string" ? detail.status : "";
        const statusText = cleanText(statusRaw) || "暂无更新";
        const kind = classifyStatus(statusRaw, detail.date);
        const dateText = formatDate(detail);
        const estimated = Boolean(detail.estimated) && hasRealDate(detail.date);
        return `
            <div class="cgo-con-item">
                ${sideText ? `<span class="cgo-con-side">${escapeHtml(sideText)}</span>` : ""}
                <span class="cgo-con-status"><span class="cgo-con-dot cgo-con-dot--${kind}"></span>${escapeHtml(statusText)}</span>
                <span class="cgo-con-date${estimated ? " cgo-con-date--estimated" : ""}">${escapeHtml(dateText)}</span>
            </div>
        `;
    }

    /**
     * 区间明细 HTML 片段（设施列表风格）。
     * 供信息卡展开区与专题图区间弹窗复用：不带外层卡片/标题/来源注，只含明细列表。
     * 无 parts 时直接列出左/右线；有 parts 时按 partName 分组（与区间名相同则不重复标题）。
     */
    function renderSegmentDetails(segment) {
        if (!segment || typeof segment !== "object") return "";
        const groups = groupSegmentDetails(segment);
        if (!groups.length) return "";
        const body = groups.map((group) => {
            const heading = group.showHeading && group.name
                ? `<div class="cgo-con-part">${escapeHtml(group.name)}</div>`
                : "";
            return `<div class="cgo-con-group">${heading}${group.details.map(detailItemHtml).join("")}</div>`;
        }).join("");
        return `<div class="cgo-con-detail-list">${body}</div>`;
    }

    /* ── 线路站序 / 相邻区间解析 ─────────────────────────────────────── */

    function getLinesData() {
        try {
            if (typeof linesData !== "undefined" && Array.isArray(linesData)) return linesData;
        } catch (err) { /* 忽略未定义 / TDZ */ }
        if (Array.isArray(W.linesData)) return W.linesData;
        return [];
    }

    function findLineObject(lineId, context) {
        const list = getLinesData();
        const fromData = list.find((line) => line && line.id === lineId);
        if (fromData) return fromData;
        const info = context && context.lineInfo;
        if (info && (info.id === lineId || !info.id)) return info;
        return null;
    }

    /**
     * 站序：CGoLineRouting（分支/环线安全）优先；其次 context.lineInfo.stationIds；
     * 再回退 linesData 的 stationIds；最后兼容未走交路模型的 stationIds-wayN。
     */
    function getLineStationIds(line, context) {
        const routing = W.CGoLineRouting;
        if (line && routing && typeof routing.allStationIds === "function") {
            try {
                const ids = routing.allStationIds(line);
                if (Array.isArray(ids) && ids.length) return ids;
            } catch (err) { /* 回退站序 */ }
        }
        const info = context && context.lineInfo;
        if (info && Array.isArray(info.stationIds) && info.stationIds.length) return info.stationIds;
        if (line && Array.isArray(line.stationIds) && line.stationIds.length) return line.stationIds;
        if (line && typeof line === "object") {
            const wayKey = Object.keys(line).find((key) => (
                /^stationIds-(way\d+|branch\d+)$/.test(key)
                && Array.isArray(line[key])
                && line[key].length > 0
            ));
            if (wayKey) return line[wayKey];
        }
        return [];
    }

    /**
     * 上一站 / 下一站候选：
     *   1. CGoLineRouting.neighbors（多交路时各方向可能有多个候选，按方向逐条取）；
     *   2. 站序下标 ±1 回退（分支线在无交路模型时才走到这里）。
     */
    function resolveAdjacent(line, lineId, stationId, context) {
        const routing = W.CGoLineRouting;
        let prevIds = [];
        let nextIds = [];
        let resolved = false;

        if (line && routing && typeof routing.neighbors === "function") {
            try {
                const nb = routing.neighbors(line, stationId);
                const prev = Array.isArray(nb && nb.prev) ? nb.prev.map((item) => item && item.id) : [];
                const next = Array.isArray(nb && nb.next) ? nb.next.map((item) => item && item.id) : [];
                // 两端站点必然至少有一侧候选；两侧都空说明该站不在线上（或线路无站序），交给下标回退
                if (prev.length || next.length) {
                    prevIds = prev.filter(Boolean);
                    nextIds = next.filter(Boolean);
                    resolved = true;
                }
            } catch (err) { /* 回退站序 */ }
        }

        if (!resolved) {
            const ids = getLineStationIds(line, context);
            const idx = ids.indexOf(stationId);
            if (idx > 0) prevIds.push(ids[idx - 1]);
            if (idx >= 0 && idx < ids.length - 1) nextIds.push(ids[idx + 1]);
        }

        return {
            prevIds: Array.from(new Set(prevIds)),
            nextIds: Array.from(new Set(nextIds))
        };
    }

    /** 区间去重键：同一区间可能同时是上一/下一候选（环线、折返、多交路），只渲染一次 */
    function segmentIdentity(segment, a, b, lineId) {
        const from = segment && segment.from !== undefined && segment.from !== null ? String(segment.from) : String(a);
        const to = segment && segment.to !== undefined && segment.to !== null ? String(segment.to) : String(b);
        const pair = from <= to ? `${from}|${to}` : `${to}|${from}`;
        return `${lineId}::${pair}`;
    }

    /* ── 信息卡模型 / HTML ───────────────────────────────────────────── */

    function segmentLabel(segment, a, b) {
        const name = cleanText(segment && segment.name);
        if (name) return name;
        const from = segment && segment.from !== undefined && segment.from !== null ? segment.from : a;
        const to = segment && segment.to !== undefined && segment.to !== null ? segment.to : b;
        const fromName = from ? stationName(from) : "";
        const toName = to ? stationName(to) : "";
        if (fromName && toName) return `${fromName}—${toName}`;
        return fromName || toName || "区间";
    }

    /**
     * 收集本线本站的展示模型：上一区间（可多条）、本站站体（可缺省）、下一区间（可多条）。
     * 只收有 details 的区间；无任何内容时返回 null（shouldRender 据此关闭）。
     */
    function collectModel(idPrefix, context) {
        if (!context || typeof context !== "object") return null;
        const info = context.lineInfo;
        const station = context.station;
        const lineId = (info && info.id) || context.tabId || "";
        const stationId = station && station.id;
        if (!lineId || stationId === undefined || stationId === null || stationId === "") return null;

        const api = getApi(idPrefix);
        const stationDetail = api.getStation(lineId, stationId);
        const line = findLineObject(lineId, context);
        const adjacent = resolveAdjacent(line, lineId, stationId, context);

        const seen = new Set();
        const collectSegments = (targetIds, direction) => {
            const out = [];
            targetIds.forEach((otherId) => {
                if (!otherId || otherId === stationId) return;
                const segment = direction === "prev"
                    ? api.getSegment(lineId, otherId, stationId)
                    : api.getSegment(lineId, stationId, otherId);
                if (!segment) return;
                const details = flattenSegmentDetails(segment);
                if (!details.length) return; // 区间无 details 不出行
                const identity = segmentIdentity(segment, otherId, stationId, lineId);
                if (seen.has(identity)) return;
                seen.add(identity);
                out.push({ direction, otherId, a: otherId, b: stationId, segment, details });
            });
            return out;
        };

        const prev = collectSegments(adjacent.prevIds, "prev");
        const next = collectSegments(adjacent.nextIds, "next");
        const hasStation = Boolean(stationDetail && Object.keys(stationDetail).length > 0);
        // 在建车站即使相邻区间暂无公开节点，也保留「上一区间 / 下一区间」占位，
        // 避免只出现「本站 + 下一区间」；既有边界站不补占位（其上一区间属于既有线）。
        if (hasStation) {
            const seen = new Set([...prev, ...next].map((entry) => entry.otherId));
            const addPlaceholder = (targetIds, direction, list) => {
                targetIds.forEach((otherId) => {
                    if (!otherId || otherId === stationId || seen.has(otherId)) return;
                    seen.add(otherId);
                    list.push({ direction, otherId, a: direction === "prev" ? otherId : stationId, b: direction === "prev" ? stationId : otherId, segment: null, details: [], missing: true });
                });
            };
            addPlaceholder(adjacent.prevIds, "prev", prev);
            addPlaceholder(adjacent.nextIds, "next", next);
        }
        if (!hasStation && !prev.length && !next.length) return null;

        return {
            lineId,
            stationId,
            stationDetail: hasStation ? stationDetail : null,
            prev,
            next
        };
    }

    /**
     * 折叠行 + 展开区（与沈阳车站设施列表同构）：
     *   info-row.cgo-con-row
     *     span.info-label.cgo-con-name > cgo-icon + 文本
     *     span.info-value > button.cgo-con-toggle[aria-expanded] > 状态/条数 + span.cgo-con-more
     *   div.cgo-con-detail[hidden]
     */
    function buildRowHtml({ icon, label, valueHtml, detailHtml }) {
        return `
            <div class="info-row cgo-con-row">
                <span class="info-label cgo-con-name">
                    <cgo-icon name="${escapeAttribute(icon)}" size="14"></cgo-icon>
                    <span class="cgo-con-label-text">${escapeHtml(label)}</span>
                </span>
                <span class="info-value">
                    <button type="button" class="cgo-con-toggle" aria-expanded="false">
                        ${valueHtml}
                        <span class="cgo-con-more" data-more="${DEFAULT_MORE_LABEL}">${DEFAULT_MORE_LABEL}</span>
                    </button>
                </span>
            </div>
            <div class="cgo-con-detail" hidden>${detailHtml}</div>
        `;
    }

    function renderSegmentRow(entry) {
        const directionLabel = entry && entry.direction === "prev" ? "上一区间" : "下一区间";
        if (entry && entry.missing) {
            const otherName = stationName(entry.otherId);
            const label = otherName ? `${directionLabel} · ${otherName}` : directionLabel;
            return `
                <div class="info-row cgo-con-row cgo-con-row--missing">
                    <span class="info-label cgo-con-name">
                        <cgo-icon name="route" size="14"></cgo-icon>
                        <span class="cgo-con-label-text">${escapeHtml(label)}</span>
                    </span>
                    <span class="info-value cgo-con-muted">暂无进度数据</span>
                </div>`;
        }
        const segment = entry && entry.segment;
        if (!segment || !Array.isArray(entry.details) || !entry.details.length) return "";
        const detailHtml = renderSegmentDetails(segment);
        if (!detailHtml) return "";
        const name = segmentLabel(segment, entry.a, entry.b);
        // 区间右侧不再写「N 条」：每个左/右线明细一个色块并列（颜色沿用状态语义色），
        // 鼠标悬停 / 读屏可读出「左线：区间贯通」；具体日期仍在「详情」展开里。
        const blocks = entry.details.map((detail) => {
            const kind = classifyStatus(detail && detail.status, detail && detail.date);
            const side = cleanText(detail && detail.side) || "区间";
            const status = cleanText(detail && detail.status) || "暂无更新";
            const date = formatDate(detail || {});
            const label = `${side}：${status}${date && date !== "—" ? `（${date}）` : ""}`;
            return `<i class="cgo-con-status-block cgo-con-status-block--${kind}" title="${escapeAttribute(label)}" aria-label="${escapeAttribute(label)}"></i>`;
        }).join("");
        const blockLabel = entry.details.map((detail) => {
            const side = cleanText(detail && detail.side) || "区间";
            const status = cleanText(detail && detail.status) || "暂无更新";
            return `${side}：${status}`;
        }).join("；");
        return buildRowHtml({
            icon: "route",
            label: `${directionLabel} · ${name}`,
            valueHtml: `<span class="cgo-con-blocks" role="img" aria-label="${escapeAttribute(blockLabel)}" title="${escapeAttribute(blockLabel)}">${blocks}</span>`,
            detailHtml
        });
    }

    function renderStationRow(model) {
        const detail = model && model.stationDetail;
        if (!detail) return "";
        const statusRaw = typeof detail.status === "string" ? detail.status : "";
        const statusText = cleanText(statusRaw) || "暂无更新";
        const kind = classifyStatus(statusRaw, detail.date);
        const dateText = formatDate(detail);
        const estimated = Boolean(detail.estimated) && hasRealDate(detail.date);

        // 来源工程名只在和本地站名不同时展示（如 0924 杨官 ↔ 张官屯）
        const sourceName = cleanText(detail.sourceName);
        const officialName = stationName(model.stationId);
        const showSource = Boolean(sourceName) && sourceName !== officialName;

        const detailHtml = `
            <div class="cgo-con-detail-list">
                <div class="cgo-con-item cgo-con-item--station">
                    <span class="cgo-con-date${estimated ? " cgo-con-date--estimated" : ""}">${escapeHtml(dateText)}</span>
                    <span class="cgo-con-status"><span class="cgo-con-dot cgo-con-dot--${kind}"></span>${escapeHtml(statusText)}</span>
                </div>
                ${showSource ? `<div class="cgo-con-extra">
                    <span class="cgo-con-extra-label">来源工程名</span>
                    <span class="cgo-con-extra-value">${escapeHtml(sourceName)}</span>
                </div>` : ""}
            </div>
        `;

        return buildRowHtml({
            icon: "location",
            label: "本站",
            valueHtml: `<span class="cgo-con-state"><span class="cgo-con-dot cgo-con-dot--${kind}"></span><span class="cgo-con-state-text">${escapeHtml(statusText)}</span></span>`,
            detailHtml
        });
    }

    function renderCard(idPrefix, context) {
        const model = collectModel(idPrefix, context);
        if (!model) return "";
        const config = configs.get(idPrefix) || {};
        const title = typeof config.title === "string" && config.title.trim() ? config.title.trim() : DEFAULT_TITLE;
        const sourceNote = typeof config.sourceNote === "string" ? config.sourceNote.trim() : "";

        const rows = [];
        model.prev.forEach((entry) => rows.push(renderSegmentRow(entry)));
        if (model.stationDetail) rows.push(renderStationRow(model));
        model.next.forEach((entry) => rows.push(renderSegmentRow(entry)));
        if (!rows.length) return "";

        return `
            <div class="cgo-con-section" data-cgo-construction-id="${escapeAttribute(idPrefix)}">
                <div class="info-label cgo-con-title">${escapeHtml(title)}</div>
                ${rows.join("")}
                ${sourceNote ? `<div class="cgo-con-source">
                    <cgo-icon name="info" size="12"></cgo-icon>
                    <span>${escapeHtml(sourceNote)}</span>
                </div>` : ""}
            </div>
        `;
    }

    /* ── 交互绑定 ────────────────────────────────────────────────────── */

    /**
     * 展开/收起：按钮是原生 button（可聚焦、回车/空格可触发），这里只同步
     * aria-expanded、detail.hidden 与「详情 / 收起」文案。
     * onMounted 收到的是整个信息板容器，监听器只挂在本次渲染出的节点上；
     * data-cgo-con-bound 防止 onMounted 被重复调用时叠加监听。
     */
    function bindToggles(container) {
        if (!container || typeof container.querySelectorAll !== "function") return;
        let toggles;
        try {
            toggles = container.querySelectorAll(".cgo-con-toggle");
        } catch (err) {
            return;
        }
        if (!toggles || typeof toggles.forEach !== "function") return;

        toggles.forEach((toggle) => {
            if (!toggle || (toggle.dataset && toggle.dataset.cgoConBound === "1")) return;
            const row = typeof toggle.closest === "function" ? toggle.closest(".cgo-con-row") : null;
            const detail = row ? row.nextElementSibling : null;
            if (!detail || !detail.classList || !detail.classList.contains("cgo-con-detail")) return;
            if (toggle.dataset) toggle.dataset.cgoConBound = "1";

            const more = typeof toggle.querySelector === "function" ? toggle.querySelector(".cgo-con-more") : null;
            const collapsedLabel = (more && more.dataset && more.dataset.more) || DEFAULT_MORE_LABEL;

            toggle.addEventListener("click", () => {
                // expanded 是点击前的状态：展开中再点即收起
                const expanded = toggle.getAttribute("aria-expanded") === "true";
                toggle.setAttribute("aria-expanded", String(!expanded));
                detail.hidden = expanded;
                if (more) more.textContent = expanded ? collapsedLabel : EXPANDED_LABEL;
            });
        });
    }

    /* ── StationBoard 模块注册 ───────────────────────────────────────── */

    function dispatchReady(idPrefix, moduleId) {
        try {
            const EventCtor = W.CustomEvent || (typeof CustomEvent !== "undefined" ? CustomEvent : null);
            if (!doc || typeof doc.dispatchEvent !== "function" || !EventCtor) return;
            doc.dispatchEvent(new EventCtor("cgo:city-module-ready", {
                detail: { cityId: idPrefix, moduleId }
            }));
        } catch (err) { /* 事件派发失败不影响模块 */ }
    }

    function buildModule(idPrefix, config) {
        const title = typeof config.title === "string" && config.title.trim() ? config.title.trim() : DEFAULT_TITLE;
        return {
            id: `${idPrefix}${MODULE_SUFFIX}`,
            name: typeof config.name === "string" && config.name.trim() ? config.name.trim() : title,
            targetTab: typeof config.targetTab === "string" && config.targetTab.trim()
                ? config.targetTab.trim()
                : DEFAULT_TARGET_TAB,
            order: typeof config.order === "number" && Number.isFinite(config.order)
                ? config.order
                : DEFAULT_ORDER,
            shouldRender(context) {
                try {
                    return Boolean(collectModel(idPrefix, context));
                } catch (err) {
                    return false;
                }
            },
            render(context) {
                try {
                    return renderCard(idPrefix, context);
                } catch (err) {
                    console.warn("[CGoConstruction] 信息卡渲染异常:", err);
                    return "";
                }
            },
            onMounted(container) {
                bindToggles(container);
            }
        };
    }

    /* ── 换乘站：在建线路车站详情入口 ───────────────────────────────── */

    function isNonMetroLine(line) {
        if (!line || typeof line !== "object") return true;
        if (line.isPointOnly) return true;
        const id = String(line.id || "");
        const name = String(line.name || "");
        const svg = String(line.svg || "");
        if (id === "Rwy" || /^HNT/i.test(id)) return true;
        if (/有轨|轻轨|铁路/.test(name)) return true;
        if (/tram/i.test(svg)) return true;
        return false;
    }

    function normalizeStationName(value) {
        return cleanText(value)
            .replace(/\s+/g, "")
            .replace(/[（(][^（）()]*[）)]/g, "")
            .trim();
    }

    /**
     * 既有线车站 → 同名的未开通线路车站（两条线使用不同站 ID 的换乘站）。
     * 例：1 号线「中街」(0119) 与 6 号线「中街」(0610)、2 号线「雾开河大街」(0247)
     * 与 9 号线「雾开河大街」(0900)。站 ID 相同的线路（如大连 4 号线换乘站）已在线路页签里，
     * 不再重复出入口；有轨 / 国铁不作为目标或来源。
     */
    function findInterchangeLinks(idPrefix, context) {
        if (!context || typeof context !== "object") return [];
        const info = context.lineInfo;
        const station = context.station;
        const currentLineId = info && info.id;
        const currentSid = station && station.id;
        if (!currentLineId || currentSid === undefined || currentSid === null || currentSid === "") return [];

        const currentLine = findLineObject(currentLineId, context);
        if (!currentLine || isNonMetroLine(currentLine)) return [];

        const currentName = normalizeStationName(stationName(currentSid));
        if (!currentName) return [];

        const config = configs.get(idPrefix) || {};
        const data = getApi(idPrefix).data || {};
        const lineOrder = Array.isArray(config.lineOrder) && config.lineOrder.length
            ? config.lineOrder
            : Object.keys(data);
        const lines = getLinesData();
        const links = [];
        const seen = new Set();

        lineOrder.forEach((lineId) => {
            if (!lineId || lineId === currentLineId) return;
            const lineData = data[lineId];
            if (!lineData || !lineData.stations || typeof lineData.stations !== "object") return;
            const targetLine = lines.find((line) => line && line.id === lineId);
            if (!targetLine || isNonMetroLine(targetLine)) return;
            Object.keys(lineData.stations).forEach((sid) => {
                if (!sid || sid === currentSid) return;
                if (normalizeStationName(stationName(sid)) !== currentName) return;
                const key = `${lineId}::${sid}`;
                if (seen.has(key)) return;
                seen.add(key);
                links.push({
                    lineId,
                    lineName: targetLine.name || lineId,
                    sid,
                    stationName: stationName(sid) || currentName
                });
            });
        });
        return links;
    }

    function buildLinkModule(idPrefix, config) {
        return {
            id: `${idPrefix}-construction-links`,
            name: "在建线路",
            targetTab: typeof config.targetTab === "string" && config.targetTab.trim() ? config.targetTab.trim() : DEFAULT_TARGET_TAB,
            // 放在 line-tab 最末端（排在 transfers=30 之后）：既有站长面板需向下滚动查看（用户明确要求）。
            order: 39,
            shouldRender(context) {
                try {
                    return findInterchangeLinks(idPrefix, context).length > 0;
                } catch (err) {
                    return false;
                }
            },
            render(context) {
                try {
                    const links = findInterchangeLinks(idPrefix, context);
                    if (!links.length) return "";
                    const rows = links.map((link) => `
                        <div class="info-row cgo-con-row cgo-con-link-row">
                            <span class="info-label cgo-con-name">
                                <cgo-icon name="route" size="14"></cgo-icon>
                                <span class="cgo-con-label-text">${escapeHtml(link.lineName)}（在建）</span>
                            </span>
                            <span class="info-value">
                                <button type="button" class="cgo-con-link-btn" data-target-sid="${escapeAttribute(link.sid)}" aria-label="查看${escapeAttribute(link.lineName)}${escapeAttribute(link.stationName)}站在建进度">
                                    <span>查看在建站详情</span>
                                    <cgo-icon name="arrow-right" size="12"></cgo-icon>
                                </button>
                            </span>
                        </div>`).join("");
                    return `
                        <div class="cgo-con-section cgo-con-links" data-cgo-construction-links="${escapeAttribute(idPrefix)}">
                            <div class="info-label cgo-con-title">在建线路</div>
                            ${rows}
                        </div>`;
                } catch (err) {
                    console.warn("[CGoConstruction] 在建线路入口渲染异常:", err);
                    return "";
                }
            },
            onMounted(container) {
                if (!container || typeof container.querySelectorAll !== "function") return;
                container.querySelectorAll(".cgo-con-link-btn").forEach((btn) => {
                    if (!btn || (btn.dataset && btn.dataset.cgoConLinkBound === "1")) return;
                    if (btn.dataset) btn.dataset.cgoConLinkBound = "1";
                    btn.addEventListener("click", (event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        const sid = btn.dataset ? btn.dataset.targetSid : "";
                        if (!sid) return;
                        if (typeof W.selectStation === "function") W.selectStation(sid);
                    });
                });
            }
        };
    }

    function ensureLinkModule(idPrefix) {
        const config = configs.get(idPrefix);
        if (!config) return false;
        const board = W.StationBoard;
        if (!board || typeof board.registerModule !== "function") {
            linkModuleStates.set(idPrefix, "pending");
            pendingPrefixes.add(idPrefix);
            return false;
        }
        const moduleId = `${idPrefix}-construction-links`;
        if (linkModuleStates.get(idPrefix) === "registered") return true;
        if (typeof board.getModule === "function") {
            try {
                if (board.getModule(moduleId)) {
                    linkModuleStates.set(idPrefix, "registered");
                    return true;
                }
            } catch (err) { /* 继续尝试注册 */ }
        }
        try {
            board.registerModule(buildLinkModule(idPrefix, config));
        } catch (err) {
            console.warn("[CGoConstruction] 注册在建线路入口失败:", err);
            linkModuleStates.set(idPrefix, "pending");
            pendingPrefixes.add(idPrefix);
            return false;
        }
        linkModuleStates.set(idPrefix, "registered");
        return true;
    }

    /**
     * 幂等注册模块：已注册则跳过；StationBoard 未就绪则记入 pending，等 DOMContentLoaded /
     * load 或下一次 register 时再尝试。若 StationBoard 中已有同名模块（例如脚本被加载两次），
     * 不覆盖已有实现。
     */
    function ensureModule(idPrefix) {
        const config = configs.get(idPrefix);
        if (!config) return false;
        const board = W.StationBoard;
        if (!board || typeof board.registerModule !== "function") {
            moduleStates.set(idPrefix, "pending");
            pendingPrefixes.add(idPrefix);
            return false;
        }

        const moduleId = `${idPrefix}${MODULE_SUFFIX}`;
        if (moduleStates.get(idPrefix) === "registered") {
            pendingPrefixes.delete(idPrefix);
            return true;
        }
        if (typeof board.getModule === "function") {
            try {
                if (board.getModule(moduleId)) {
                    moduleStates.set(idPrefix, "registered");
                    pendingPrefixes.delete(idPrefix);
                    dispatchReady(idPrefix, moduleId);
                    return true;
                }
            } catch (err) { /* 继续尝试注册 */ }
        }

        try {
            board.registerModule(buildModule(idPrefix, config));
        } catch (err) {
            console.warn("[CGoConstruction] 注册信息板模块失败:", err);
            moduleStates.set(idPrefix, "pending");
            pendingPrefixes.add(idPrefix);
            return false;
        }
        moduleStates.set(idPrefix, "registered");
        pendingPrefixes.delete(idPrefix);
        dispatchReady(idPrefix, moduleId);
        return true;
    }

    function retryPendingModules() {
        if (!pendingPrefixes.size) return;
        Array.from(pendingPrefixes).forEach((idPrefix) => {
            ensureModule(idPrefix);
            ensureLinkModule(idPrefix);
        });
    }

    /* ── 样式注入：按脚本自身 URL 找同名 css，query（?v=）原样搬过去 ── */

    function resolveSelfUrl() {
        if (SELF_URL) return SELF_URL;
        if (!doc) return "";
        try {
            const scripts = typeof doc.querySelectorAll === "function" ? doc.querySelectorAll("script[src]") : [];
            for (let i = scripts.length - 1; i >= 0; i -= 1) {
                const src = scripts[i].src || "";
                if (/construction\.js(\?|#|$)/.test(src)) return src;
            }
        } catch (err) { /* 忽略 */ }
        return "";
    }

    function injectStyle() {
        if (!doc) return;
        try {
            if (typeof doc.querySelector === "function" && doc.querySelector(`link[${STYLE_FLAG_ATTR}]`)) return;
            const selfUrl = resolveSelfUrl();
            if (!selfUrl) return;
            const href = selfUrl.replace(/construction\.js(\?|#|$)/, "construction.css$1");
            if (href === selfUrl) return;
            const link = doc.createElement("link");
            link.rel = "stylesheet";
            link.href = href;
            link.setAttribute(STYLE_FLAG_ATTR, "");
            const parent = doc.head || doc.documentElement || doc.body;
            if (parent && typeof parent.appendChild === "function") parent.appendChild(link);
        } catch (err) { /* 样式注入失败不影响功能 */ }
    }

    /* ── API 工厂 ────────────────────────────────────────────────────── */

    function createApi(idPrefix) {
        let dataCache = null;

        /**
         * 每次按当前配置解析全局名并读数据；只有全局引用变化时才重新合并。
         * 单全局直接返回原对象（保持引用一致，api.data === window[dataGlobal]）。
         */
        function readData() {
            const names = globalNamesFor(idPrefix);
            const refs = names.map((name) => readGlobal(name));
            const key = names.join("\u0001");
            if (dataCache
                && dataCache.key === key
                && dataCache.refs.length === refs.length
                && refs.every((ref, index) => ref === dataCache.refs[index])) {
                return dataCache.value;
            }

            const tables = refs.filter((table) => table && typeof table === "object");
            let value;
            if (!tables.length) value = EMPTY_DATA;
            else if (tables.length === 1) value = tables[0];
            else value = mergeDataTables(tables);
            dataCache = { key, refs, value };
            return value;
        }

        const api = {
            idPrefix,
            /** 当前数据表（getter；无数据时为 {}） */
            get data() {
                return readData();
            },
            /** 已注册配置（未注册时为 null） */
            get config() {
                return configs.get(idPrefix) || null;
            },
            getLine(lineId) {
                return findLine(readData(), lineId);
            },
            getStation(lineId, stationId) {
                return findStation(readData(), lineId, stationId);
            },
            getSegment(lineId, a, b) {
                return findSegment(readData(), lineId, a, b);
            },
            getSegmentDetails(lineId, a, b) {
                return flattenSegmentDetails(findSegment(readData(), lineId, a, b));
            },
            classifyStatus,
            statusColor,
            renderSegmentDetails,
            getStationName: stationName
        };
        return api;
    }

    /** 取得（必要时创建）某前缀的 API 对象；同一 idPrefix 始终返回同一引用 */
    function getApi(idPrefix) {
        const key = typeof idPrefix === "string" ? idPrefix.trim() : "";
        let api = apis.get(key);
        if (!api) {
            api = createApi(key);
            apis.set(key, api);
        }
        return api;
    }

    /**
     * 注册城市配置。幂等：
     *   - 同一 idPrefix 重复调用保留首次配置（不覆盖文案/数据源），不重复注册 StationBoard 模块；
     *   - 首次注册时 StationBoard 未就绪，后续再次调用或 DOMContentLoaded / load 时会补注册；
     *   - 页面始终没有 StationBoard 时仅注册 API，不抛错。
     */
    function register(config) {
        const normalized = normalizeConfig(config);
        if (!normalized) {
            if (config && typeof config === "object") {
                console.warn("[CGoConstruction] register 失败：缺少有效的 idPrefix");
            }
            return null;
        }
        const idPrefix = normalized.idPrefix;
        if (!configs.has(idPrefix)) configs.set(idPrefix, normalized);
        injectStyle();
        const api = getApi(idPrefix);
        ensureModule(idPrefix);
        ensureLinkModule(idPrefix);
        return api;
    }

    /* ── 启动：注入样式、监听 StationBoard 晚到 ──────────────────────── */

    injectStyle();

    if (doc && typeof doc.addEventListener === "function") {
        if (typeof doc.readyState === "string" && doc.readyState === "loading") {
            doc.addEventListener("DOMContentLoaded", retryPendingModules, { once: true });
        }
    }
    if (typeof W.addEventListener === "function") {
        W.addEventListener("load", retryPendingModules, { once: true });
    }

    /* ── 导出 ────────────────────────────────────────────────────────── */

    W.CGoConstruction = {
        register,
        getApi,
        /** idPrefix → config（只读用途；首次注册后不再变更） */
        registered: configs,
        STATUS_COLORS
    };
})();
