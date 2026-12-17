/**
 * CGo OpenMap - 共享「建设进度」专题图层
 *
 * 机制在共享层，城市只在 window.CGO_CONSTRUCTION_PROGRESS_CONFIG 声明展示范围：
 *   { idPrefix, lineOrder, dataGlobal, title, sourceNote }
 * 数据读取与状态判定统一走 window.CGoConstruction.getApi(idPrefix)，
 * 与车站信息卡（construction.js）共用同一份数据源与状态语义。
 *
 * 沈阳试点要点：不克隆、不隐藏原站名与呼出线（callout）。专题模式只做三件事：
 *   1. 隐藏基础线路实体（#lines-layer .line-visual-group）与未开通/高亮层；
 *   2. 压暗基础站点（#stations-layer .station → 0.35），由专题层自绘施工站体；
 *   3. 把 #lines-layer 提到进度层之上（z-index 26），让仍在 #lines-layer 里的
 *      呼出线（城市侧 data-cgo-callout-layer）继续显示在进度轨道之上；
 *      站名 #labels-layer（z-index 30）始终保持原样。
 * 因此退出专题只需移除 body class，基础线路/站点自然恢复，呼出线从未被改动。
 *
 * 对外接口：
 *   window.CGoConstructionProgressMap = { show, hide, toggle, rebuild, get visible }
 * 样式由本文件按 currentScript.src 推导同名 .css 自动注入（保留 ?v=）。
 */
