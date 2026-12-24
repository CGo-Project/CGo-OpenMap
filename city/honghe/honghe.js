/**
 * CGo OpenMap - 红河 城市模块 (city/honghe/honghe.js)
 *
 * 线网：
 *   开远米轨观光小火车（开远火车站—大塔，7 座客运站 + 玉林山技术停车站，国铁制式）
 *   红河有轨电车蒙自示范段（蒙自北站—汽车客运站，15 站，全线暂停运营）
 */

(function () {
    "use strict";

    const City = {
        id: "honghe",
        name: "红河",
        searchCity: "红河",
        center: { x: 956, y: 566 },
        defaultScale: 0.95,
        minScale: 0.3,
        mapSize: { width: 1850, height: 1300 },
        maintainers: [{ name: "Zihuanana", role: "城市主理人", github: "https://github.com/Zihuanana" }],
        LINE_META: {},
        LINE_SORT_ORDER: ["HHKY", "HHM1"],
        LINE_SYNC_GROUPS: [],
        SUBURBAN_LINES: ["HHKY"],
        MERGE_STATIONS: [],
        CROSS_PLATFORM_STATIONS: [],
        TRAM_LINES: ["HHM1"],
        dataFiles: {},
        stationBoard: {
            scripts: ["modules/honghe_kaiyuan_next_train.js"],
            modules: {
                "honghe-kaiyuan-next-train": {
                    enabled: true,
                    targetTab: "line-tab",
                    order: 25
                }
            }
        },

        isTramLine(lineId) { return this.TRAM_LINES.includes(lineId); },
        isTramStation(station) { return Boolean(station?.relatedLines?.some((id) => this.isTramLine(id))); },
        isRailwayStation(station) {
            return station?.type === "rdot" || Boolean(station?.relatedLines?.some((id) => this.SUBURBAN_LINES.includes(id)));
        },
        formatOwnerName(raw) { return raw || "红河州现代有轨电车有限公司"; },
        formatCompanyString(list) { return [...new Set(list)].join("，"); },
        getNavigationUrl(stationName, isRailway = false, context = {}) {
            const station = context?.station;
            const isTram = station ? this.isTramStation(station) : false;
            const q = isTram
                ? `${stationName}(有轨电车站)`
                : isRailway
                    ? `开远米轨观光小火车 ${stationName}`
                    : stationName;
            return `https://uri.amap.com/search?keyword=${encodeURIComponent(q)}&city=${encodeURIComponent("红河")}`;
        }
    };

    function getAssetVersion() {
        return (typeof window !== "undefined" && window.CGO_ASSET_VERSION) || "261224.225329";
    }

    function loadStationBoardModules() {
        if (typeof document === "undefined" || typeof document.write !== "function") return;
        const version = getAssetVersion();
        (City.stationBoard?.scripts || []).forEach((scriptPath) => {
            document.write(`<script src="./city/honghe/${scriptPath}?v=${version}"><\/script>`);
        });
    }

    window.HONGHE_CITY = City;
    window.CURRENT_CITY = City;

    loadStationBoardModules();

    // 两段线路在画布上纵向展开，首次打开按内容包围盒自适应缩放。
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
        folder: "./city/honghe",
        mainLogic: "./city/honghe/honghe.js",
        themeColor: "#1CAE7D",
        themeColorDark: "#7BE6C1",
        defaultScale: City.defaultScale,
        minScale: City.minScale,
        mapSize: City.mapSize,
        center: City.center,
        searchCity: City.searchCity,
        title: "CGo OpenMap - 红河轨道交通线路图",
        keywords: "CGo OpenMap, 红河, 开远, 蒙自, 米轨小火车, 有轨电车, 哈尼文",
        description: "红河州开远米轨观光小火车（开远火车站—大塔，7 座客运站及玉林山技术停车站）与红河有轨电车蒙自示范段（蒙自北站—汽车客运站，15 站，暂停运营）线路图；有轨电车站名采用中文、哈尼文、英文三语标注。",
        officialMapUrl: "https://www.hh.gov.cn/info/10531/886392.htm",
        maintainers: City.maintainers,
        stationCount: 23,
        status: "active",
        registerDate: "2026-12-15",
        isDefault: false,
        ...City
    });
})();
