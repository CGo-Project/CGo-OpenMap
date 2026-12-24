/**
 * CGo OpenMap - 济南 城市模块 (city/jinan/jinan.js)
 */
(function () {
    "use strict";

    const City = {
        id: "jinan",
        name: "济南",
        searchCity: "济南",
        center: { x: 1260, y: 1130 },
        defaultScale: 0.6,
        mapSize: { width: 2500, height: 2000 },
        maintainers: [{ name: "小董_ag", role: "城市主理人", github: "https://github.com/xdgzsag" }],
        LINE_META: {},
        LINE_SORT_ORDER: ["JN-1", "JN-2", "JN-3", "JN-4", "JN-6", "JN-8", "JN-JY", "JN-YB"],
        LINE_SYNC_GROUPS: [],
        SUBURBAN_LINES: [],
        MERGE_STATIONS: [],
        CROSS_PLATFORM_STATIONS: [],
        TRAM_LINES: [],
        dataFiles: {},

        /**
         * ==================================================================
         * 车站信息板模块注册化配置
         * ==================================================================
         * 「泉城出行」是济南专属的独立选项卡（custom tab），集中展示：
         *   - 历史文旅名胜指引（含红色旅游）
         *   - 运行时刻与预计进站看板
         *   - 换乘详情走行耗时与地面微循环公交接驳
         *   - 站台立体结构与母婴室 / AED 设施指南
         *
         * 模块脚本与数据脚本都在本文件末尾通过 document.write 同步加载，
         * 确保早于 type="module" 的 core/script.js 执行；
         * 模块的具体实现见 modules/jinan_station_board.js，
         * 数据口径与站点词条见 data_station_board.js。
         */
        stationBoard: {
            // 1. 声明引入的模块脚本（相对 city/jinan/）
            scripts: [
                "modules/jinan_station_board.js"
            ],

            // 2. 城市自定义选项卡：渲染在线路选项卡之后、「车站信息」之前
            tabs: [
                { id: "jinan-guide", title: "泉城出行", icon: "tourist", order: 10 }
            ],

            // 3. 模块级开关、排序权重与挂载选项卡（键名为模块 ID）
            modules: {
                // 内置模块保持默认行为，显式列出便于后续主理人调控
                "header-controls": { enabled: true, order: 10 },
                "header-title": { enabled: true, order: 20 },
                "header-badges": { enabled: true, order: 30 },
                "stacard": { enabled: true, targetTab: "line-tab", order: 10 },
                "adjacent-stations": { enabled: true, targetTab: "line-tab", order: 20 },
                "transfers": { enabled: true, targetTab: "line-tab", order: 30 },
                "station-type": { enabled: true, targetTab: "station-info", order: 10 },
                "operators": { enabled: true, targetTab: "station-info", order: 20 },
                "footer-actions": { enabled: true, order: 10 },

                // 济南专属「泉城出行」：启用、挂载到自定义选项卡、排序置顶
                "jinan-station-guide": {
                    enabled: true,
                    targetTab: "jinan-guide",
                    order: 10
                },
                "jinan-next-train": {
                    enabled: true,
                    targetTab: "line-tab",
                    order: 25
                }
            }
        },

        isTramLine() { return false; },
        isTramStation() { return false; },
        formatOwnerName(raw) { return raw || "济南轨道交通"; },
        formatCompanyString(list) { return [...new Set(list)].join("，"); },
        getNavigationUrl(stationName) {
            const q = `${stationName}(地铁站)`;
            return `https://uri.amap.com/search?keyword=${encodeURIComponent(q)}&city=${encodeURIComponent("济南")}`;
        }
    };

    let fullLoadPromise = null;

    function getAssetVersion() {
        return (typeof window !== "undefined" && window.CGO_ASSET_VERSION) || "261224.145755";
    }

    /**
     * 按需异步加载 500KB+ 站级全量时刻与设施数据（data_station_full.js），
     * 避免首屏解析期阻塞渲染；并发调用复用同一个 Promise。
     */
    function ensureJinanStationFull() {
        if (typeof window !== "undefined" && window.JINAN_STATION_FULL && window.JINAN_STATION_FULL.stations) {
            return Promise.resolve(window.JINAN_STATION_FULL);
        }
        if (fullLoadPromise) return fullLoadPromise;
        if (typeof document === "undefined" || typeof document.createElement !== "function") {
            return Promise.resolve(null);
        }
        const version = getAssetVersion();
        fullLoadPromise = new Promise((resolve) => {
            const existing = document.querySelector('script[data-jinan-station-full="1"]');
            if (existing) {
                existing.addEventListener("load", () => resolve((window && window.JINAN_STATION_FULL) || null), { once: true });
                existing.addEventListener("error", () => { fullLoadPromise = null; resolve(null); }, { once: true });
                return;
            }
            const script = document.createElement("script");
            script.src = `./city/jinan/data_station_full.js?v=${version}`;
            script.async = true;
            script.dataset.jinanStationFull = "1";
            script.onload = () => resolve((typeof window !== "undefined" && window.JINAN_STATION_FULL) || null);
            script.onerror = () => {
                fullLoadPromise = null;
                resolve(null);
            };
            (document.head || document.body || document.documentElement).appendChild(script);
        });
        return fullLoadPromise;
    }

    City.ensureStationFull = ensureJinanStationFull;
    if (typeof window !== "undefined") {
        window.ensureJinanStationFull = ensureJinanStationFull;
    }

    /**
     * 通过 document.write 同步加载城市专属轻量数据与车站信息板模块；
     * 体积较大的 data_station_full.js 改为打开车站面板时按需异步加载。
     */
    function loadStationBoardModules() {
        if (typeof document === "undefined" || typeof document.write !== "function") return;
        document.documentElement?.classList?.add("map-jinan");

        const version = getAssetVersion();

        // 城市专属数据（须早于模块脚本）
        document.write(`<script src="./city/jinan/data_station_board.js?v=${version}"><\/script>`);
        // 车站出入口、简介与位置（济南市公共数据开放网，2026-07 整理）
        document.write(`<script src="./city/jinan/data_station_details.js?v=${version}"><\/script>`);
        // 将 data_stations.js / data_lines.js 的经典脚本变量桥接到 window
        document.write(`<script src="./city/jinan/data_station_globals.js?v=${version}"><\/script>`);

        // 城市专属模块（注册 StationBoard 模块）
        (City.stationBoard?.scripts || []).forEach((scriptPath) => {
            document.write(`<script src="./city/jinan/${scriptPath}?v=${version}"><\/script>`);
        });
    }

    window.JINAN_CITY = City;
    window.CURRENT_CITY = City;

    loadStationBoardModules();

    window.CityDataManager?.registerCity?.({
        id: City.id,
        name: City.name,
        folder: "./city/jinan",
        mainLogic: "./city/jinan/jinan.js",
        themeColor: "#005BAC",
        themeColorDark: "#6FB3E8",
        svglogo: null,
        defaultScale: City.defaultScale,
        mapSize: City.mapSize,
        searchCity: City.searchCity,
        title: "CGo OpenMap - 济南轨道交通线路图",
        keywords: "CGo OpenMap, 济南, 轨道交通, 地铁, 线路图",
        description: "济南轨道交通 1、2、3、4、6、8 号线、济阳线与云巴1号线交互线路图，共 145 座车站。",
        isDefault: false,
        ...City
    });
})();
