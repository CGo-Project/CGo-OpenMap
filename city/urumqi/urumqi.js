/**
 * CGo OpenMap - 乌鲁木齐 城市模块 (city/urumqi/urumqi.js)
 *
 * 线网：1号线、2号线一期北段、机场捷运。
 * 3、4号线缓建；机场捷运国际机场东站暂未开通。
 */
(function () {
    "use strict";

    const City = {
        id: "urumqi",
        name: "乌鲁木齐",
        searchCity: "乌鲁木齐",
        center: { x: 773, y: 1052 },
        defaultScale: 0.9,
        minScale: 0.3,
        mapSize: { width: 1300, height: 1700 },
        maintainers: [{ name: "Zihuanana", role: "城市主理人", github: "https://github.com/Zihuanana" }],
        LINE_META: {},
        LINE_SORT_ORDER: ["URM1", "URM2", "URM-APM"],
        LINE_SYNC_GROUPS: [],
        SUBURBAN_LINES: [],
        MERGE_STATIONS: [],
        CROSS_PLATFORM_STATIONS: [],
        TRAM_LINES: [],
        dataFiles: {},

        isTramLine() { return false; },
        isTramStation() { return false; },
        formatOwnerName(raw) { return raw || "乌鲁木齐城市轨道集团有限公司"; },
        formatCompanyString(list) { return [...new Set(list)].join("，"); },
        getNavigationUrl(stationName) {
            return `https://uri.amap.com/search?keyword=${encodeURIComponent(stationName)}&city=${encodeURIComponent("乌鲁木齐")}`;
        }
    };

    window.URUMQI_CITY = City;
    window.CURRENT_CITY = City;

    // 三行站名让本图纵向较长：首次打开时按当前窗口内容自适应缩放，
    // 避免默认 1.1 倍视口把底部的三屯碑一段裁掉。站点深链（?=…）不接管。
    (function fitInitialView() {
        let attempts = 0;
        function apply() {
            if (location.search.startsWith('?=')) return;
            const stationLayer = document.getElementById('stations-layer');
            const missing = !stationLayer || !stationLayer.querySelector('.station') ||
                typeof window.getMapView !== 'function' ||
                typeof window.setMapView !== 'function' ||
                typeof window.centerMap !== 'function';
            if (missing) {
                if (++attempts < 100) setTimeout(apply, 100);
                return;
            }
            const view = window.getMapView();
            const rects = [...document.querySelectorAll('#map-content .label-group, #map-content .station')]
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
            const scale = Math.min(1.0, availableW / contentW, availableH / contentH);
            window.setMapView({ scale });
            window.centerMap();
        }
        function schedule() { requestAnimationFrame(apply); }
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', schedule, { once: true });
        } else {
            schedule();
        }
    })();

    window.CityDataManager?.registerCity?.({
        id: City.id,
        name: City.name,
        folder: "./city/urumqi",
        mainLogic: "./city/urumqi/urumqi.js",
        themeColor: "#003A8A",
        themeColorDark: "#7DB8FF",
            defaultScale: City.defaultScale,
        minScale: City.minScale,
        mapSize: City.mapSize,
        center: City.center,
        searchCity: City.searchCity,
        title: "CGo OpenMap - 乌鲁木齐轨道交通线路图",
        keywords: "CGo OpenMap, 乌鲁木齐, 地铁, 1号线, 2号线, 机场捷运, 三语",
        description: "乌鲁木齐轨道交通1号线、2号线一期北段及机场捷运线路图，站名采用中文、维吾尔文、英文三语标注。",
        officialMapUrl: "https://www.urumqimtr.com/DTXLT/",
        maintainers: City.maintainers,
        stationCount: 32,
        status: "active",
        registerDate: "2026-12-14",
        isDefault: false,
        ...City
    });
})();
