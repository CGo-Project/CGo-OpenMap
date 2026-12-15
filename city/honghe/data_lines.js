/**
 * CGo OpenMap - 红河 线路数据库 (city/honghe/data_lines.js)
 *
 * 走向与站位取自用户提供的 Illustrator 工程《红河.ai》：
 *   开远米轨观光小火车 = 工程上部 7 站骨架，另补入玉林山技术停车站；
 *   红河有轨电车 = 工程下部 15 站骨架。
 * 两组线路分别按统一比例放大后平移，保持原工程中各自的 45° 折角与站间比例。
 *
 * 开远米轨观光小火车按国铁样式处理（参照三亚三乐旅游铁路）：
 *   rdot 站型、棕色 #794013、白色虚线叠加层；线路标使用单独的
 *   assets/kaiyuan-train.svg。
 * 客运站间里程取官方时刻表（用户图 4）；玉林山不办理乘降，按
 *   “开远—玉林山 7.2 km、玉林山—大塔 4.4 km”的国铁站间里程，
 *   结合时刻表累计里程拆出七孔桥—玉林山 1.95 km、玉林山—南洞 1.35 km。
 *
 * 红河有轨电车已全线暂停运营：
 *   线路颜色置灰、全部车站 type: "no"，data_notopen.js 覆盖全线白色线芯形成空心。
 */

const linesData = [
    {
        id: "HHKY",
        name: "开远米轨观光小火车",
        en: "Kaiyuan Meter Gauge Sightseeing Train",
        company: "开远市南北轨道交通经营管理有限公司",
        color: "#794013",
        svg: "./city/honghe/assets/kaiyuan-train.svg",
        svgclr: "#794013",
        svgtext: "#ffffff",
        overlayStyle: { color: "white", width: 3.4, opacity: 0.5, dashArray: "16, 16" },
        stationIds: ["HHK101", "HHK102", "HHK103", "HHK104", "HHK105", "station_2", "HHK106", "HHK107"],
        pathPoints: [
            { x: 982.60, y: 80.00 }, { x: 982.60, y: 149.57 }, { x: 982.60, y: 219.14 },
            { x: 982.60, y: 288.72 }, { x: 982.60, y: 358 },
            {"x":982.6,"y":420,"nid":"station_2"}, { x: 982.6, y: 461.12 }, { x: 1047.51, y: 526.03 }
        ],
        distances: [1350, 1400, 800, 1700, 1950, 1350, 3060]
    },
    {
        id: "HHM1",
        name: "红河有轨电车",
        en: "Honghe Modern Tramway",
        company: "红河州现代有轨电车有限公司",
        color: "#9B9792",
        svg: "./city/honghe/assets/tram.svg",
        svgclr: "#9B9792",
        svgtext: "#ffffff",
        stationIds: [
            "HHM01", "HHM02", "HHM03", "HHM04", "HHM05", "HHM06", "HHM07", "HHM08",
            "HHM09", "HHM10", "HHM11", "HHM12", "HHM13", "HHM14", "HHM15"
        ],
        pathPoints: [
            { x: 672.23, y: 650 },
            { x: 845.9, y: 650 },
            { x: 870.83, y: 674.93 },
            { x: 907.94, y: 712.04 },
            { x: 945.05, y: 749.15 },
            { x: 982.16, y: 786.25 },
            { x: 1019.27, y: 823.36 },
            { x: 1056.37, y: 860.46 },
            { x: 1093.47, y: 897.56 },
            { x: 1130.57, y: 934.67 },
            { x: 1167.68, y: 971.77 },
            { x: 1204.78, y: 1008.88 },
            { x: 1241.89, y: 1045.99 }
        ],
        distances: ["??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??"]
    }
];
