/**
 * CGo OpenMap - 青岛轨道交通线路数据
 * 所有线路折点按用户表格(8)重建：坐标 ×5，X 额外 +250；圆角由核心引擎处理。
 */
const linesData = [
    {
        id: "QDM15",
        name: "15号线",
        color: "rgb(238, 155, 190)",
        svg: "icon@15.svg",
        company: "运营二中心",
        stationIds: ["M1501", "M1502", "M1503", "M1504", "M0713", "M1506", "M0907", "M1508", "M1509", "M1510", "M1511", "M1512", "M1513", "M1514", "M1515", "M1516", "M0208"],
        distances: ["??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??"],
        useStrictRounding: false,
        pathPoints: [
            { x: 1341, y: 216 },
            { x: 1575, y: 216 },
            { x: 1665, y: 306 },
            { x: 1665, y: 711 },
            { x: 1692, y: 711 }
        ]
    },
    {
        id: "QDM15U",
        name: "15号线（在建段）",
        color: "rgb(238, 155, 190)",
        isVirtual: true,
        stationIds: [],
        distances: [],
        useStrictRounding: false,
        pathPoints: [{ x: 1341, y: 216 }, { x: 1575, y: 216 }, { x: 1665, y: 306 }, { x: 1665, y: 711 }, { x: 1692, y: 711 }],
        overlayStyle: {
            color: "var(--map-bg)",
            width: "3.4",
            opacity: 1,
            dashArray: "none"
        }
    },
    {
        id: "QDM13",
        name: "西海岸快线",
        color: "rgb(0, 168, 136)",
        svg: "icon@xha.svg",
        svgclr: "rgb(0, 168, 136)",
        svgtext: "#ffffff",
        company: "运营一中心",
        stationIds: ["M1301", "M1302", "M1303", "M1304", "M1305", "M1306", "M1307", "M1308", "M1309", "M1310", "M1311", "M1312", "M1313", "M1314", "M1315", "M1316", "M1317", "M1318", "M1319", "M1320", "M1321", "M1322", "M1323"],
        distances: [1386, 1434, 3949, 2490, 1884, 2000, 1605, 2000, 2980, 1128, 2440, 2761, 2478, 2281, 6350, 5935, 7670, 3879, 3515, 3776, 2779, 4925],
        useStrictRounding: false,
        pathPoints: [
            { x: 981, y: 1530 },
            { x: 981, y: 1692 },
            { x: 423, y: 1692 },
            { x: 423, y: 1934 },
            { x: 279, y: 2078 }
        ]
    },
    {
        id: "QDM11",
        name: "蓝谷快线",
        color: "rgb(56, 80, 162)",
        svg: "icon@lg.svg",
        svgclr: "rgb(56, 80, 162)",
        svgtext: "#ffffff",
        company: "运营二中心",
        stationIds: ["M0216", "M1102", "M1103", "M1104", "M1105", "M1106", "M1107", "M1108", "M1109", "M1110", "M1111", "M1112", "M1113", "M1114", "M1115", "M1116", "M1117", "M1118", "M1119", "M1120", "M1121", "M1122"],
        distances: [819, 1152, 1648, 1842, 786, 2062, 2746, 3797, 3558, 6790, 3173, 5600, 2865, 1800, 2214, 3114, 2706, 2906, 1998, 2794, 3316],
        useStrictRounding: false,
        pathPoints: [
            { x: 1872, y: 1089 },
            { x: 1953, y: 1008 },
            { x: 1953, y: 882 },
            { x: 2007, y: 828 },
            { x: 2007, y: 594 },
            { x: 2295, y: 306 },
            { x: 2295, y: 90 }
        ]
    },
    {
        id: "QDM11U",
        name: "蓝谷快线（在建段）",
        color: "rgb(56, 80, 162)",
        isVirtual: true,
        stationIds: [],
        distances: [],
        useStrictRounding: false,
        pathPoints: [{ x: 2295, y: 135 }, { x: 2295, y: 90 }],
        overlayStyle: {
            color: "var(--map-bg)",
            width: "3.4",
            opacity: 1,
            dashArray: "none"
        }
    },
    {
        id: "QDM09",
        name: "9号线",
        color: "rgb(95, 167, 10)",
        svg: "icon@09.svg",
        company: "运营二中心",
        stationIds: ["M0913", "M0912", "M0911", "M0910", "M0715", "M0908", "M0907", "M0906", "M0905", "M0904", "M0903", "M0902", "M0901"],
        distances: ["??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??"],
        useStrictRounding: false,
        pathPoints: [
            { x: 1377, y: 342 },
            { x: 1935, y: 342 }
        ]
    },
    {
        id: "QDM09U",
        name: "9号线（在建段）",
        color: "rgb(95, 167, 10)",
        isVirtual: true,
        stationIds: [],
        distances: [],
        useStrictRounding: false,
        pathPoints: [{ x: 1935, y: 342 }, { x: 1377, y: 342 }],
        overlayStyle: {
            color: "var(--map-bg)",
            width: "3.4",
            opacity: 1,
            dashArray: "none"
        }
    },
    {
        id: "QDM08B",
        name: "8号线支线",
        color: "rgb(228, 23, 147)",
        svg: "icon@08.svg",
        company: "运营三中心",
        stationIds: ["M0804", "M0819", "M0820", "M0821", "M0822", "M0823", "M0824", "M0825", "M0826", "M0827", "M0828", "M0829"],
        distances: ["??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??"],
        useStrictRounding: false,
        pathPoints: [
            { x: 873, y: 450 },
            { x: 441, y: 450 },
            { x: 441, y: 306 }
        ]
    },
    {
        id: "QDM08BU",
        name: "8号线支线（在建段）",
        color: "rgb(228, 23, 147)",
        isVirtual: true,
        stationIds: [],
        distances: [],
        useStrictRounding: false,
        pathPoints: [{ x: 873, y: 450 }, { x: 441, y: 450 }, { x: 441, y: 306 }],
        overlayStyle: {
            color: "var(--map-bg)",
            width: "3.4",
            opacity: 1,
            dashArray: "none"
        }
    },
    {
        id: "QDM08",
        name: "8号线",
        color: "rgb(228, 23, 147)",
        svg: "icon@08.svg",
        company: "运营三中心",
        stationIds: ["M0801", "M0802", "M0803", "M0804", "M0805", "M0806", "M0807", "M0808", "M0809", "M0810", "M0301", "M0812", "M0813", "M0814", "M0815", "M0418", "M0817", "M0316"],
        distances: [5967, 5553, 8625, 4230, 2327, 1449, 4929, 3099, 1734, 8679, "约2700", "约2250", 1540, 1484, 2677, 1601, 2111],
        useStrictRounding: false,
        pathPoints: [
            { x: 837, y: 198 },
            { x: 837, y: 450 },
            { x: 909, y: 450 },
            { x: 1224, y: 765 },
            { x: 1503, y: 765 },
            { x: 1548, y: 810 },
            { x: 1548, y: 909 },
            { x: 1449, y: 1008 },
            { x: 1449, y: 1327.5 }
        ]
    },
    {
        id: "QDM07N",
        name: "7号线",
        color: "rgb(174, 150, 219)",
        svg: "icon@07.svg",
        company: "运营一中心",
        stationIds: ["M0701", "M0702", "M0703", "M0704", "M0705", "M0706", "M0707", "M0708", "M0709", "M0710", "M0711", "M0712"],
        distances: ["??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??"],
        useStrictRounding: false,
        pathPoints: [
            { x: 2061, y: 90 },
            { x: 1773, y: 90 },
            { x: 1647, y: 216 }
        ]
    },
    {
        id: "QDM07NU",
        name: "7号线北段（在建段）",
        color: "rgb(174, 150, 219)",
        isVirtual: true,
        stationIds: [],
        distances: [],
        useStrictRounding: false,
        pathPoints: [{ x: 2061, y: 90 }, { x: 1773, y: 90 }, { x: 1647, y: 216 }],
        overlayStyle: {
            color: "var(--map-bg)",
            width: "3.4",
            opacity: 1,
            dashArray: "none"
        }
    },
    {
        id: "QDM07S",
        name: "7号线",
        color: "rgb(174, 150, 219)",
        svg: "icon@07.svg",
        company: "运营一中心",
        stationIds: ["M0112", "M0724", "M0303", "M0812"],
        distances: ["??", "??", "??"],
        useStrictRounding: false,
        pathPoints: [
            { x: 1557, y: 648 },
            { x: 1557, y: 819 }
        ]
    },
    {
        id: "QDM07SU",
        name: "7号线南段（在建段）",
        color: "rgb(174, 150, 219)",
        isVirtual: true,
        stationIds: [],
        distances: [],
        useStrictRounding: false,
        pathPoints: [{ x: 1557, y: 648 }, { x: 1557, y: 819 }],
        overlayStyle: {
            color: "var(--map-bg)",
            width: "3.4",
            opacity: 1,
            dashArray: "none"
        }
    },
    {
        id: "QDM06",
        name: "6号线",
        color: "rgb(94, 171, 229)",
        svg: "icon@06.svg",
        company: "运营一中心",
        stationIds: ["M0601", "M0602", "M0603", "M0604", "M0605", "M0606", "M0607", "M0608", "M0609", "M0610", "M0611", "M0612", "M0141", "M0614", "M0615", "M0616", "M0617", "M0618", "M0619", "M1308", "M0621", "M0622", "M0623", "M0624", "M0625", "M1312", "M0627", "M0628", "M0629", "M0630", "M0631"],
        distances: [1341, 1142, 1086, 2115, 1086, 1282, 1024, 2479, 1760, 1538, 1430, 914, 2270, 1759, 1687, 1638, 852, 2075, 1059, 1546, "??", "??", "??", "??", "??", "??", "??", "??", "??", "??"],
        useStrictRounding: false,
        pathPoints: [
            { x: 729, y: 1179 },
            { x: 801, y: 1179 },
            { x: 909, y: 1287 },
            { x: 909, y: 1611 },
            { x: 630, y: 1611 },
            { x: 630, y: 1764 },
            { x: 405, y: 1764 },
            { x: 279, y: 1638 }
        ]
    },
    {
        id: "QDM06U",
        name: "6号线二期（在建段）",
        color: "rgb(94, 171, 229)",
        isVirtual: true,
        stationIds: [],
        distances: [],
        useStrictRounding: false,
        pathPoints: [{ x: 612, y: 1764 }, { x: 405, y: 1764 }, { x: 279, y: 1638 }],
        overlayStyle: {
            color: "var(--map-bg)",
            width: "3.4",
            opacity: 1,
            dashArray: "none"
        }
    },
    {
        id: "QDM05",
        name: "5号线",
        color: "rgb(157, 23, 151)",
        svg: "icon@05.svg",
        company: "运营三中心",
        stationIds: ["M0221", "M0502", "M0503", "M0314", "M0817", "M0506", "M0507", "M0421", "M0509", "M0510", "M0511", "M0512", "M0513", "M0514", "M0515", "M0516", "M0117", "M0813", "M0519", "M0308", "M0521", "M0522", "M0412", "M0524", "M0525", "M0217", "M0527", "M0528"],
        distances: ["??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??"],
        useStrictRounding: false,
        pathPoints: [
            { x: 1683, y: 1332 },
            { x: 1593, y: 1242 },
            { x: 1323, y: 1242 },
            { x: 1269, y: 1188 },
            { x: 1269, y: 972 },
            { x: 1377, y: 864 },
            { x: 1557, y: 864 },
            { x: 1881, y: 1188 },
            { x: 1989, y: 1188 }
        ]
    },
    {
        id: "QDM05U",
        name: "5号线（在建段）",
        color: "rgb(157, 23, 151)",
        isVirtual: true,
        stationIds: [],
        distances: [],
        useStrictRounding: false,
        pathPoints: [{ x: 1683, y: 1332 }, { x: 1593, y: 1242 }, { x: 1323, y: 1242 }, { x: 1269, y: 1188 }, { x: 1269, y: 972 }, { x: 1377, y: 864 }, { x: 1557, y: 864 }, { x: 1881, y: 1188 }, { x: 1989, y: 1188 }],
        overlayStyle: {
            color: "var(--map-bg)",
            width: "3.4",
            opacity: 1,
            dashArray: "none"
        }
    },
    {
        id: "QDM04",
        name: "4号线",
        color: "rgb(0, 121, 53)",
        svg: "icon@04.svg",
        company: "运营二中心",
        stationIds: ["M0401", "M0402", "M0403", "M0404", "M0405", "M0406", "M0407", "M1105", "M0409", "M0410", "M0214", "M0412", "M0413", "M0414", "M0415", "M0416", "M0312", "M0418", "M0122", "M0420", "M0421", "M0230", "M0125", "M0424", "M0321"],
        distances: [681, 798, 1334, 1024, 1416, 1136, 831, 1308, 818, 768, 1277, 821, 1168, 1529, 1480, 1216, 1868, 1492, 1920, 1422, 1298, 1317, 1964, 1327],
        useStrictRounding: false,
        pathPoints: [
            { x: 1197, y: 1341 },
            { x: 1197, y: 1152 },
            { x: 1629, y: 1152 },
            { x: 1863, y: 918 },
            { x: 1989, y: 918 },
            { x: 2133, y: 1062 },
            { x: 2205, y: 1062 }
        ]
    },
    {
        id: "QDM03",
        name: "3号线",
        color: "rgb(0, 86, 184)",
        svg: "icon@03.svg",
        company: "运营三中心",
        stationIds: ["M0301", "M0302", "M0303", "M0304", "M0305", "M0306", "M0307", "M0308", "M0309", "M0310", "M0311", "M0312", "M0313", "M0314", "M0315", "M0316", "M0317", "M0318", "M0319", "M0320", "M0321", "M0322"],
        distances: [1537, 1227, 966, 1055, 1316, 1376, 1041, 1581, 851, 1251, 1389, 801, 778, 917, 1551, 755, 1496, 1021, 875, 1278, 1410],
        useStrictRounding: false,
        pathPoints: [
            { x: 1467, y: 756 },
            { x: 1611, y: 756 },
            { x: 1665, y: 810 },
            { x: 1665, y: 900 },
            { x: 1521, y: 1044 },
            { x: 1521, y: 1323 },
            { x: 1422, y: 1323 },
            { x: 1404, y: 1341 },
            { x: 1125, y: 1341 }
        ]
    },
    {
        id: "QDM02",
        name: "2号线",
        color: "rgb(179, 39, 46)",
        svg: "icon@02.svg",
        company: "运营二中心",
        stationIds: ["M1108", "M0202", "M0203", "M0204", "M0205", "M0206", "M0207", "M0208", "M0209", "M0305", "M0211", "M0212", "M0213", "M0214", "M0215", "M0216", "M0217", "M0218", "M0219", "M0220", "M0221", "M0222", "M0223", "M0224", "M0316", "M0226", "M0227", "M0228", "M0229", "M0230", "M0231", "M0232", "M0233"],
        distances: ["??", "??", "??", "??", "??", "??", "??", "??", 937, 1071, 906, 2255, 1483, 815, 1496, 1043, 1547, 1225, 1005, 1156, 1160, 802, 1038, 928, 1555, 872, 1104, 769, 1220, 982, 955, 1905],
        useStrictRounding: false,
        pathPoints: [
            { x: 2007, y: 720 },
            { x: 1665, y: 720 },
            { x: 1665, y: 810 },
            { x: 1755, y: 810 },
            { x: 1755, y: 972 },
            { x: 1899, y: 1116 },
            { x: 1683, y: 1332 },
            { x: 1377, y: 1332 },
            { x: 1377, y: 1251 },
            { x: 1305, y: 1179 },
            { x: 1170, y: 1179 },
            { x: 1098, y: 1251 }
        ]
    },
    {
        id: "QDM01",
        name: "1号线",
        color: "rgb(238, 163, 0)",
        svg: "icon@01.svg",
        company: "运营一中心",
        stationIds: ["M0712", "M0713", "M0714", "M0715", "M0716", "M0717", "M0718", "M0719", "M0720", "M0721", "M0722", "M0112", "M0113", "M0114", "M0301", "M0116", "M0117", "M0118", "M0119", "M0120", "M0121", "M0122", "M0228", "M0124", "M0125", "M0126", "M0322", "M0128", "M0129", "M0130", "M0131", "M0132", "M0133", "M0134", "M0135", "M0136", "M0137", "M1303", "M0139", "M0140", "M0141"],
        distances: [1363, 1613, 1083, 1068, 1279, 1962, 3242, 1383, 1461, 1466, 1161, 1415, 1243, 1444, 1129, 1521, 989, 1553, 1558, 1271, 1223, 1565, 1311, 1214, 728, 1084, 999, 700, 6754, 1584, 2447, 1973, 1110, 935, 898, 1667, 1338, 818, 870, 976],
        useStrictRounding: false,
        pathPoints: [
            { x: 1647, y: 216 },
            { x: 1557, y: 306 },
            { x: 1557, y: 648 },
            { x: 1557, y: 684 },
            { x: 1467, y: 684 },
            { x: 1467, y: 882 },
            { x: 1377, y: 972 },
            { x: 1377, y: 1170 },
            { x: 1305, y: 1242 },
            { x: 1179, y: 1242 },
            { x: 1125, y: 1296 },
            { x: 1125, y: 1620 },
            { x: 873, y: 1620 }
        ]
    }
];

