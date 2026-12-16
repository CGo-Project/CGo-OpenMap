/**
 * CGo OpenMap - 太原 城市模块 (city/taiyuan/taiyuan.js)
 *
 * 线网：1 号线、2 号线，大南门站换乘。
 */
(function () {
    "use strict";

    const City = {
        id: "taiyuan",
        name: "太原",
        searchCity: "太原",
        center: { x: 750, y: 725 },
        defaultScale: 0.9,
        minScale: 0.4,
        mapSize: { width: 1400, height: 1400 },
        maintainers: [{ name: "Zihuanana", role: "城市主理人", github: "https://github.com/Zihuanana" }],
        LINE_META: {},
        LINE_SORT_ORDER: ["TY-1", "TY-2"],
        LINE_SYNC_GROUPS: [],
        SUBURBAN_LINES: [],
        MERGE_STATIONS: [],
        CROSS_PLATFORM_STATIONS: [],
        TRAM_LINES: [],
        dataFiles: {},

        isTramLine() { return false; },
        isTramStation() { return false; },
        formatOwnerName(raw) { return raw || "太原轨道交通"; },
        formatCompanyString(list) { return [...new Set(list)].join("，"); },
        getNavigationUrl(stationName) {
            return `https://uri.amap.com/search?keyword=${encodeURIComponent(stationName + "(地铁站)")}&city=${encodeURIComponent("太原")}`;
        }
    };

    window.TAIYUAN_CITY = City;
    window.CURRENT_CITY = City;

    // 本图纵向较长，首次打开按当前窗口内容自适应缩放，避免默认视口裁掉 2 号线南北两端。
    // 缺少足够空间时退回可读比例，宁可让线网可拖动，也不把 46 座站名缩到无法阅读。
    // 站点深链（?=…）不接管。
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
            const scale = fitScale >= 0.8 ? fitScale : 0.9;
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
        folder: "./city/taiyuan",
        mainLogic: "./city/taiyuan/taiyuan.js",
        themeColor: "#E6A428",
        themeColorDark: "#F2B544",
        svglogo: null,
        defaultScale: City.defaultScale,
        minScale: City.minScale,
        mapSize: City.mapSize,
        center: City.center,
        searchCity: City.searchCity,
        title: "CGo OpenMap - 太原轨道交通线路图",
        keywords: "CGo OpenMap, 太原, 太原地铁, 轨道交通, 地铁, 1号线, 2号线, 线路图",
        description: "太原地铁 1、2 号线，共 46 座车站，大南门站换乘。",
        officialMapUrl: "https://www.tymetro.ltd/",
        maintainers: City.maintainers,
        stationCount: 46,
        status: "active",
        registerDate: "2026-12-15",
        isDefault: false,
        ...City
    });
})();
