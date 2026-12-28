/**
 * CGo OpenMap - 北京规划（SM74 试验版）城市模块
 *
 * 换乘站：每线一个标准 dot 节点（按线路色），节点位置与连接关系存于
 * station.transferNodes / station.transferEdges；单线普通站沿用地铁引擎
 * 默认 dot / tsf 图元。节点与连接线均可在 OpenMap Editor 的“换乘节点拓扑”
 * 面板中自由编辑：节点可在画布上拖拽，连线可在拓扑图里增删。
 */
(function () {
    (function loadCityStylesheet() {
        if (typeof document === "undefined") return;
        const href = "./city/beijing_plan/style.css";
        if (document.querySelector('link[href^="' + href + '"]')) return;
        const link = document.createElement("link");
        link.rel = "stylesheet";
        const v = typeof window !== "undefined" ? window.CGO_ASSET_VERSION : "";
        link.href = v ? `${href}?v=${v}` : href;
        document.head.appendChild(link);
    })();

    // 仅在线路图页面给 map-content 加城市标记；编辑器沙箱里 getElementById 返回空，自然跳过。
    (function markMapRoot() {
        if (typeof document === "undefined") return;
        const el = document.getElementById("map-content");
        if (el) { el.classList.add("bp-transfer-editable"); return; }
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", markMapRoot, { once: true });
        }
    })();

    const SUBS = ["S_A","S_C","S_D","S_E","S_F","S_G","S_H","S_JL","S_JW","S_L","S_LF","S_M","S_N","S_NW","S_P","S_R","S_S","S_T","S_Y"];
    const METRO_ORDER = ["M1","M2","M3","M4","M5","M6","M7","M8","M9","M10","M11","M12","M13","M14","M15","M16","M17","M18","M19","M20","M21","M22","M23","M24","M25","M26","M27","M28","M29","M30","M31","M32","M33","M34","M35","M36","M37","M38","M39","R1","YZ_T1","X"];
    const RAIL_LINES = new Set(SUBS);
    const RAIL_GREY = "#78848B";

    // 标准 dot 节点：与 core/station-icons.js 的 dot 图元一致（白底外圈 + 线路色圆环 + 白心）。
    const NODE_RADIUS = 5;
    const NODE_PAD = 1.2;
    const CONNECTOR_WIDTH = 2.2;
    const CONNECTOR_CASING = 4.2;
    const DARK = "var(--station-stroke, #021E32)";
    const NO_PENDING_PATH_D = "M7.5,5c0-.1-.02-.19-.03-.29l1.7-.13c-.05-.46-.15-.9-.33-1.3l-1.54.73c-.08-.18-.18-.34-.3-.5l1.41-.96c-.26-.37-.59-.69-.95-.95l-.97,1.41c-.15-.12-.32-.22-.5-.3l.74-1.54c-.4-.18-.84-.29-1.3-.34l-.14,1.7c-.1-.01-.19-.03-.29-.03s-.19.02-.29.03l-.13-1.7c-.46.05-.9.15-1.3.33l.73,1.54c-.18.08-.34.18-.5.3l-.96-1.41c-.37.26-.69.59-.95.95l1.41.97c-.12.15-.22.32-.3.5l-1.54-.74c-.18.4-.29.84-.34,1.3l1.7.14c-.01.1-.03.19-.03.29s.02.19.03.29l-1.7.13c.05.46.15.9.33,1.3l1.54-.73c.08.18.18.34.3.5l-1.41.96c.26.37.59.69.95.95l.97-1.41c.15.12.32.22.5.3l-.74,1.54c.4.18.84.29,1.3.34l.14-1.7c.1.01.19.03.29.03s.19-.02.29-.03l.13,1.7c.46-.05.9-.15,1.3-.33l-.73-1.54c.18-.08.34-.18.5-.3l.96,1.41c.37-.26.69-.58.95-.95l-1.41-.97c.12-.15.22-.32.3-.5l1.54.74c.18-.4.29-.84.34-1.3l-1.7-.14c.01-.1.03-.19.03-.29Z";

    function esc(s) {
        return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    }
    function n(v) { return Number(v).toFixed(2).replace(/\.?0+$/, ""); }

    function lineInfo(lineId) {
        const list = (typeof linesData !== "undefined" && Array.isArray(linesData)) ? linesData : [];
        return list.find((l) => l && l.id === lineId) || null;
    }
    function lineColor(lineId) {
        if (RAIL_LINES.has(lineId)) return RAIL_GREY;
        const l = lineInfo(lineId);
        return (l && l.color) || RAIL_GREY;
    }
    function lineTitle(lineId) {
        const l = lineInfo(lineId);
        return (l && (l.name || l.id)) || lineId || "";
    }

    function transferGraphIcon(station) {
        const nodes = Array.isArray(station.transferNodes) ? station.transferNodes : [];
        if (!nodes.length) return null;
        const edges = Array.isArray(station.transferEdges) ? station.transferEdges : [];
        let ex = 1, ey = 1;
        nodes.forEach((p) => {
            const dx = Number(p.dx) || 0, dy = Number(p.dy) || 0;
            ex = Math.max(ex, Math.abs(dx) + NODE_RADIUS + NODE_PAD);
            ey = Math.max(ey, Math.abs(dy) + NODE_RADIUS + NODE_PAD);
        });
        const w = ex * 2, h = ey * 2;

        const edgeParts = [];
        edges.forEach((e) => {
            if (!Array.isArray(e) || e.length < 2) return;
            const a = nodes[e[0]], b = nodes[e[1]];
            if (!a || !b) return;
            const x1 = Number(a.dx) || 0, y1 = Number(a.dy) || 0;
            const x2 = Number(b.dx) || 0, y2 = Number(b.dy) || 0;
            edgeParts.push(`<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="var(--map-bg)" stroke-width="${CONNECTOR_CASING}" stroke-linecap="round"/>`);
            edgeParts.push(`<line class="bp-transfer-edge" x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${DARK}" stroke-width="${CONNECTOR_WIDTH}" stroke-linecap="round"/>`);
        });

        const nodeParts = nodes.map((p, i) => {
            const dx = Number(p.dx) || 0, dy = Number(p.dy) || 0;
            const title = esc(lineTitle(p.lineId));
            const isPending = p.pending === true || station.type === "no";
            const nodeShape = isPending
                ? `<circle cx="0" cy="0" r="${NODE_RADIUS}" fill="var(--map-bg)"/>`
                    + `<path class="bp-node-pending-ring" transform="translate(-5 -5)" d="${NO_PENDING_PATH_D}" style="fill: var(--not-open-color, #bdcbd2);"/>`
                    + `<circle cx="0" cy="0" r="3.5" fill="var(--map-bg)"/>`
                : `<circle cx="0" cy="0" r="${NODE_RADIUS}" fill="var(--map-bg)"/>`
                    + `<circle cx="0" cy="0" r="4.21" fill="${esc(lineColor(p.lineId))}"/>`
                    + `<circle cx="0" cy="0" r="3.5" fill="var(--map-bg)"/>`;
            return `<g class="bp-transfer-node${isPending ? " bp-node-pending" : ""}" data-transfer-node-index="${i}" data-line-id="${esc(p.lineId)}" transform="translate(${n(dx)} ${n(dy)})">`
                + `<title>${title}</title>`
                + nodeShape
                + `<circle class="bp-transfer-node-hit" cx="0" cy="0" r="7.2" fill="transparent"/>`
                + `</g>`;
        }).join("");

        const html = `<svg class="bp-transfer-svg" viewBox="${n(-ex)} ${n(-ey)} ${n(w)} ${n(h)}" aria-hidden="true">${edgeParts.join("")}${nodeParts}</svg>`;
        return { className: "bp-transfer-nodes", html, width: w, height: h, zIndex: 22 };
    }

    // 公开地图专属：将 M19 的 line-visual-group 整体提升到 #not-open-layer（33号线空心白芯）之上。
    // 保留完整 group 内部结构，线路高亮 / 克隆到 #highlight-layer 的逻辑不受影响；编辑器沙箱无 #map-content 时自动跳过。
    (function placeM19AboveNotOpenLayer() {
        if (typeof document === "undefined") return;
        const SVG_NS = "http://www.w3.org/2000/svg";
        function syncLayer() {
            const mapRoot = document.getElementById("map-content");
            const linesLayer = document.getElementById("lines-layer");
            const notOpenLayer = document.getElementById("not-open-layer");
            if (!mapRoot || !linesLayer || !notOpenLayer || linesLayer.parentElement !== mapRoot) return;
            let topLayer = document.getElementById("bp-top-lines-layer");
            if (!topLayer) {
                topLayer = document.createElementNS(SVG_NS, "svg");
                topLayer.setAttribute("id", "bp-top-lines-layer");
                topLayer.setAttribute("aria-hidden", "true");
                notOpenLayer.insertAdjacentElement("afterend", topLayer);
            }
            const fresh = linesLayer.querySelector('.line-visual-group[data-visual-id="M19"]');
            if (fresh) {
                topLayer.querySelectorAll('.line-visual-group[data-visual-id="M19"]').forEach((g) => g.remove());
                topLayer.appendChild(fresh);
            }
        }
        function start() {
            syncLayer();
            if (typeof MutationObserver !== "function") return;
            const mapRoot = document.getElementById("map-content");
            if (!mapRoot) return;
            const mo = new MutationObserver(() => syncLayer());
            mo.observe(mapRoot, { childList: true, subtree: true });
        }
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start, { once: true });
        else start();
    })();

    const BeijingPlanCity = {
        id: "beijing_plan",
        name: "北京规划",
        SUBURBAN_LINES: SUBS,
        TRAM_LINES: ["M29", "YZ_T1"],
        LINE_SORT_ORDER: [...METRO_ORDER, ...SUBS],
        MERGE_STATIONS: [],
        CROSS_PLATFORM_STATIONS: [],
        LINE_SYNC_GROUPS: [],
        FREE_LABEL_DRAG: true,
        MAP_12306: {
            "北京南站": "VNP", "北京西站": "BXP", "北京站": "BJP", "北京北站": "VAP",
            "清河站": "QIP", "北京朝阳站": "IFP", "北京丰台站": "FTP",
            "北京城市副中心站": "FOP", "大兴机场站": "DAP", "雄安站": "XAP"
        },
        renderStationIcon(station) {
            if (!station) return null;
            if (Array.isArray(station.transferNodes) && station.transferNodes.length) return transferGraphIcon(station);
            return null;
        }
    };

    window.BEIJING_PLAN_CITY = BeijingPlanCity;
    window.BeijingPlanCity = BeijingPlanCity;
    window.CURRENT_CITY = BeijingPlanCity;
    window.CityDataManager?.registerCity?.({
        id: BeijingPlanCity.id,
        name: BeijingPlanCity.name,
        folder: "./city/beijing_plan",
        mainLogic: "./city/beijing_plan/beijing_plan.js",
        isDefault: false,
        ...BeijingPlanCity
    });
})();
