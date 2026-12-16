/**
 * CGo OpenMap - 贵阳城市模块 (city/guiyang/guiyang.js)
 *
 * 线网：1、2、3号线，S1线及贵阳环线。
 */
(function () {
    "use strict";

    const City = {
        id: "guiyang",
        name: "贵阳",
        searchCity: "贵阳",
        center: { x: 872, y: 943 },
        defaultScale: 0.6,
        minScale: 0.3,
        mapSize: { width: 1900, height: 1900 },
        maintainers: [{ name: "Zihuanana", role: "城市主理人", github: "https://github.com/Zihuanana" }],
        LINE_META: {},
        LINE_SORT_ORDER: ["GY-1", "GY-2", "GY-3", "GY-S1", "GYL"],
        LINE_SYNC_GROUPS: [],
        SUBURBAN_LINES: ["GYL"],
        MERGE_STATIONS: [],
        CROSS_PLATFORM_STATIONS: [],
        TRAM_LINES: [],
        dataFiles: {},

        isTramLine() { return false; },
        isTramStation() { return false; },
        formatOwnerName(raw) { return raw || "贵阳轨道交通"; },
        formatCompanyString(list) { return [...new Set(list)].join("，"); },
        getNavigationUrl(stationName) {
            return `https://uri.amap.com/search?keyword=${encodeURIComponent(stationName + "(地铁站)")}&city=${encodeURIComponent("贵阳")}`;
        }
    };

    window.GUIYANG_CITY = City;
    window.CURRENT_CITY = City;

    // 首次打开按内容包围盒（站点 + 站名）自适应缩放；保留最低可读比例。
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
            const scale = Math.max(0.52, fitScale);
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
        folder: "./city/guiyang",
        mainLogic: "./city/guiyang/guiyang.js",
        themeColor: "#61B32E",
        themeColorDark: "#A8D93C",
        svglogo: null,
        defaultScale: City.defaultScale,
        minScale: City.minScale,
        mapSize: City.mapSize,
        center: City.center,
        searchCity: City.searchCity,
        title: "CGo OpenMap - 贵阳轨道交通线路图",
        keywords: "CGo OpenMap, 贵阳, 贵阳地铁, 轨道交通, 3号线, S1线, 贵阳环线, 线路图",
        description: "贵阳轨道交通1、2、3号线、S1线与贵阳环线，共112座车站。",
        officialMapUrl: "https://www.gyurt.com/",
        maintainers: City.maintainers,
        stationCount: 112,
        status: "active",
        registerDate: "2026-12-15",
        isDefault: false,
        ...City
    });
})();