(function () {
    "use strict";

    const SVG_NS = "http://www.w3.org/2000/svg";
    const SELF_URL = (document.currentScript && document.currentScript.src) || "";
    const STYLE_FLAG_ATTR = "data-cgo-construction-progress-map-style";

    const BUTTON_ID = "cgo-construction-progress-btn";
    const LAYER_ID = "cgo-construction-progress-layer";
    const LEGEND_ID = "cgo-construction-legend";
    const POPUP_ID = "cgo-construction-segment-popup";
    const BODY_ON_CLASS = "cgo-construction-progress-on";

    // 入口与浮窗：入口挂「地图小工具」窗口；图例 / 区间详情尽量用 CGoWM 窗口，
    // 移动端或 CGoWM 不可用时回退为普通浮层（保持原有底部抽屉体验）。
    const TOOL_ID = "construction-progress";
    const LEGEND_WM_ID = "cgo-construction-legend-window";
    const DETAIL_WM_ID = "cgo-construction-detail-window";
    const WM_MOBILE_MAX = 640;
    const TOOL_RETRY_MS = 200;
    const TOOL_RETRY_MAX = 25;

    // 区间热区的 class 由任务约定为 cgo-con-hit（与 construction.css 的 cgo-con-* 明细样式不冲突）。
    const HIT_CLASS = "cgo-con-hit";

    // 视觉常量（与信息卡 / 青岛专题层同一套口径）。
    const TRACK_OFFSET = 4.4;
    const TRACK_WIDTH = 6.0;
    const TRACK_INNER_WIDTH = 2.8;
    const STATION_OUTER_R = 8.75;
    const STATION_CORE_R = 6.85;
    // 状态语义对齐 SJURT（已封顶·已贯通 / 施工中·掘进中 / 未开工·数据暂缺合并），
    // 颜色与线型沿用青岛项目：封顶/贯通=线路色实线，施工=线路色+白芯，
    // 未开工/数据暂缺=灰色实线（不再用虚线，也不再单列“已开通”）。
    const NOT_STARTED_COLOR = "#7d7d7d";
    const MISSING_COLOR = NOT_STARTED_COLOR;
    const MISSING_WIDTH = 4;
    const SAMPLE_STEP = 4; // 地图单位：左右线偏移折线采样步长
    const HIT_WIDTH = 18;

    const POPUP_GAP = 14;
    const POPUP_MARGIN = 12;
    const MOBILE_QUERY = "(max-width: 640px)";

    const CONTROL_RETRY_MS = 100;
    const CONTROL_RETRY_MAX = 30; // ≈3s
    const CONFIG_RETRY_MS = 100;
    const CONFIG_RETRY_MAX = 30; // ≈3s
    const BUILD_RETRY_MS = 120;
    const BUILD_RETRY_MAX = 20;

    let visible = false;
    let built = false;
    let config = null;
    let api = null;
    let legendColors = [];

    let controlRetryTimer = null;
    let configRetryTimer = null;
    let buildRetryTimer = null;
    let buildRetryCount = 0;

    let popupDismissInstalled = false;
    let activeHit = null;
    let popupAnchor = null;

    // CGoWM 窗口状态：桌面端用窗口承载图例 / 区间详情；移动端回退普通浮层。
    let legendWmRegistered = false;
    let detailWmRegistered = false;
    let wmLegendOpen = false;
    let wmDetailOpen = false;
    let closingLegendFromMap = false;
    let closingDetailFromMap = false;
    let toolRetryTimer = null;
    let toolRetryCount = 0;
    let toolRegistered = false;

    /* ── 样式注入 ───────────────────────────────────────────────────── */

    function injectStyle() {
        if (!SELF_URL) return;
        if (document.querySelector(`link[${STYLE_FLAG_ATTR}]`)) return;
        const href = SELF_URL.replace(/construction-progress-map\.js(\?|#|$)/, "construction-progress-map.css$1");
        if (!href || href === SELF_URL) return;
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = href;
        link.setAttribute(STYLE_FLAG_ATTR, "");
        (document.head || document.documentElement).appendChild(link);
    }

    /* ── CGoWM 窗口接入 ─────────────────────────────────────────────── */

    /** 桌面端且 CGoWM 可用时才接管为 CGoWM 窗口；移动端保留普通浮层。 */
    function canUseWm() {
        return window.innerWidth > WM_MOBILE_MAX && !!window.CGoWMAdapter?.isActive?.();
    }

    function windowAdapter() {
        const adapter = window.CGoWMAdapter;
        return adapter && typeof adapter.registerResponsivePanel === "function" ? adapter : null;
    }

    function syncElementParent(el, parent) {
        if (el && parent && el.parentElement !== parent) parent.appendChild(el);
    }

    function registerLegendWindow() {
        if (legendWmRegistered) return true;
        const adapter = windowAdapter();
        const legend = document.getElementById(LEGEND_ID);
        if (!adapter || !legend) return false;

        legendWmRegistered = true;
        adapter.registerResponsivePanel({
            id: LEGEND_WM_ID,
            title: "建设进度图例",
            icon: "layer",
            className: "cgo-cpm-legend-window",
            element: legend,
            mobileHome: document.body,
            // 合并后的「建设进度」窗口：图例 + 当前区间明细；支持浮动与固定到右侧栏。
            allowModes: ["float", "sidebar"],
            sidebarSide: "right",
            defaultWidth: 320,
            defaultHeight: 300,
            minWidth: 250,
            minHeight: 140,
            defaultPosition: {
                x: 24,
                y: Math.max(80, (Number(window.innerHeight) || 900) - 320)
            },
            autoHeight: true,
            resizable: true,
            showMinimize: true,
            showMaximize: false,
            onClose: () => {
                wmLegendOpen = false;
                const el = document.getElementById(LEGEND_ID);
                if (el) {
                    el.hidden = true;
                    el.classList.remove("cgo-cpm-in-wm");
                }
                // 图例窗口即进度模式的控制窗：用户点标题栏关闭时，同时退出专题。
                if (!closingLegendFromMap && visible) setVisible(false);
            },
            onViewportSwitch: () => {
                const el = document.getElementById(LEGEND_ID);
                if (!el || !visible) return;
                if (canUseWm()) {
                    el.classList.add("cgo-cpm-in-wm");
                    el.hidden = false;
                    wmLegendOpen = true;
                    adapter.open(LEGEND_WM_ID);
                } else {
                    closingLegendFromMap = true;
                    try {
                        if (adapter.isOpen?.(LEGEND_WM_ID)) adapter.close(LEGEND_WM_ID);
                    } finally { closingLegendFromMap = false; }
                    wmLegendOpen = false;
                    el.classList.remove("cgo-cpm-in-wm");
                    clearInlineDetail();
                    syncElementParent(el, document.body);
                    el.hidden = false;
                }
            }
        });
        return true;
    }

    function openLegendWindow() {
        const legend = ensureLegend();
        if (!legend) return;
        legend.hidden = false;
        if (canUseWm() && registerLegendWindow()) {
            legend.classList.add("cgo-cpm-in-wm");
            // 若之前被移动端/CGoWM 挪进过窗口内容，先取回 body，再交给 adapter 挂载。
            if (legend.parentElement !== document.body && !legend.closest(".cgowm-window")) {
                document.body.appendChild(legend);
            }
            wmLegendOpen = true;
            window.CGoWMAdapter.open(LEGEND_WM_ID);
            return;
        }
        wmLegendOpen = false;
        legend.classList.remove("cgo-cpm-in-wm");
        syncElementParent(legend, document.body);
    }

    function closeLegendWindow() {
        const legend = document.getElementById(LEGEND_ID);
        if (!legend) return;
        legend.hidden = true;
        legend.classList.remove("cgo-cpm-in-wm");
        if (wmLegendOpen && window.CGoWMAdapter?.isActive?.()) {
            closingLegendFromMap = true;
            try { window.CGoWMAdapter.close(LEGEND_WM_ID); } finally { closingLegendFromMap = false; }
        }
        wmLegendOpen = false;
    }

    function registerDetailWindow() {
        if (detailWmRegistered) return true;
        const adapter = windowAdapter();
        const popup = document.getElementById(POPUP_ID);
        if (!adapter || !popup) return false;

        detailWmRegistered = true;
        adapter.registerResponsivePanel({
            id: DETAIL_WM_ID,
            title: "区间建设进度",
            icon: "route",
            className: "cgo-cpm-detail-window",
            element: popup,
            mobileHome: document.body,
            allowModes: ["float", "sidebar"],
            sidebarSide: "right",
            defaultWidth: 360,
            defaultHeight: 300,
            minWidth: 280,
            minHeight: 170,
            defaultPosition: {
                x: Math.max(24, (Number(window.innerWidth) || 1440) - 396),
                y: 88
            },
            resizable: true,
            showMinimize: true,
            showMaximize: false,
            onClose: () => {
                wmDetailOpen = false;
                document.body.classList.remove("cgo-construction-detail-open");
                const el = document.getElementById(POPUP_ID);
                if (el) {
                    el.hidden = true;
                    el.classList.remove("is-open", "cgo-cpm-in-wm");
                }
                if (!closingDetailFromMap) {
                    activeHit = null;
                    popupAnchor = null;
                }
            },
            onViewportSwitch: () => {
                const el = document.getElementById(POPUP_ID);
                if (!el || !visible || el.hidden) return;
                if (canUseWm()) {
                    el.classList.add("cgo-cpm-in-wm");
                    el.hidden = false;
                    wmDetailOpen = true;
                    adapter.open(DETAIL_WM_ID);
                } else {
                    closingDetailFromMap = true;
                    try {
                        if (adapter.isOpen?.(DETAIL_WM_ID)) adapter.close(DETAIL_WM_ID);
                    } finally { closingDetailFromMap = false; }
                    wmDetailOpen = false;
                    el.classList.remove("cgo-cpm-in-wm");
                    syncElementParent(el, document.body);
                    el.hidden = false;
                    el.classList.add("is-open");
                    positionPopup(el, popupAnchor);
                }
            }
        });
        return true;
    }

    /* ── 配置与数据源 ───────────────────────────────────────────────── */

    function readConfig() {
        const raw = window.CGO_CONSTRUCTION_PROGRESS_CONFIG;
        if (!raw || typeof raw !== "object") return null;
        if (typeof raw.idPrefix !== "string" || !raw.idPrefix.trim()) return null;
        if (!Array.isArray(raw.lineOrder) || !raw.lineOrder.length) return null;
        config = raw;
        return raw;
    }

    function getProgressApi() {
        if (api) return api;
        const manager = window.CGoConstruction;
        if (!manager || typeof manager.getApi !== "function") return null;
        const cfg = config || readConfig();
        if (!cfg) return null;
        try {
            const resolved = manager.getApi(cfg.idPrefix);
            if (resolved && typeof resolved === "object") api = resolved;
        } catch (err) {
            console.warn("[CGoConstructionProgressMap] 读取建设进度 API 失败", err);
        }
        return api;
    }

    function getLinesData() {
        return Array.isArray(window.linesData) ? window.linesData : [];
    }

    /** 坐标口径：processedStations（归并后的拓扑）优先，其次 stationsData。 */
    function getStationsData() {
        const processed = window.processedStations;
        if (processed && typeof processed === "object" && Object.keys(processed).length) return processed;
        const raw = window.stationsData;
        return raw && typeof raw === "object" ? raw : {};
    }

    function getMapSize() {
        const city = window.CURRENT_CITY || {};
        if (city.mapSize && Number(city.mapSize.width) > 0 && Number(city.mapSize.height) > 0) {
            return { width: Number(city.mapSize.width), height: Number(city.mapSize.height) };
        }
        const content = document.getElementById("map-content");
        const width = Number(content && content.offsetWidth) || 1850;
        const height = Number(content && content.offsetHeight) || 1300;
        return { width, height };
    }

    /* ── 小工具 ─────────────────────────────────────────────────────── */

    function stripBreakTags(value) {
        return String(value === undefined || value === null ? "" : value)
            .replace(/<br\s*\/?>/gi, "")
            .trim();
    }

    function escapeHtml(value) {
        return String(value === undefined || value === null ? "" : value).replace(/[&<>"']/g, (ch) => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[ch]));
    }

    function stationName(stations, sid) {
        const station = stations && stations[sid];
        const name = station ? stripBreakTags(station.cn !== undefined ? station.cn : station.name) : "";
        return name || String(sid === undefined || sid === null ? "" : sid);
    }

    function isMobileViewport() {
        if (typeof window.matchMedia === "function") return window.matchMedia(MOBILE_QUERY).matches;
        return window.innerWidth <= 640;
    }

    function clamp(value, min, max) {
        if (max < min) return min;
        return Math.min(Math.max(value, min), max);
    }

    /* ── 图层 / 图例 / 弹窗 DOM ─────────────────────────────────────── */

    function ensureLayer() {
        const content = document.getElementById("map-content");
        if (!content) return null;
        let layer = document.getElementById(LAYER_ID);
        if (!layer) {
            layer = document.createElementNS(SVG_NS, "svg");
            layer.id = LAYER_ID;
            layer.setAttribute("aria-hidden", visible ? "false" : "true");
            layer.setAttribute("focusable", "false");
            // 与 CSS 同值：内联一份，防止样式表尚未加载时图层错位。
            layer.style.position = "absolute";
            layer.style.inset = "0";
            layer.style.width = "100%";
            layer.style.height = "100%";
            layer.style.zIndex = "25";
            layer.style.pointerEvents = "none";
            layer.style.overflow = "visible";
            content.appendChild(layer);
        }
        syncLayerViewBox(layer);
        return layer;
    }

    function syncLayerViewBox(layer) {
        if (!layer) return;
        const size = getMapSize();
        layer.setAttribute("viewBox", `0 0 ${size.width} ${size.height}`);
        layer.setAttribute("preserveAspectRatio", "none");
        layer.setAttribute("width", "100%");
        layer.setAttribute("height", "100%");
    }

    function ensureLegend() {
        let legend = document.getElementById(LEGEND_ID);
        if (legend) return legend;

        legend = document.createElement("div");
        legend.id = LEGEND_ID;
        legend.hidden = true;
        legend.setAttribute("role", "note");
        legend.innerHTML = `
            <div class="cgo-cpm-legend-head">
                <cgo-icon name="layer" size="14" aria-hidden="true"></cgo-icon>
                <span class="cgo-cpm-legend-title"></span>
            </div>
            <div class="cgo-cpm-legend-items">
                <span class="cgo-cpm-legend-item">
                    <span class="cgo-cpm-legend-symbol" data-legend-symbol="complete" aria-hidden="true"></span>
                    <span class="cgo-cpm-legend-label">已封顶 / 已贯通</span>
                </span>
                <span class="cgo-cpm-legend-item">
                    <span class="cgo-cpm-legend-symbol" data-legend-symbol="building" aria-hidden="true"></span>
                    <span class="cgo-cpm-legend-label">施工中 / 掘进中</span>
                </span>
                <span class="cgo-cpm-legend-item">
                    <span class="cgo-cpm-legend-symbol" data-legend-symbol="unstarted" aria-hidden="true"></span>
                    <span class="cgo-cpm-legend-label">未开工 / 数据暂缺</span>
                </span>
            </div>
            <div class="cgo-cpm-legend-hint">点击区间轨道查看施工详情</div>
            <div class="cgo-cpm-legend-note"></div>
            <div class="cgo-cpm-inline-detail" id="cgo-construction-inline-detail" hidden></div>
            <div class="cgo-cpm-legend-actions">
                <button type="button" class="cgo-cpm-legend-exit" aria-label="退出建设进度专题">
                    <cgo-icon name="close" size="13"></cgo-icon>
                    <span>退出建设进度</span>
                </button>
            </div>`;
        document.body.appendChild(legend);

        const exitBtn = legend.querySelector(".cgo-cpm-legend-exit");
        if (exitBtn) {
            exitBtn.addEventListener("click", (event) => {
                event.preventDefault();
                event.stopPropagation();
                setVisible(false);
            });
        }
        return legend;
    }

    /**
     * 状态语义对齐 SJURT（已封顶·已贯通 / 施工中·掘进中 / 未开工·数据暂缺合并），
     * 颜色/线型沿用青岛项目；图例统一中性色，用线型与站点图元区分状态：
     * 已封顶/已贯通=实心站、施工/掘进=白芯线+白芯站、未开工/暂缺=灰实线+空心站。
     * 地图实际颜色按线路色（未开工/暂缺为灰色实线）。
     */
    function legendSymbolSvg(state) {
        const lineClass = state === "unstarted" ? "not-started" : state;
        const line = `<line x1="1" y1="9" x2="33" y2="9" class="cgo-cpm-legend-line cgo-cpm-legend-line--${lineClass}"></line>`;
        let inner = "";
        let station = "";
        if (state === "complete") {
            station = `<circle cx="17" cy="9" r="5" class="cgo-cpm-legend-station cgo-cpm-legend-station--complete"></circle>`;
        } else if (state === "building") {
            inner = `<line x1="1" y1="9" x2="33" y2="9" class="cgo-cpm-legend-line cgo-cpm-legend-line--core"></line>`;
            station = `<circle cx="17" cy="9" r="5.6" class="cgo-cpm-legend-station cgo-cpm-legend-station--building"></circle>`
                + `<circle cx="17" cy="9" r="2.7" class="cgo-cpm-legend-station-core"></circle>`;
        } else {
            station = `<circle cx="17" cy="9" r="5" class="cgo-cpm-legend-station cgo-cpm-legend-station--unstarted"></circle>`;
        }
        return `<svg class="cgo-cpm-legend-symbol-svg" viewBox="0 0 34 18" width="34" height="18" focusable="false" aria-hidden="true">${line}${inner}${station}</svg>`;
    }

    function updateLegend() {
        const legend = ensureLegend();
        const cfg = config || {};
        const title = cfg.title || "建设进度";
        const note = stripBreakTags(cfg.sourceNote || "");

        legend.setAttribute("aria-label", `${title}图例：已封顶/已贯通、施工中/掘进中、未开工/数据暂缺`);
        const titleEl = legend.querySelector(".cgo-cpm-legend-title");
        if (titleEl) titleEl.textContent = title;
        const noteEl = legend.querySelector(".cgo-cpm-legend-note");
        if (noteEl) {
            noteEl.textContent = note;
            noteEl.hidden = !note;
        }

        ["complete", "building", "unstarted"].forEach((state) => {
            const slot = legend.querySelector(`[data-legend-symbol="${state}"]`);
            if (slot) slot.innerHTML = legendSymbolSvg(state);
        });
    }

    function ensurePopup() {
        let popup = document.getElementById(POPUP_ID);
        if (popup) return popup;

        popup = document.createElement("div");
        popup.id = POPUP_ID;
        popup.className = "cgo-cpm-popup";
        popup.hidden = true;
        popup.tabIndex = -1;
        popup.setAttribute("role", "dialog");
        popup.setAttribute("aria-modal", "false");
        popup.setAttribute("aria-labelledby", "cgo-cpm-popup-title");
        popup.innerHTML = `
            <div class="cgo-cpm-popup-head">
                <div class="cgo-cpm-popup-heading">
                    <div class="cgo-cpm-popup-kicker">
                        <span class="cgo-cpm-popup-line-dot" aria-hidden="true"></span>
                        <span class="cgo-cpm-popup-line-name"></span>
                    </div>
                    <h2 class="cgo-cpm-popup-title" id="cgo-cpm-popup-title"></h2>
                    <p class="cgo-cpm-popup-sub"></p>
                </div>
                <button type="button" class="cgo-cpm-popup-close" title="关闭" aria-label="关闭区间详情">
                    <cgo-icon name="close" size="18"></cgo-icon>
                </button>
            </div>
            <div class="cgo-cpm-popup-body" tabindex="0" aria-label="区间施工进度明细"></div>
            <div class="cgo-cpm-popup-note"></div>`;
        document.body.appendChild(popup);

        const closeBtn = popup.querySelector(".cgo-cpm-popup-close");
        if (closeBtn) {
            closeBtn.addEventListener("click", (event) => {
                event.preventDefault();
                event.stopPropagation();
                closeSegmentPopup({ restoreFocus: true });
            });
        }
        return popup;
    }

    /* ── 区间弹窗：打开 / 定位 / 关闭 ───────────────────────────────── */

    function hitScreenPoint(hit) {
        if (!hit) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        try {
            const total = hit.getTotalLength();
            const point = hit.getPointAtLength(total / 2);
            const ctm = hit.getScreenCTM && hit.getScreenCTM();
            if (point && ctm) {
                const svg = hit.ownerSVGElement;
                if (svg && typeof svg.createSVGPoint === "function") {
                    const pt = svg.createSVGPoint();
                    pt.x = point.x;
                    pt.y = point.y;
                    const screen = pt.matrixTransform(ctm);
                    if (Number.isFinite(screen.x) && Number.isFinite(screen.y)) return { x: screen.x, y: screen.y };
                }
            }
        } catch (err) { /* 回退到包围盒中心 */ }
        try {
            const rect = hit.getBoundingClientRect();
            return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        } catch (err) {
            return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
        }
    }

    function anchorFromEvent(event, hit) {
        if (event && Number.isFinite(event.clientX) && Number.isFinite(event.clientY)
            && (event.clientX !== 0 || event.clientY !== 0)) {
            return { x: event.clientX, y: event.clientY };
        }
        return hitScreenPoint(hit);
    }

    /** 桌面端按点击位置定位并 clamp 在视口 / 地图容器内；≤640px 交给 CSS 底部抽屉。 */
    function positionPopup(popup, anchor) {
        if (!popup || popup.hidden) return;
        if (isMobileViewport()) {
            popup.style.left = "";
            popup.style.top = "";
            popup.style.right = "";
            popup.style.bottom = "";
            return;
        }

        const width = popup.offsetWidth || 360;
        const height = popup.offsetHeight || 240;
        const vw = window.innerWidth || document.documentElement.clientWidth || 1280;
        const vh = window.innerHeight || document.documentElement.clientHeight || 800;

        let minX = POPUP_MARGIN;
        let maxX = vw - POPUP_MARGIN;
        let minY = POPUP_MARGIN;
        let maxY = vh - POPUP_MARGIN;
        const mapRect = document.getElementById("map-container") && document.getElementById("map-container").getBoundingClientRect();
        if (mapRect && mapRect.width >= 80 && mapRect.height >= 80) {
            minX = Math.max(minX, mapRect.left + POPUP_MARGIN);
            maxX = Math.min(maxX, mapRect.right - POPUP_MARGIN);
            minY = Math.max(minY, mapRect.top + POPUP_MARGIN);
            maxY = Math.min(maxY, mapRect.bottom - POPUP_MARGIN);
        }

        const ax = anchor && Number.isFinite(anchor.x) ? anchor.x : vw / 2;
        const ay = anchor && Number.isFinite(anchor.y) ? anchor.y : vh / 2;

        let left = ax + POPUP_GAP;
        if (left + width > maxX) left = ax - width - POPUP_GAP;
        left = clamp(left, minX, Math.max(minX, maxX - width));

        let top = ay + POPUP_GAP;
        if (top + height > maxY) top = ay - height - POPUP_GAP;
        top = clamp(top, minY, Math.max(minY, maxY - height));

        popup.style.left = `${Math.round(left)}px`;
        popup.style.top = `${Math.round(top)}px`;
    }

    function fallbackDetailsHtml(segment, progressApi) {
        if (!segment || typeof segment !== "object") return "";
        const groups = [];
        if (Array.isArray(segment.parts) && segment.parts.length) {
            segment.parts.forEach((part) => {
                (part && Array.isArray(part.details) ? part.details : []).forEach((detail) => {
                    groups.push({ name: (part && part.name) || segment.name || "", detail });
                });
            });
        }
        if (Array.isArray(segment.details)) {
            segment.details.forEach((detail) => groups.push({ name: segment.name || "", detail }));
        }
        if (!groups.length) return "";

        const rows = groups.map(({ name, detail }) => {
            if (!detail || typeof detail !== "object") return "";
            const side = stripBreakTags(detail.side || "");
            const status = stripBreakTags(detail.status || "暂无更新");
            const rawDate = stripBreakTags(detail.date || "");
            const date = rawDate && rawDate !== "—" ? rawDate : "";
            const kind = classifyDetail(progressApi, detail);
            const badge = name
                ? `<span class="cgo-cpm-fallback-part">${escapeHtml(name)}</span>`
                : "";
            return `<div class="cgo-cpm-fallback-row">${badge}
                ${side ? `<span class="cgo-cpm-fallback-side">${escapeHtml(side)}</span>` : ""}
                <span class="cgo-cpm-fallback-status cgo-cpm-fallback-status--${kind}">${escapeHtml(status)}</span>
                <span class="cgo-cpm-fallback-date">${escapeHtml(date)}${date && detail.estimated ? "（推测）" : ""}</span>
            </div>`;
        }).join("");

        return `<div class="cgo-cpm-fallback">${rows}</div>`;
    }

    function renderDetailsHtml(segment, progressApi) {
        if (progressApi && typeof progressApi.renderSegmentDetails === "function") {
            try {
                const html = progressApi.renderSegmentDetails(segment);
                if (typeof html === "string" && html.trim()) return html;
            } catch (err) {
                console.warn("[CGoConstructionProgressMap] renderSegmentDetails 失败，使用兜底明细", err);
            }
        }
        return fallbackDetailsHtml(segment, progressApi);
    }

    /** 桌面端合并窗口：把当前区间明细写进图例窗口内的详情槽（不再另开一个 CGoWM 窗口）。 */
    function updateInlineDetail({ lineName, lineColor, title, fromName, toName, bodyHtml }) {
        const legend = ensureLegend();
        const slot = document.getElementById("cgo-construction-inline-detail");
        if (!legend || !slot) return;
        const sub = fromName && toName ? `起讫：${fromName} → ${toName}` : "";
        const color = lineColor || "var(--primary-color)";
        slot.innerHTML = `
            <div class="cgo-cpm-inline-head">
                <div class="cgo-cpm-inline-heading">
                    <div class="cgo-cpm-inline-kicker">
                        <span class="cgo-cpm-popup-line-dot" style="background:${escapeHtml(color)};"></span>
                        <span>${escapeHtml(lineName || "线路")}</span>
                    </div>
                    <div class="cgo-cpm-inline-title">${escapeHtml(title || "区间建设进度")}</div>
                    <div class="cgo-cpm-inline-sub"${sub ? "" : " hidden"}>${escapeHtml(sub)}</div>
                </div>
                <button type="button" class="cgo-cpm-inline-close" title="收起区间详情" aria-label="收起区间详情">
                    <cgo-icon name="close" size="14"></cgo-icon>
                </button>
            </div>
            <div class="cgo-cpm-inline-body">${bodyHtml}</div>`;
        slot.hidden = false;
        const closeBtn = slot.querySelector(".cgo-cpm-inline-close");
        if (closeBtn) {
            closeBtn.addEventListener("click", (event) => {
                event.preventDefault();
                event.stopPropagation();
                clearInlineDetail();
                activeHit = null;
                popupAnchor = null;
            });
        }
    }

    function clearInlineDetail() {
        const slot = document.getElementById("cgo-construction-inline-detail");
        if (!slot) return;
        slot.hidden = true;
        slot.innerHTML = "";
    }

    function openSegmentPopup(spec, anchor, options) {
        if (!spec || !spec.segment) return;
        const popup = ensurePopup();
        if (!popup) return;

        const cfg = config || {};
        const progressApi = getProgressApi() || spec.api || null;
        const stations = getStationsData();
        const segment = spec.segment;
        const fromName = stationName(stations, segment.from || spec.from);
        const toName = stationName(stations, segment.to || spec.to);
        const segmentName = stripBreakTags(segment.name || "");
        const lineName = stripBreakTags(spec.lineName || spec.lineId || "");
        const title = segmentName || (fromName && toName ? `${fromName}—${toName}区间` : "区间建设进度");

        const lineNameEl = popup.querySelector(".cgo-cpm-popup-line-name");
        if (lineNameEl) lineNameEl.textContent = lineName || "线路";
        const lineDotEl = popup.querySelector(".cgo-cpm-popup-line-dot");
        if (lineDotEl) lineDotEl.style.backgroundColor = spec.lineColor || "var(--primary-color)";

        const titleEl = popup.querySelector(".cgo-cpm-popup-title");
        if (titleEl) titleEl.textContent = title;
        const subEl = popup.querySelector(".cgo-cpm-popup-sub");
        if (subEl) {
            const sub = fromName && toName ? `起讫：${fromName} → ${toName}` : "";
            subEl.textContent = sub;
            subEl.hidden = !sub;
        }

        const detailsHtml = renderDetailsHtml(segment, progressApi);
        const bodyEl = popup.querySelector(".cgo-cpm-popup-body");
        if (bodyEl) {
            bodyEl.innerHTML = detailsHtml;
            bodyEl.scrollTop = 0;
        }

        const noteEl = popup.querySelector(".cgo-cpm-popup-note");
        if (noteEl) {
            const note = stripBreakTags(cfg.sourceNote || "");
            noteEl.textContent = note;
            noteEl.hidden = !note;
        }

        const wasOpen = !popup.hidden;
        activeHit = spec.hit || null;
        popupAnchor = anchor || null;
        document.body.classList.add("cgo-construction-detail-open");

        // 桌面端：区间详情独立为第二个 CGoWM 窗口；图例窗口仍由 setVisible 打开。
        // 移动端 / CGoWM 不可用：保留 fixed 弹窗（桌面跟随点击，≤640px 底部抽屉）。
        if (canUseWm() && registerDetailWindow()) {
            popup.classList.add("cgo-cpm-in-wm");
            popup.classList.remove("is-open");
            if (popup.parentElement !== document.body && !popup.closest(".cgowm-window")) {
                document.body.appendChild(popup);
            }
            popup.hidden = false;
            wmDetailOpen = true;
            const wmTitle = lineName && title ? `${lineName} · ${title}` : (title || "区间建设进度");
            try { window.CGoWMAdapter.update(DETAIL_WM_ID, { title: wmTitle }); } catch (err) { /* 忽略标题更新失败 */ }
            try { window.CGoWMAdapter.open(DETAIL_WM_ID); } catch (err) { /* 回退由外层兜底 */ }
            if (options && options.keyboard) {
                try { popup.focus({ preventScroll: true }); } catch (err) { try { popup.focus(); } catch (err2) { /* 忽略 */ } }
            }
            return;
        }

        wmDetailOpen = false;
        popup.classList.remove("cgo-cpm-in-wm");
        syncElementParent(popup, document.body);
        popup.hidden = false;
        popup.classList.add("is-open");

        // 先显示再量尺寸，避免隐藏状态下 offsetWidth 为 0 导致定位/夹取失准。
        positionPopup(popup, popupAnchor);
        if (wasOpen) popup.classList.remove("is-open");
        if (wasOpen) {
            // 强制重排后重新播放入场动画（连续点击不同区间）。
            void popup.offsetWidth;
            popup.classList.add("is-open");
        }
        if (options && options.keyboard) {
            try { popup.focus({ preventScroll: true }); } catch (err) { try { popup.focus(); } catch (err2) { /* 忽略 */ } }
        }
    }

    function closeSegmentPopup(options) {
        const popup = document.getElementById(POPUP_ID);
        const restoreFocus = !!(options && options.restoreFocus);
        const target = activeHit && activeHit.isConnected ? activeHit : null;

        if (wmDetailOpen && window.CGoWMAdapter?.isActive?.()) {
            closingDetailFromMap = true;
            try { window.CGoWMAdapter.close(DETAIL_WM_ID); } finally { closingDetailFromMap = false; }
        }
        wmDetailOpen = false;
        clearInlineDetail();
        document.body.classList.remove("cgo-construction-detail-open");

        if (popup) {
            popup.classList.remove("is-open", "cgo-cpm-in-wm");
            popup.hidden = true;
            popup.style.left = "";
            popup.style.top = "";
            popup.style.right = "";
            popup.style.bottom = "";
        }
        activeHit = null;
        popupAnchor = null;

        if (restoreFocus && target) {
            try { target.focus({ preventScroll: true }); } catch (err) { try { target.focus(); } catch (err2) { /* 忽略 */ } }
        }
    }

    function installPopupDismissHandlers() {
        if (popupDismissInstalled) return;
        popupDismissInstalled = true;

        // 外部点击：点击弹窗与区间热区之外（含站名 / 站点 / 图例 / 空白）即关闭。
        document.addEventListener("pointerdown", (event) => {
            if (!visible) return;
            const popup = document.getElementById(POPUP_ID);
            if (!popup || popup.hidden) return;
            const target = event.target;
            if (!target || typeof target.closest !== "function") return;
            if (target.closest(`#${POPUP_ID}`)) return;
            // 点 CGoWM 的标题栏 / 图例窗口不应关闭详情；只有点到地图等外部区域才关。
            if (target.closest(".cgowm-window")) return;
            if (target.closest(`.${HIT_CLASS}`)) return;
            closeSegmentPopup({ restoreFocus: false });
        }, true);

        // Esc：先收起合并窗口里的区间明细（如有）；否则关闭普通弹窗并送回焦点。
        document.addEventListener("keydown", (event) => {
            if (event.key !== "Escape") return;
            const inline = document.getElementById("cgo-construction-inline-detail");
            if (inline && !inline.hidden) {
                event.preventDefault();
                event.stopPropagation();
                clearInlineDetail();
                activeHit = null;
                popupAnchor = null;
                return;
            }
            const popup = document.getElementById(POPUP_ID);
            if (!popup || popup.hidden) return;
            event.preventDefault();
            event.stopPropagation();
            closeSegmentPopup({ restoreFocus: true });
        }, true);

        window.addEventListener("resize", () => {
            const popup = document.getElementById(POPUP_ID);
            if (!popup || popup.hidden) return;
            if (wmDetailOpen || canUseWm()) return; // CGoWM 自己接管窗口尺寸/位置
            positionPopup(popup, popupAnchor);
        });
    }

    /* ── 基础路径投影与偏移采样 ─────────────────────────────────────── */

    function findBasePath(lineId) {
        const rawId = String(lineId);
        const escaped = (typeof CSS !== "undefined" && typeof CSS.escape === "function")
            ? CSS.escape(rawId)
            : rawId.replace(/["\\]/g, "\\$&");
        const path = document.querySelector(
            `#lines-layer .line-visual-group[data-visual-id="${escaped}"] .line-visual-inner`
        );
        if (!path || typeof path.getTotalLength !== "function") return null;
        try {
            const total = path.getTotalLength();
            if (!Number.isFinite(total) || total <= 0) return null;
        } catch (err) {
            return null;
        }
        return path;
    }

    /** 把地图坐标投影到已渲染路径上，返回沿路径累计长度（先粗采样再局部细化）。 */
    function closestLengthOnPath(path, point) {
        let total = 0;
        try { total = path.getTotalLength(); } catch (err) { return null; }
        if (!Number.isFinite(total) || total <= 0) return null;

        const sampleCount = Math.max(24, Math.ceil(total / 24));
        let step = total / sampleCount;
        let bestLength = 0;
        let bestDistance2 = Infinity;

        const test = (length) => {
            const clamped = Math.max(0, Math.min(total, length));
            let p = null;
            try { p = path.getPointAtLength(clamped); } catch (err) { return; }
            if (!p) return;
            const dx = p.x - point.x;
            const dy = p.y - point.y;
            const d2 = dx * dx + dy * dy;
            if (d2 < bestDistance2) {
                bestDistance2 = d2;
                bestLength = clamped;
            }
        };

        for (let i = 0; i <= sampleCount; i += 1) test(i * step);
        for (let round = 0; round < 6; round += 1) {
            const start = Math.max(0, bestLength - step);
            const end = Math.min(total, bestLength + step);
            const localStep = (end - start) / 8 || step / 8;
            for (let i = 0; i <= 8; i += 1) test(start + localStep * i);
            step = localStep;
        }
        return bestLength;
    }

    /**
     * 沿已渲染路径采样并做平行偏移，返回 path 的 d。
     * 屏幕坐标 y 轴向下：沿 from → to 前进时，(-dy, dx) 为右侧法线，
     * 因此正偏移 = 右线、负偏移 = 左线。offset = 0 时即区间中心线（热区用）。
     * 采样步长 ≈ SAMPLE_STEP 个地图单位，曲线处自然跟随原路径。
     */
    function sampledOffsetPath(path, startLength, endLength, offset) {
        let total = 0;
        try { total = path.getTotalLength(); } catch (err) { return ""; }
        if (!Number.isFinite(total) || total <= 0) return "";

        const signedSpan = endLength - startLength;
        const span = Math.abs(signedSpan);
        if (!Number.isFinite(span) || span < 0.01) return "";

        const direction = signedSpan >= 0 ? 1 : -1;
        const count = Math.max(2, Math.ceil(span / SAMPLE_STEP));
        const parts = [];
        const delta = Math.max(0.75, Math.min(3, span / (count * 2)));

        for (let i = 0; i <= count; i += 1) {
            const t = i / count;
            const length = Math.max(0, Math.min(total, startLength + signedSpan * t));
            let p;
            let p0;
            let p1;
            try {
                p = path.getPointAtLength(length);
                p0 = path.getPointAtLength(Math.max(0, Math.min(total, length - delta * direction)));
                p1 = path.getPointAtLength(Math.max(0, Math.min(total, length + delta * direction)));
            } catch (err) {
                return "";
            }
            if (!p || !p0 || !p1) return "";

            let dx = p1.x - p0.x;
            let dy = p1.y - p0.y;
            let mag = Math.hypot(dx, dy);
            if (mag < 1e-6) {
                dx = direction;
                dy = 0;
                mag = 1;
            }
            const nx = -dy / mag;
            const ny = dx / mag;
            const x = p.x + nx * offset;
            const y = p.y + ny * offset;
            parts.push(`${i === 0 ? "M" : "L"}${x.toFixed(2)},${y.toFixed(2)}`);
        }
        return parts.join(" ");
    }

    /* ── 状态与站体 ─────────────────────────────────────────────────── */

    function classifyDetail(progressApi, detail) {
        if (progressApi && typeof progressApi.classifyStatus === "function") {
            try {
                const kind = progressApi.classifyStatus(detail && detail.status, detail && detail.date);
                if (kind === "complete" || kind === "building" || kind === "not-started") return kind;
            } catch (err) { /* 回退下方通用判定 */ }
        }
        // 兜底（与 construction.js 的分类口径一致，仅在 API 不可用时启用）。
        const text = String((detail && detail.status) || "");
        if (/暂未|未开|未施工|未掘进/.test(text)) return "not-started";
        if (/掘进中|施工中|主体结构施工|开挖中|建设中/.test(text)) return "building";
        if (/封顶|贯通|完成|验收|已预留/.test(text)) return "complete";
        const date = String((detail && detail.date) || "");
        return date && date !== "—" ? "complete" : "not-started";
    }

    function getSegmentDetails(progressApi, lineId, fromId, toId, segment) {
        if (progressApi && typeof progressApi.getSegmentDetails === "function") {
            try {
                const list = progressApi.getSegmentDetails(lineId, fromId, toId);
                if (Array.isArray(list)) return list;
            } catch (err) { /* 回退 segment 原始明细 */ }
        }
        if (segment && Array.isArray(segment.parts) && segment.parts.length) {
            return segment.parts.flatMap((part) => (part && Array.isArray(part.details) ? part.details : []));
        }
        return segment && Array.isArray(segment.details) ? segment.details : [];
    }

    function appendTrack(parent, path, fromLength, toLength, detail, line, progressApi) {
        const sideText = String((detail && detail.side) || "").trim();
        const side = sideText === "右线" ? "right" : sideText === "左线" ? "left" : "";
        // 无侧别 / 未知侧别：跳过，不画中线、不猜测方向。
        if (!side) return 0;

        const offset = side === "right" ? TRACK_OFFSET : -TRACK_OFFSET;
        const d = sampledOffsetPath(path, fromLength, toLength, offset);
        if (!d) return 0;

        const kind = classifyDetail(progressApi, detail);
        const state = kind === "complete" ? "complete" : kind === "building" ? "building" : "not-started";
        // 沿用青岛样式：封顶/贯通=线路色实线；施工=线路色+白芯；未开工/暂缺=灰色实线。
        const color = state === "not-started" ? NOT_STARTED_COLOR : (line.color || "var(--primary-color)");

        const base = document.createElementNS(SVG_NS, "path");
        base.setAttribute("d", d);
        base.setAttribute("class", `cgo-cpm-track cgo-cpm-track--${state}`);
        base.setAttribute("fill", "none");
        base.setAttribute("stroke", color);
        base.setAttribute("stroke-width", String(state === "not-started" ? MISSING_WIDTH : TRACK_WIDTH));
        base.setAttribute("stroke-linecap", "butt");
        base.setAttribute("stroke-linejoin", "round");
        base.dataset.side = sideText;
        base.dataset.state = state;
        base.dataset.status = (detail && detail.status) || "";
        parent.appendChild(base);

        // 施工中：线路色轨道 + 白色芯线（青岛样式）。
        if (state === "building") {
            const inner = document.createElementNS(SVG_NS, "path");
            inner.setAttribute("d", d);
            inner.setAttribute("class", "cgo-cpm-track cgo-cpm-track-inner");
            inner.setAttribute("fill", "none");
            inner.setAttribute("stroke", "#ffffff");
            inner.setAttribute("stroke-width", String(TRACK_INNER_WIDTH));
            inner.setAttribute("stroke-linecap", "butt");
            inner.setAttribute("stroke-linejoin", "round");
            inner.dataset.side = sideText;
            inner.dataset.state = state;
            parent.appendChild(inner);
        }
        return 1;
    }

    /**
     * 数据暂缺的轨道：中性灰实线，不参与状态分类、不生成热区 / 详情。
     * 用于「整段区间无节点」与「已知单侧、另一侧暂无公开节点」两种空缺。
     */
    function appendMissingTrack(parent, path, fromLength, toLength, side, line) {
        const sideText = side === "right" ? "右线" : "左线";
        const offset = side === "right" ? TRACK_OFFSET : -TRACK_OFFSET;
        const d = sampledOffsetPath(path, fromLength, toLength, offset);
        if (!d) return 0;
        const base = document.createElementNS(SVG_NS, "path");
        base.setAttribute("d", d);
        base.setAttribute("class", "cgo-cpm-track cgo-cpm-track--missing");
        base.setAttribute("fill", "none");
        base.setAttribute("stroke", MISSING_COLOR);
        base.setAttribute("stroke-width", String(MISSING_WIDTH));
        base.setAttribute("stroke-linecap", "butt");
        base.setAttribute("stroke-linejoin", "round");
        base.dataset.side = sideText;
        base.dataset.state = "missing";
        base.dataset.missing = "1";
        parent.appendChild(base);
        return 1;
    }

    function createStationGroup(stationId, x, y, state, color, extraClass, statusLabel) {
        const group = document.createElementNS(SVG_NS, "g");
        group.setAttribute("class", `cgo-cpm-station cgo-cpm-station--${state}${extraClass ? ` ${extraClass}` : ""}`);
        group.setAttribute("transform", `translate(${x} ${y})`);
        group.dataset.stationId = stationId;
        if (statusLabel) group.dataset.status = statusLabel;

        // 沿用青岛样式：封顶=白外圈+线路色芯；在建=线路色外圈+白芯；未开工=白外圈+灰芯。
        const halo = document.createElementNS(SVG_NS, "circle");
        halo.setAttribute("class", "cgo-cpm-station-halo");
        halo.setAttribute("r", String(STATION_OUTER_R));
        halo.setAttribute("fill", state === "building" ? color : "#ffffff");
        group.appendChild(halo);

        const core = document.createElementNS(SVG_NS, "circle");
        core.setAttribute("class", "cgo-cpm-station-core");
        core.setAttribute("r", String(STATION_CORE_R));
        if (state === "building") core.setAttribute("fill", "#ffffff");
        else if (state === "not-started") core.setAttribute("fill", NOT_STARTED_COLOR);
        else core.setAttribute("fill", color);
        group.appendChild(core);

        return group;
    }

    function appendStation(parent, stationId, station, progressInfo, line, progressApi) {
        if (!station || !progressInfo) return 0;
        const x = Number(station.x);
        const y = Number(station.y);
        if (!Number.isFinite(x) || !Number.isFinite(y)) return 0;

        const kind = classifyDetail(progressApi, progressInfo);
        const state = kind === "complete" ? "topped" : kind === "building" ? "building" : "not-started";
        const color = line.color || "#888";
        const group = createStationGroup(
            stationId, x, y, state,
            color,
            "",
            progressInfo.status || ""
        );
        group.dataset.date = progressInfo.date || "";
        group.dataset.lineId = line.id || "";
        parent.appendChild(group);
        return 1;
    }

    /** 区间端点缺少站体条目、但本身是既有站（type !== "no"）：补画「建成衔接站」。 */
    function appendJunctionStation(parent, stationId, station, line) {
        if (!station) return 0;
        if (station.type === "no") return 0;
        const x = Number(station.x);
        const y = Number(station.y);
        if (!Number.isFinite(x) || !Number.isFinite(y)) return 0;

        const group = createStationGroup(
            stationId, x, y, "topped",
            line.color || "#888",
            "cgo-cpm-station--junction",
            "既有运营衔接站"
        );
        group.dataset.lineId = line.id || "";
        parent.appendChild(group);
        return 1;
    }

    /* ── 区间热区 ───────────────────────────────────────────────────── */

    function buildHitAriaLabel(lineName, fromName, toName, segmentName) {
        const parts = [];
        if (lineName) parts.push(stripBreakTags(lineName));
        if (fromName && toName) parts.push(`${fromName}至${toName}区间`);
        if (segmentName) parts.push(segmentName);
        parts.push("建设进度");
        parts.push("按 Enter 或空格键查看详情");
        return parts.join("，");
    }

    function createHit(spec) {
        const hit = document.createElementNS(SVG_NS, "path");
        hit.setAttribute("d", spec.d);
        hit.setAttribute("class", HIT_CLASS);
        hit.setAttribute("fill", "none");
        hit.setAttribute("stroke", "rgba(0,0,0,0.001)");
        hit.setAttribute("stroke-width", String(HIT_WIDTH));
        hit.setAttribute("stroke-linecap", "butt");
        hit.setAttribute("pointer-events", "stroke");
        hit.setAttribute("role", "button");
        hit.setAttribute("tabindex", visible ? "0" : "-1");
        hit.setAttribute("focusable", "true");
        hit.setAttribute("aria-haspopup", "dialog");
        hit.setAttribute("aria-label", spec.ariaLabel);
        hit.dataset.lineId = spec.lineId || "";
        hit.dataset.from = spec.from || "";
        hit.dataset.to = spec.to || "";
        hit.dataset.side = "both";

        hit._cgoCpmSpec = Object.assign({}, spec, { hit });

        const activate = (event) => {
            if (!visible) return;
            const keyboard = !!(event && event.type === "keydown");
            if (event) {
                event.preventDefault();
                event.stopPropagation();
            }
            const anchor = keyboard ? hitScreenPoint(hit) : anchorFromEvent(event, hit);
            openSegmentPopup(hit._cgoCpmSpec, anchor, { keyboard });
        };

        hit.addEventListener("click", activate);
        hit.addEventListener("keydown", (event) => {
            const key = event.key;
            const isSpace = key === " " || key === "Spacebar" || event.code === "Space";
            if (key !== "Enter" && !isSpace) return;
            event.preventDefault();
            event.stopPropagation();
            if (!event.repeat) activate(event);
        });
        return hit;
    }

    function setHitTabIndexes(value) {
        const layer = document.getElementById(LAYER_ID);
        if (!layer) return;
        layer.querySelectorAll(`.${HIT_CLASS}`).forEach((hit) => {
            hit.setAttribute("tabindex", String(value));
        });
    }

    /* ── 构建专题层 ─────────────────────────────────────────────────── */

    function buildLayer() {
        const cfg = config || readConfig();
        const layer = ensureLayer();
        const progressApi = getProgressApi();
        if (!cfg || !layer || !progressApi) return false;

        syncLayerViewBox(layer);
        layer.replaceChildren();
        activeHit = null;
        popupAnchor = null;
        built = false;

        const lines = getLinesData();
        const stations = getStationsData();
        if (!lines.length || !Object.keys(stations).length) return false;

        const orderedLines = [];
        cfg.lineOrder.forEach((lineId) => {
            const line = lines.find((item) => item && item.id === lineId);
            if (!line) return;
            let lineData = null;
            try { lineData = progressApi.getLine(lineId); } catch (err) { lineData = null; }
            if (!lineData) return;
            orderedLines.push(line);
        });
        if (!orderedLines.length) return false;

        const colors = [];
        orderedLines.forEach((line) => {
            if (line.color && !colors.includes(line.color)) colors.push(line.color);
        });
        legendColors = colors;
        updateLegend(colors);

        const trackLayer = document.createElementNS(SVG_NS, "g");
        trackLayer.setAttribute("class", "cgo-cpm-tracks");
        trackLayer.setAttribute("aria-hidden", "true");
        const stationLayer = document.createElementNS(SVG_NS, "g");
        stationLayer.setAttribute("class", "cgo-cpm-stations");
        stationLayer.setAttribute("aria-hidden", "true");
        const hitLayer = document.createElementNS(SVG_NS, "g");
        hitLayer.setAttribute("class", "cgo-cpm-hits");
        layer.appendChild(trackLayer);
        layer.appendChild(stationLayer);
        layer.appendChild(hitLayer);

        const stationEntries = [];
        const junctionEntries = [];
        const hitSpecs = [];
        let elementCount = 0;
        let basePathCount = 0;

        orderedLines.forEach((line) => {
            const ids = Array.isArray(line.stationIds) ? line.stationIds : [];
            if (ids.length < 2) return;

            const path = findBasePath(line.id);
            if (!path) return;
            basePathCount += 1;

            const lengthCache = new Map();
            const lengthOf = (stationId) => {
                if (lengthCache.has(stationId)) return lengthCache.get(stationId);
                const station = stations[stationId];
                if (!station || !Number.isFinite(Number(station.x)) || !Number.isFinite(Number(station.y))) {
                    lengthCache.set(stationId, null);
                    return null;
                }
                const length = closestLengthOnPath(path, station);
                lengthCache.set(stationId, length);
                return length;
            };

            // 按 line.stationIds 的相邻站对查区间；segment.from/to 是权威方向。
            // 仅在「在建范围」内补虚线：至少一端是 type:"no" 的在建站，或已有区间数据；
            // 既有线内部区段（两端都不是 no）不画，避免 9/10 号线既有段被误标为数据暂缺。
            const isConstructionPair = (a, b) => {
                const sa = stations[a];
                const sb = stations[b];
                return Boolean((sa && sa.type === "no") || (sb && sb.type === "no"));
            };

            for (let i = 0; i < ids.length - 1; i += 1) {
                const pairFrom = ids[i];
                const pairTo = ids[i + 1];
                let segment = null;
                try { segment = progressApi.getSegment(line.id, pairFrom, pairTo); } catch (err) { segment = null; }
                if (!segment && !isConstructionPair(pairFrom, pairTo)) continue;

                const fromId = segment ? (segment.from || pairFrom) : pairFrom;
                const toId = segment ? (segment.to || pairTo) : pairTo;
                if (!fromId || !toId || fromId === toId) continue;

                const details = segment
                    ? getSegmentDetails(progressApi, line.id, pairFrom, pairTo, segment)
                    : [];
                const fromLength = lengthOf(fromId);
                const toLength = lengthOf(toId);
                if (fromLength === null || toLength === null) continue;
                const span = Math.abs(toLength - fromLength);
                if (!Number.isFinite(span) || span < 0.5) continue;

                // 整段无节点：两侧都画灰色实线，不生成热区（没有可展开的详情）。
                if (!details.length) {
                    elementCount += appendMissingTrack(trackLayer, path, fromLength, toLength, "left", line);
                    elementCount += appendMissingTrack(trackLayer, path, fromLength, toLength, "right", line);
                    junctionEntries.push({ stationId: fromId, line }, { stationId: toId, line });
                    continue;
                }

                // 已知节点逐条画；缺哪一侧，就给哪一侧补灰色实线（保留已知侧的真实状态）。
                let knownLeft = false;
                let knownRight = false;
                details.forEach((detail) => {
                    const side = String((detail && detail.side) || "").trim();
                    if (side === "左线") knownLeft = true;
                    if (side === "右线") knownRight = true;
                    elementCount += appendTrack(trackLayer, path, fromLength, toLength, detail, line, progressApi);
                });
                if (!knownLeft) elementCount += appendMissingTrack(trackLayer, path, fromLength, toLength, "left", line);
                if (!knownRight) elementCount += appendMissingTrack(trackLayer, path, fromLength, toLength, "right", line);

                // 热区：沿 from → to 中心线采样，首尾各留一小段，避免端点处相邻区间互抢点击。
                const direction = toLength >= fromLength ? 1 : -1;
                const inset = Math.min(5, span * 0.1);
                const hitStart = fromLength + inset * direction;
                const hitEnd = toLength - inset * direction;
                const hitD = sampledOffsetPath(path, hitStart, hitEnd, 0);
                if (hitD) {
                    const fromName = stationName(stations, fromId);
                    const toName = stationName(stations, toId);
                    const segmentName = stripBreakTags(segment.name || "");
                    hitSpecs.push({
                        d: hitD,
                        segment,
                        api: progressApi,
                        lineId: line.id,
                        lineName: line.name || line.id,
                        lineColor: line.color || "",
                        from: fromId,
                        to: toId,
                        ariaLabel: buildHitAriaLabel(line.name || line.id, fromName, toName, segmentName)
                    });
                }

                junctionEntries.push({ stationId: fromId, line }, { stationId: toId, line });
            }

            // 站体条目：按 line.stationIds 逐站读取（缺坐标 / 缺条目则跳过）。
            ids.forEach((stationId) => {
                const station = stations[stationId];
                if (!station) return;
                let progressInfo = null;
                try { progressInfo = progressApi.getStation(line.id, stationId); } catch (err) { progressInfo = null; }
                if (!progressInfo) return;
                stationEntries.push({ stationId, station, progressInfo, line });
            });
        });

        // 先画所有有站体条目的站（跨线共站按 lineOrder 先出现的线路着色，只画一次）。
        const drawn = new Map();
        stationEntries.forEach((entry) => {
            if (drawn.get(entry.stationId) === "body") return;
            const count = appendStation(
                stationLayer, entry.stationId, entry.station, entry.progressInfo, entry.line, progressApi
            );
            if (count) {
                elementCount += count;
                drawn.set(entry.stationId, "body");
            }
        });

        // 再给区间端点补「建成衔接站」：无站体条目且本身不是 planning/no 站。
        junctionEntries.forEach((entry) => {
            if (drawn.has(entry.stationId)) return;
            const station = stations[entry.stationId];
            if (!station) return;
            if (station.type === "no") return;
            const count = appendJunctionStation(stationLayer, entry.stationId, station, entry.line);
            if (count) {
                elementCount += count;
                drawn.set(entry.stationId, "junction");
            }
        });

        // 最后叠热区（透明，仅负责命中与焦点环）。
        hitSpecs.forEach((spec) => {
            const hit = createHit(spec);
            hitLayer.appendChild(hit);
            elementCount += 1;
        });

        built = elementCount > 0;
        if (built) layer.setAttribute("aria-hidden", visible ? "false" : "true");
        return built;
    }

    /* ── 重试（控件 / 配置 / 构建） ─────────────────────────────────── */

    function syncButton() {
        const btn = document.getElementById(BUTTON_ID);
        if (!btn) return;
        const title = (config && config.title) || "建设进度";
        btn.classList.toggle("on", visible);
        btn.setAttribute("aria-pressed", visible ? "true" : "false");
        btn.title = title;
        btn.setAttribute("aria-label", title);
    }

    function installControl() {
        if (document.getElementById(BUTTON_ID)) return true;
        const ctrl = document.getElementById("modern-zoom-control");
        if (!ctrl) return false;

        const btn = document.createElement("button");
        btn.id = BUTTON_ID;
        btn.type = "button";
        btn.title = (config && config.title) || "建设进度";
        btn.setAttribute("aria-label", btn.title);
        btn.setAttribute("aria-pressed", "false");
        btn.setAttribute("aria-controls", LAYER_ID);
        btn.innerHTML = '<cgo-icon name="layer" size="20"></cgo-icon>';
        btn.addEventListener("click", (event) => {
            event.preventDefault();
            event.stopPropagation();
            setVisible(!visible);
        });
        ctrl.appendChild(btn);
        syncButton();
        return true;
    }

    function startControlRetry() {
        if (controlRetryTimer) return;
        let tries = 0;
        controlRetryTimer = window.setInterval(() => {
            tries += 1;
            if (installControl() || tries >= CONTROL_RETRY_MAX) {
                window.clearInterval(controlRetryTimer);
                controlRetryTimer = null;
            }
        }, CONTROL_RETRY_MS);
    }

    function stopConfigRetry() {
        if (configRetryTimer) {
            window.clearInterval(configRetryTimer);
            configRetryTimer = null;
        }
    }

    function startConfigRetry() {
        if (configRetryTimer || readConfig()) return;
        let tries = 0;
        configRetryTimer = window.setInterval(() => {
            tries += 1;
            const cfg = readConfig();
            if (cfg) {
                stopConfigRetry();
                getProgressApi();
                syncButton();
                return;
            }
            if (tries >= CONFIG_RETRY_MAX) {
                stopConfigRetry();
                console.warn("[CGoConstructionProgressMap] 未找到 window.CGO_CONSTRUCTION_PROGRESS_CONFIG");
            }
        }, CONFIG_RETRY_MS);
    }

    function stopBuildRetry() {
        if (buildRetryTimer) {
            window.clearInterval(buildRetryTimer);
            buildRetryTimer = null;
        }
        buildRetryCount = 0;
    }

    function startBuildRetry() {
        if (buildRetryTimer || !visible || built) return;
        buildRetryCount = 0;
        buildRetryTimer = window.setInterval(() => {
            buildRetryCount += 1;
            if (!visible || built) {
                stopBuildRetry();
                return;
            }
            const ok = buildLayer();
            if (ok) {
                stopBuildRetry();
                const layer = document.getElementById(LAYER_ID);
                if (layer) {
                    layer.style.display = "block";
                    layer.setAttribute("aria-hidden", "false");
                }
                setHitTabIndexes(0);
            } else if (buildRetryCount >= BUILD_RETRY_MAX) {
                stopBuildRetry();
            }
        }, BUILD_RETRY_MS);
    }

    /* ── 显示 / 隐藏 / 重建 ─────────────────────────────────────────── */

    function focusButton() {
        const btn = document.getElementById(BUTTON_ID);
        if (!btn) return;
        try { btn.focus({ preventScroll: true }); } catch (err) { try { btn.focus(); } catch (err2) { /* 忽略 */ } }
    }

    /**
     * 专题模式的基础线上下文：
     *   - 本次展示的在建线路底图隐藏（由进度层按状态重绘）；
     *   - 其他线路保留为低透明度背景线（CSS 控制），避免专题图变成“只有三条线”。
     */
    function syncBaseLineContext(hide) {
        const cfg = config || readConfig() || {};
        const api = getProgressApi();
        const data = (api && api.data) || {};
        const ids = new Set([
            ...(Array.isArray(cfg.lineOrder) ? cfg.lineOrder : []),
            ...Object.keys(data)
        ].map(String).filter(Boolean));
        const lines = (typeof window !== "undefined" && Array.isArray(window.linesData)) ? window.linesData : [];
        const groups = document.querySelectorAll("#lines-layer .line-visual-group");
        groups.forEach((group) => {
            const id = group.getAttribute("data-visual-id") || "";
            if (!hide || !ids.has(id)) {
                group.classList.remove("cgo-cpm-base-hidden");
                return;
            }
            // 只有“整条线都还在建”时才隐藏原始底图线（如沈阳 6 号线）；
            // 9/10 号线这类已有运营段的线路保留低透明度底图线，在建延伸段由进度层叠绘。
            const line = lines.find((item) => item && String(item.id) === id);
            let total = 0;
            let built = 0;
            try {
                total = window.CGoLineRouting && typeof window.CGoLineRouting.allStationIds === "function"
                    ? (window.CGoLineRouting.allStationIds(line) || []).length
                    : (line && Array.isArray(line.stationIds) ? line.stationIds.length : 0);
            } catch (err) { total = 0; }
            built = Object.keys((data[id] && data[id].stations) || {}).length;
            const fullyUnopened = total > 0 && built >= total;
            group.classList.toggle("cgo-cpm-base-hidden", fullyUnopened);
        });
    }

    /**
     * 站名标签分层：
     *   - 未开通线路（含在建边界既有站）的标签标记 .cgo-cpm-label-active，z-index 30，保持原色；
     *   - 其他线路标签在专题模式下用 --cgo-dim-filter 淡化，z-index 22，位于进度层（25）之下；
     *   - 通过给 #labels-layer 去 stacking context，让 .label-group 的 z-index 直接参与 #map-content 排序，
     *     不移动/不克隆标签节点，核心选中与呼出线机制仍按原 DOM 工作。
     */
    function syncLabelContext(hide) {
        const labels = document.querySelectorAll("#labels-layer .label-group");
        if (!labels.length) return;
        if (!hide) {
            labels.forEach((label) => label.classList.remove("cgo-cpm-label-active"));
            return;
        }
        const cfg = config || readConfig() || {};
        const api = getProgressApi();
        const data = (api && api.data) || {};
        const lineOrder = Array.isArray(cfg.lineOrder) && cfg.lineOrder.length
            ? cfg.lineOrder
            : Object.keys(data);
        const stations = getStationsData();
        const lines = (typeof window !== "undefined" && Array.isArray(window.linesData)) ? window.linesData : [];
        const active = new Set();
        const isNewStation = (sid) => Boolean(stations[sid] && stations[sid].type === "no");
        const hasStationData = (lineId, sid) => Boolean(data[lineId] && data[lineId].stations && data[lineId].stations[sid]);

        lineOrder.forEach((lineId) => {
            const line = lines.find((item) => item && String(item.id) === String(lineId));
            const ids = line && Array.isArray(line.stationIds) ? line.stationIds : [];
            ids.forEach((sid, index) => {
                if (isNewStation(sid) || hasStationData(lineId, sid)) {
                    active.add(sid);
                    return;
                }
                // 在建段两端的既有边界站（如 0923 建筑大学、1021 张沙布）也保留高亮标签。
                const prev = ids[index - 1];
                const next = ids[index + 1];
                if ((prev && (isNewStation(prev) || hasStationData(lineId, prev)))
                    || (next && (isNewStation(next) || hasStationData(lineId, next)))) {
                    active.add(sid);
                }
            });
        });

        // 换乘站：未开通线路侧的站名有时 hideLabel（如 6 号线与既有线共站），
        // 地图上只保留既有线那一枚标签；它同属该换乘站，应随未开通线路一起保持高亮。
        // 但只能按「同站 ID / 同一物理坐标」匹配，不能只按站名——沈飞/浑南有同名不同站的标签
        // （如 9 号线在建杨官 0924 与有轨 T516 杨官），按名字会把背景站名错误保留原色。
        const activePositions = new Set();
        const posKey = (station) => {
            if (!station) return "";
            const x = Number(station.x);
            const y = Number(station.y);
            return Number.isFinite(x) && Number.isFinite(y) ? `${x},${y}` : "";
        };
        active.forEach((sid) => {
            const key = posKey(stations[sid]);
            if (key) activePositions.add(key);
        });

        labels.forEach((label) => {
            const sid = label.dataset ? label.dataset.sid : "";
            const station = sid ? stations[sid] : null;
            const key = posKey(station);
            const isActive = (Boolean(sid) && active.has(sid)) || (Boolean(key) && activePositions.has(key));
            label.classList.toggle("cgo-cpm-label-active", isActive);
        });
    }

    /** 可选：进入专题时把在建线路包围盒适配到视口（城市配置 fitOnShow: true）。 */
    function fitConstructionView() {
        if (typeof window.setMapView !== "function") return;
        const cfg = config || readConfig() || {};
        if (!cfg.fitOnShow) return;
        const data = (getProgressApi() && getProgressApi().data) || {};
        const stations = getStationsData();
        let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
        const addPoint = (sid) => {
            const st = stations[sid];
            if (!st) return;
            const x = Number(st.x), y = Number(st.y);
            if (!Number.isFinite(x) || !Number.isFinite(y)) return;
            minX = Math.min(minX, x); maxX = Math.max(maxX, x);
            minY = Math.min(minY, y); maxY = Math.max(maxY, y);
        };
        Object.keys(data).forEach((lineId) => {
            const line = data[lineId] || {};
            Object.keys(line.stations || {}).forEach(addPoint);
            Object.values(line.segments || {}).forEach((seg) => {
                if (!seg) return;
                addPoint(seg.from); addPoint(seg.to);
            });
        });
        if (!Number.isFinite(minX) || !Number.isFinite(minY) || maxX <= minX || maxY <= minY) return;
        const vw = window.innerWidth || 1440;
        const vh = window.innerHeight || 900;
        const pad = 0.16;
        const raw = Math.min((vw * (1 - pad * 2)) / (maxX - minX), (vh * (1 - pad * 2)) / (maxY - minY));
        const scale = Math.min(1.4, Math.max(0.35, raw));
        const cx = (minX + maxX) / 2;
        const cy = (minY + maxY) / 2;
        try {
            window.setMapView({ scale, x: vw / 2 - cx * scale, y: vh / 2 - cy * scale });
        } catch (err) { /* 视口 API 不可用时保持当前视图 */ }
    }

    function setVisible(force) {
        const next = typeof force === "boolean" ? force : !visible;
        if (next === visible) {
            syncButton();
            return visible;
        }

        if (next) {
            const cfg = config || readConfig();
            let progressApi = getProgressApi();
            if (!cfg) {
                startConfigRetry();
                syncButton();
                return false;
            }
            if (!progressApi) {
                // API 尚未就绪：等配置重试链再解析一次。
                startConfigRetry();
                syncButton();
                return false;
            }

            visible = true;
            const layer = ensureLayer();
            ensureLegend();
            document.body.classList.add(BODY_ON_CLASS);
            syncBaseLineContext(true);
            syncLabelContext(true);
            if (layer) {
                syncLayerViewBox(layer);
                layer.style.display = "block";
                layer.setAttribute("aria-hidden", "false");
            }
            // 移动端：若车站详情抽屉还开着，进入进度专题前先收起，避免盖住地图/图例。
            if (window.innerWidth <= WM_MOBILE_MAX) {
                try { window.CGoWMAdapter?.close?.("station"); } catch (err) { /* 忽略 */ }
                const infoPanel = document.getElementById("info-panel");
                if (infoPanel) infoPanel.style.display = "none";
            }
            openLegendWindow();
            fitConstructionView();

            if (!built) {
                const ok = buildLayer();
                if (!ok) startBuildRetry();
            } else {
                updateLegend(legendColors);
            }
            setHitTabIndexes(0);
            syncButton();
            return true;
        }

        // 隐藏：先收弹窗，再恢复基础线路 / 站点（呼出线与站名从未改动，无需恢复）。
        const layer = document.getElementById(LAYER_ID);
        const popup = document.getElementById(POPUP_ID);
        const activeEl = document.activeElement;
        const focusWasInOverlay = !!(activeEl && (
            (layer && layer.contains(activeEl)) || (popup && popup.contains(activeEl))
        ));

        visible = false;
        stopBuildRetry();
        closeSegmentPopup({ restoreFocus: false });
        document.body.classList.remove(BODY_ON_CLASS);
        syncBaseLineContext(false);
        syncLabelContext(false);
        if (layer) {
            layer.style.display = "none";
            layer.setAttribute("aria-hidden", "true");
        }
        closeLegendWindow();
        setHitTabIndexes(-1);
        syncButton();
        if (focusWasInOverlay) focusButton();
        return false;
    }

    function rebuild() {
        const layer = ensureLayer();
        closeSegmentPopup({ restoreFocus: false });
        stopBuildRetry();
        built = false;
        if (layer) {
            syncLayerViewBox(layer);
            layer.replaceChildren();
        }
        const ok = buildLayer();
        if (layer) {
            layer.style.display = visible ? "block" : "none";
            layer.setAttribute("aria-hidden", visible ? "false" : "true");
        }
        const legend = ensureLegend();
        if (legend) legend.hidden = !visible;
        syncButton();
        if (visible) {
            setHitTabIndexes(0);
            if (!ok) startBuildRetry();
        }
        return ok;
    }

    function toggle() {
        return setVisible(!visible);
    }

    /* ── 地图小工具入口 ─────────────────────────────────────────────── */

    /**
     * 入口放到「地图小工具」窗口（与「线网发展史」同一入口机制）：
     * 点「建设进度 → 开启」时直接切换专题并收起小工具窗口，避免入口叠在缩放控件上。
     */
    function registerMapTool() {
        if (toolRegistered) return;
        const tools = window.CGoMapTools;
        if (!tools || typeof tools.registerTool !== "function") {
            if (toolRetryCount < TOOL_RETRY_MAX) {
                toolRetryCount += 1;
                toolRetryTimer = window.setTimeout(registerMapTool, TOOL_RETRY_MS);
            } else {
                console.warn("[CGoConstructionProgressMap] 未找到 CGoMapTools.registerTool，建设进度入口未注册");
            }
            return;
        }
        if (toolRetryTimer) {
            window.clearTimeout(toolRetryTimer);
            toolRetryTimer = null;
        }
        toolRegistered = true;
        tools.registerTool({
            id: TOOL_ID,
            icon: "layer",
            name: "建设进度",
            desc: "查看在建线路的施工轨道、站点与区间进度",
            when: () => Boolean(readConfig() && getProgressApi()),
            mount: () => {
                const map = window.CGoConstructionProgressMap;
                // 再点一次即退出；入口本身不渲染正文，开启后回到地图。
                if (map?.visible) map.hide(); else map?.show();
                try { window.CGoMapTools?.close?.(); } catch (err) { /* 忽略 */ }
            },
            unmount: () => {}
        });
    }

    /* ── 初始化 ─────────────────────────────────────────────────────── */

    function init() {
        injectStyle();
        installPopupDismissHandlers();
        registerMapTool();

        if (!readConfig()) {
            startConfigRetry();
            if (document.readyState === "loading") {
                document.addEventListener("DOMContentLoaded", () => {
                    if (readConfig()) {
                        stopConfigRetry();
                        getProgressApi();
                        syncButton();
                    }
                }, { once: true });
            }
        } else {
            getProgressApi();
            syncButton();
        }
    }

    window.CGoConstructionProgressMap = {
        show: () => setVisible(true),
        hide: () => setVisible(false),
        toggle: () => toggle(),
        rebuild: () => rebuild(),
        get visible() { return visible; }
    };

    init();
})();
