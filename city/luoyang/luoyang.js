/** CGo OpenMap - 洛阳 城市模块 (city/luoyang/luoyang.js) */
(function () {
    "use strict";

    const City = {
        id: "luoyang",
        name: "洛阳",
        searchCity: "洛阳",
        center: { x: 660, y: 500 },
        defaultScale: 0.7,
        mapSize: { width: 1320, height: 1000 },
        maintainers: [{ name: "Zihuanana", role: "城市主理人", github: "https://github.com/Zihuanana" }],
        LINE_META: {},
        LINE_SORT_ORDER: ["LO-1", "LO-2"],
        LINE_SYNC_GROUPS: [],
        SUBURBAN_LINES: [],
        MERGE_STATIONS: [],
        CROSS_PLATFORM_STATIONS: [],
        TRAM_LINES: [],
        dataFiles: { stanameCsvUrl: "./city/luoyang/staname.csv" },

        isTramLine(lineId) { return this.TRAM_LINES.includes(lineId); },
        isTramStation(station) {
            return Boolean(station?.relatedLines?.some((id) => this.isTramLine(id)));
        },
        formatOwnerName(raw) { return raw || "洛阳轨道交通"; },
        formatCompanyString(list) { return [...new Set(list)].join("，"); },
        getNavigationUrl(stationName, isRailway = false, context = {}) {
            return `https://uri.amap.com/search?keyword=${encodeURIComponent(stationName + "(地铁站)")}&city=${encodeURIComponent("洛阳")}`;
        }
    };

    window.CURRENT_CITY = City;
    window["LUOYANG_CITY"] = City;

    window.CityDataManager?.registerCity?.({
        id: City.id,
        name: City.name,
        folder: "./city/luoyang",
        mainLogic: "./city/luoyang/luoyang.js",
        center: City.center,
        defaultScale: City.defaultScale,
        mapSize: City.mapSize,
        searchCity: City.searchCity,
        title: "CGo OpenMap - 洛阳轨道交通线路图",
        keywords: "CGo OpenMap, 洛阳, 轨道交通, 地铁, 1号线, 2号线, 线路图",
        description: "洛阳轨道交通 1、2 号线，共 33 座车站，解放路站换乘。",
        officialMapUrl: "http://www.lysubway.com.cn",
        isDefault: false,
        ...City
    });
})();