// 下王埠临时线位：15号线在建期间与已运营的2号线共用末端中心线。
// 保留上方原始折点及车站坐标；开通15号线、移除 QDM15U 后自动恢复。
if (typeof window !== "undefined" && window.QINGDAO_CITY && linesData.some(line => line.id === "QDM15U")) {
    const y = linesData.find(line => line.id === "QDM02").pathPoints[0].y;
    for (const line of linesData.filter(line => line.id === "QDM15" || line.id === "QDM15U")) {
        line.pathPoints.slice(-2).forEach(point => { point.y = y; });
    }
    if (typeof stationsData !== "undefined") {
        const station = stationsData.M0208;
        // 仅移动车站图元，站名以反向偏移保持原位；15号线开通后自动恢复原始参数。
        station.offset = { ...station.offset, y: (station.offset?.y || 0) + station.y - y };
        station.y = y;
    }
}

const LINE_META = {};
if (typeof window !== "undefined") {
    window.linesData = linesData;
    window.LINE_META = LINE_META;
    window._GLOBAL_LINE_META = LINE_META;
    if (window.QINGDAO_CITY) window.QINGDAO_CITY.LINE_META = LINE_META;
    if (window.CURRENT_CITY) window.CURRENT_CITY.LINE_META = LINE_META;
}
