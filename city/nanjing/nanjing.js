/**
 * CGo OpenMap - 南京城市业务逻辑与关系配置 (city/nanjing/nanjing.js)
 * 由 OpenMap Editor 自动生成
 */

(function () {
    const NanjingCity = {
        id: "nanjing",
        name: "南京",
        LINE_SORT_ORDER: ["line-1","line-2","line-3","line-4","line-5","line-6","line-7","line-8","line-9","line-10","line-11","line-12","line-13","line-14","line-15","line-16"],
        /**
         * 贯通运营线路组 (LINE_SYNC_GROUPS)
         * 作用：定义贯通运营的线路，高亮其中一条时同组其余线路同步高亮。
         * S2线（西善桥—铜井）与宁马线（慈湖高新区—太白）实为宁马城际一条线，
         * 仅按分段标注区分，画法参照北京 1号线 / 八通线（同色、不同徽标、图例合并、联动高亮）。
         */
        LINE_SYNC_GROUPS: [["line-14", "line-15"], ["line-9", "line-16"]],
        /**
         * 数据文件声明：必须显式指定，否则引擎会回落到默认的北京数据。
         * - stanameCsvUrl：站名旧名/别名检索库
         * - amapDataUrl：车站 GCJ-02 经纬度，供「最近车站」定位使用
         */
        dataFiles: {
            stanameCsvUrl: "./city/nanjing/staname.csv",
            amapDataUrl: "./city/nanjing/amap_data.json"
        },
        /* 车站信息板「周边地图」卡片：高德瓦片 + 本站经纬度落针（坐标取自高德地铁图，GCJ-02） */
        stacard: {
            script: "./city/nanjing/stacard/script.js",
            geoDataUrl: "./city/nanjing/amap_data.json",
            basePath: "./city/nanjing/stacard/",
            getRenderer: () => window.NanjingStaCard || window.StaCard || null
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
        /* 车站信息板：首末车时刻模块（展示形式参考青岛，数据在 data_timetable.js） */
        stationBoard: {
            scripts: [
                "modules/nanjing_timetable.js"
            ],
            modules: {
                "nanjing-timetable": { enabled: true, targetTab: "line-tab", order: 22 }
            }
        },
        CROSS_PLATFORM_STATIONS: [],
        MERGE_STATIONS: []
    };

    function loadNanjingModules() {
        if (typeof document === "undefined" || typeof document.write !== "function") return;
        const version = (typeof window !== "undefined" && window.CGO_ASSET_VERSION) || "261216.122903";
        (NanjingCity.stationBoard?.scripts || []).forEach((scriptPath) => {
            document.write(`<script src="./city/nanjing/${scriptPath}?v=${version}"><\/script>`);
        });
    }

    window.NANJING_CITY = NanjingCity;
    window.CURRENT_CITY = NanjingCity;
    loadNanjingModules();
})();
