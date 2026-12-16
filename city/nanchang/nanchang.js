/** CGo OpenMap - 南昌 城市模块 (city/nanchang/nanchang.js) */
(function () {
    "use strict";

    const NanchangCity = {
        id: "nanchang",
        name: "南昌",
        searchCity: "南昌",
        center: { x: 1210, y: 900 },
        defaultScale: 0.56,
        minScale: 0.35,
        maxScale: 3.0,
        mapSize: { width: 2420, height: 1800 },
        maintainers: [{
            name: "待认领", role: "城市主理人招募中", isRecruiting: true,
            github: "https://github.com/CGo-Project/CGo-OpenMap/blob/main/CONTRIBUTING.md"
        }],
        officialMapUrl: "https://www.ncmtr.com/",
        LINE_META: {},
        LINE_SORT_ORDER: ["NC-1", "NC-2", "NC-3", "NC-4"],
        LINE_SYNC_GROUPS: [],
        SUBURBAN_LINES: [],
        MERGE_STATIONS: [],
        CROSS_PLATFORM_STATIONS: [],
        dataFiles: { stanameCsvUrl: "./city/nanchang/staname.csv" },

        stationBoard: {
            scripts: ["modules/nanchang_cultural.js"],
            modules: {
                "nanchang-cultural-guide": { enabled: true, targetTab: "station-info", order: 15 }
            }
        },

        MAP_12306: {
            "南昌西站": "南昌西",
            "南昌火车站": "南昌",
            "南昌东站": "南昌东"
        },

        formatOwnerName(raw) { return raw || "南昌轨道交通"; },
        formatCompanyString(list) { return [...new Set(list)].join("，"); },

        getNavigationUrl(stationName, isRailway = false, context = {}) {
            const raw = String(stationName || "");
            const isAirport = Boolean(context.station?.amenities?.includes("airport"));
            const keyword = isRailway || isAirport ? raw : raw.replace(/站$/, "") + "地铁站";
            return `https://uri.amap.com/search?keyword=${encodeURIComponent(keyword)}&city=${encodeURIComponent(this.searchCity)}`;
        },

        getRailway12306Url(stationName) {
            const name = this.MAP_12306[stationName] || String(stationName || "").replace(/站$/, "");
            return `https://kyfw.12306.cn/otn/leftTicket/init?linktypeid=dc&fs=${encodeURIComponent(name)}`;
        }
    };

    window.CURRENT_CITY = NanchangCity;
    window["NANCHANG_CITY"] = NanchangCity;

    // 城市专属车站信息板模块须在核心引擎执行前同步引入
    (function loadCityModules() {
        const v = window.CGO_ASSET_VERSION;
        const q = v ? "?v=" + v : "";
        document.write("<scr" + "ipt src=\"./city/nanchang/modules/nanchang_cultural.js" + q + "\"><" + "/scr" + "ipt>");
    })();

    // 首次打开按内容包围盒自适应缩放，避免大线网一进来只看到局部。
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
            const isMobile = window.innerWidth < 700;
            const topSafe = isMobile ? 64 : 74;
            const bottomSafe = isMobile ? 96 : 20;
            const availableW = Math.max(200, window.innerWidth - (isMobile ? 24 : 40));
            const availableH = Math.max(200, window.innerHeight - topSafe - bottomSafe);
            const fitScale = Math.min(1.0, availableW / contentW, availableH / contentH);
            const scale = Math.max(isMobile ? 0.36 : 0.48, fitScale);
            const contentCenterX = ((left + right) / 2 - view.x) / view.scale;
            const contentCenterY = ((top + bottom) / 2 - view.y) / view.scale;
            window.setMapView({
                scale,
                x: window.innerWidth / 2 - contentCenterX * scale,
                y: topSafe + (window.innerHeight - topSafe - bottomSafe) / 2 - contentCenterY * scale
            });
        }
        function schedule() { requestAnimationFrame(apply); }
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", schedule, { once: true });
        } else {
            schedule();
        }
    })();

    window.CityDataManager?.registerCity?.({
        id: NanchangCity.id,
        name: NanchangCity.name,
        folder: "./city/nanchang",
        mainLogic: "./city/nanchang/nanchang.js",
        center: NanchangCity.center,
        defaultScale: NanchangCity.defaultScale,
        mapSize: NanchangCity.mapSize,
        searchCity: NanchangCity.searchCity,
        title: "CGo OpenMap - 南昌轨道交通线路图",
        keywords: "CGo OpenMap, 南昌, 南昌地铁, 轨道交通, 1号线, 2号线, 3号线, 4号线, 线路图",
        description: "南昌轨道交通 1、2、3、4 号线，共 113 座车站，9 座换乘站；含 2025 年开通的 1 号线北延、东延及 2 号线东延。",
        officialMapUrl: "https://www.ncmtr.com/",
        isDefault: false,
        ...NanchangCity
    });
})();
