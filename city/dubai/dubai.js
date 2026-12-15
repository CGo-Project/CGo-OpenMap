/**
 * CGo OpenMap - 迪拜 城市模块 (city/dubai/dubai.js)
 *
 * 线网：红线（两条交路）与绿线，共 53 座车站；站名采用阿拉伯语主名、中文/英文副名。
 * 数据来源：用户提供的《迪拜.ai》站圆与线路几何、logo_Dubai.svg；站名取自 Wikipedia
 * Dubai Metro Red/Green Line 站表，中文名为本图自行翻译。
 */
(function () {
    "use strict";

    /** 载入迪拜城市样式表（阿拉伯语站名 RTL）。 */
    (function loadCityStylesheet() {
        const href = "./city/dubai/style.css";
        if (document.querySelector(`link[href^="${href}"]`)) return;
        const link = document.createElement("link");
        link.rel = "stylesheet";
        const v = window.CGO_ASSET_VERSION;
        link.href = v ? `${href}?v=${v}` : href;
        document.head.appendChild(link);
    })();

    const City = {
        id: "dubai",
        name: "迪拜",
        searchCity: "迪拜",
        timezone: "Asia/Dubai",
        themeColor: "#2D2F7A",
        themeColorDark: "#FFFFFF",
        center: { x: 750, y: 740 },
        defaultScale: 0.85,
        minScale: 0.35,
        mapSize: { width: 1500, height: 1400 },
        maintainers: [{ name: "Zihuanana", role: "城市主理人", github: "https://github.com/Zihuanana" }],
        LINE_META: {},
        LINE_SORT_ORDER: ["DX-RED", "DX-GRN"],
        LINE_SYNC_GROUPS: [],
        SUBURBAN_LINES: [],
        MERGE_STATIONS: [],
        CROSS_PLATFORM_STATIONS: [],
        TRAM_LINES: [],
        dataFiles: {},

        isTramLine() { return false; },
        isTramStation() { return false; },
        formatOwnerName(raw) { return raw || "迪拜道路与运输管理局（RTA）"; },
        formatCompanyString(list) { return [...new Set(list)].join("，"); },
        getNavigationUrl(stationName) {
            return `https://uri.amap.com/search?keyword=${encodeURIComponent(stationName + "(地铁站)")}&city=${encodeURIComponent("迪拜")}`;
        }
    };

    window.DUBAI_CITY = City;
    window.CURRENT_CITY = City;

    // 本图线网在画布中横纵展开，首次打开按内容包围盒（站点 + 三语站名）自适应缩放。
    // 站名较密时允许缩小到约 0.72，避免为了完整展示而把阿拉伯语主站名压到不可读。
    (function fitInitialView() {
        let attempts = 0;
        function apply() {
            if (location.search.startsWith("?=")) return;
            const stationLayer = document.getElementById("stations-layer");
            const missing = !stationLayer || !stationLayer.querySelector(".station") ||
                typeof window.getMapView !== "function" ||
                typeof window.setMapView !== "function" ||
                typeof window.centerMap !== "function";
            if (missing) {
                if (++attempts < 100) setTimeout(apply, 100);
                return;
            }
            const view = window.getMapView();
            const rects = [...document.querySelectorAll("#map-content .label-group, #map-content .station")]
                .map(el => el.getBoundingClientRect())
                .filter(r => r.width > 0 || r.height > 0);
            if (!rects.length) return;
            const left = Math.min(...rects.map(r => r.left));
            const right = Math.max(...rects.map(r => r.right));
            const top = Math.min(...rects.map(r => r.top));
            const bottom = Math.max(...rects.map(r => r.bottom));
            const contentW = (right - left) / view.scale;
            const contentH = (bottom - top) / view.scale;
            const availableW = Math.max(200, window.innerWidth - (window.innerWidth < 700 ? 32 : 120));
            const availableH = Math.max(200, window.innerHeight - (window.innerWidth < 700 ? 120 : 140));
            const fitScale = Math.min(1.0, availableW / contentW, availableH / contentH);
            const scale = Math.max(0.72, fitScale);
            window.setMapView({ scale });
            window.centerMap();
        }
        function schedule() { requestAnimationFrame(apply); }
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", schedule, { once: true });
        } else {
            schedule();
        }
    })();

    window.CityDataManager?.registerCity?.({
        id: City.id,
        name: City.name,
        folder: "./city/dubai",
        mainLogic: "./city/dubai/dubai.js",
        themeColor: City.themeColor,
        themeColorDark: City.themeColorDark,
        svglogo: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 219.004 254.257" role="img" aria-label="迪拜地铁标志" fill="currentColor"><g><path d="M0,0.029L219.003,0l0.001,254.257L0.012,254.24L0,0.029z M148.008,240.433l63.924,0.004l0.018-25.615l-63.569-0.083 l50.854-38.208l-0.27-104.639c-0.085-32.884-27.794-60.439-60.633-61.218c-19.622-0.466-38.12-0.582-57.546,0.036 c-34.348,1.093-60.548,30.213-60.529,64.091l0.058,101.789l50.513,37.966l-63.546,0.093l0.022,25.67l64.012,0.001l0.076-25.443 l76.596,0.018L148.008,240.433z"/><g><path d="M160.863,99.186c-0.015,29.111-23.646,52.434-52.525,51.649c-26.63-0.724-48.691-22.327-49.448-49.128l-0.169-52.958 l102.169,0.001L160.863,99.186z"/><ellipse cx="58.642" cy="163.743" rx="12.717" ry="12.723"/><ellipse cx="160.846" cy="163.736" rx="12.709" ry="12.715"/></g></g></svg>',
        defaultScale: City.defaultScale,
        minScale: City.minScale,
        mapSize: City.mapSize,
        center: City.center,
        searchCity: City.searchCity,
        timezone: City.timezone,
        title: "CGo OpenMap - 迪拜轨道交通线路图",
        keywords: "CGo OpenMap, 迪拜, Dubai, 迪拜地铁, Dubai Metro, 红线, 绿线, Expo 2020, 阿拉伯语, 三语站名",
        description: "迪拜地铁红线（Centrepoint—Life Pharmacy、Centrepoint—Expo 2020 两条交路）与绿线（E&—Creek），共 53 座车站；站名采用阿拉伯语主名、中文/英文副名。",
        officialMapUrl: "https://www.rta.ae/wps/portal/rta/ae/public-transport/dubai-metro",
        maintainers: City.maintainers,
        stationCount: 53,
        status: "active",
        registerDate: "2026-12-15",
        isDefault: false,
        ...City
    });
})();
