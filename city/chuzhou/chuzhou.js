/**
 * CGo OpenMap - 滁州 城市模块 (city/chuzhou/chuzhou.js)
 */
(function () {
    "use strict";

    const City = {
        id: "chuzhou",
        name: "滁州",
        searchCity: "滁州",
        center: { x: 775, y: 480 },
        defaultScale: 0.85,
        mapSize: { width: 1500, height: 820 },
        maintainers: [
            { name: "文昌路的轨道", role: "城市主理人" },
            { name: "ohuihuipu", role: "开发", github: "https://github.com/ohuihuipu" }
        ],
        // 概览中紧随南京（线网关联：宁滁线南段接南京）
        sortAfter: "nanjing",
        LINE_META: {},
        LINE_SORT_ORDER: ["CZ-1"],
        LINE_SYNC_GROUPS: [],
        SUBURBAN_LINES: [],
        MERGE_STATIONS: [],
        CROSS_PLATFORM_STATIONS: [],
        TRAM_LINES: [],
        dataFiles: { amapDataUrl: "./city/chuzhou/amap_data.json" },
        /* 车站信息板「周边地图」卡片：高德瓦片 + 本站经纬度落针（坐标取自高德地图，GCJ-02） */
        stacard: {
            script: "./city/chuzhou/stacard/script.js",
            geoDataUrl: "./city/chuzhou/amap_data.json",
            basePath: "./city/chuzhou/stacard/",
            getRenderer: () => window.ChuzhouStaCard || window.StaCard || null
        },
        async initStaCard(options = {}) {
            return await this.stacard.getRenderer()?.init?.({
                basePath: this.stacard.basePath,
                geoDataUrl: this.stacard.geoDataUrl,
                ...options
            });
        },
        hasStaCard(stationId, lineId, stationInfo) {
            return Boolean(this.stacard.getRenderer()?.hasCard?.(stationId, lineId, stationInfo));
        },
        getStaCardHtml(station, lineInfo, isCrossPlatform = false) {
            return this.stacard.getRenderer()?.getCardPlaceholderHtml?.(station, lineInfo, isCrossPlatform) || "";
        },
        async renderStaCards(infoPanel, station) {
            return await this.stacard.getRenderer()?.renderPanelCards?.(infoPanel, station);
        },

        isTramLine() { return false; },
        isTramStation() { return false; },
        formatOwnerName(raw) { return raw || "滁州轨道交通"; },
        formatCompanyString(list) { return [...new Set(list)].join("，"); },
        getNavigationUrl(stationName) {
            const q = `${stationName}(地铁站)`;
            return `https://uri.amap.com/search?keyword=${encodeURIComponent(q)}&city=${encodeURIComponent("滁州")}`;
        }
    };

    window.CHUZHOU_CITY = City;
    window.CURRENT_CITY = City;

    window.CityDataManager?.registerCity?.({
        id: City.id,
        name: City.name,
        folder: "./city/chuzhou",
        mainLogic: "./city/chuzhou/chuzhou.js",
        themeColor: "#E2541C",
        themeColorDark: "#FF8A5C",
        svglogo: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 312 225\"><path d=\"M167 0 L177 0 L185 6 L194 8 L196 11 L162 18 L160 17 L158 19 L156 18 L154 20 L139 23 L133 26 L128 26 L77 48 L54 62 L40 73 L13 102 L4 121 L5 122 L7 120 L14 106 L22 96 L40 78 L74 54 L116 35 L147 25 L170 21 L172 19 L207 14 L229 13 L240 30 L259 45 L287 55 L298 55 L310 51 L311 57 L304 60 L295 68 L293 72 L217 72 L195 75 L191 74 L187 76 L149 81 L133 86 L131 85 L84 103 L57 120 L44 133 L37 144 L32 160 L32 168 L37 183 L43 187 L59 190 L72 190 L76 188 L81 189 L89 187 L93 188 L136 179 L138 180 L140 178 L149 176 L152 177 L154 175 L187 168 L181 167 L121 180 L92 184 L47 185 L46 183 L85 180 L192 154 L220 149 L248 147 L260 149 L276 155 L288 163 L301 175 L306 184 L306 194 L297 200 L311 211 L310 214 L269 220 L265 219 L236 223 L226 222 L219 224 L136 224 L131 222 L98 220 L62 213 L34 202 L20 193 L6 178 L0 164 L0 137 L5 122 L4 121 L0 126 L0 120 L7 101 L23 77 L52 50 L86 29 L134 9 L166 1 Z\"/></svg>",
        defaultScale: City.defaultScale,
        mapSize: City.mapSize,
        searchCity: City.searchCity,
        title: "CGo OpenMap - 滁州轨道交通线路图",
        keywords: "CGo OpenMap, 滁州, 轨道交通, 宁滁线, 滁宁城际铁路, 南京地铁S4号线, 线路图",
        description: "滁州轨道交通宁滁线已开通段（滁州高铁站—汊河站），共 10 站。",
        isDefault: false,
        ...City
    });
})();
