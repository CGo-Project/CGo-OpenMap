/**
 * CGo OpenMap - 红河 车站数据库 (city/honghe/data_stations.js)
 *
 * 线路：
 *   1. 开远米轨观光小火车（HHKY，国铁制式，开远火车站—大塔，7 座客运站 + 玉林山技术停车站）
 *   2. 红河有轨电车蒙自示范段（HHM1，蒙自北站—汽车客运站，15 站，全线暂停运营）
 *
 * 站位取自用户提供的 Adobe Illustrator 工程《红河.ai》中的两段线路骨架：
 *   - 上部 7 个站圆 = 开远米轨观光小火车，开远火车站为最北端；另保留用户补入的玉林山技术停车站。
 *   - 下部 15 个站圆 = 红河有轨电车；最北端站圆为蒙自北站，沿 01→15 站序展开。
 * 两组线路各自按统一比例放大并平移，保持原有站间几何比例；横竖线不改变相对走向。
 *
 * 有轨电车三语站名来源：
 *   - 中文站名：用户图 3（维基百科《红河有轨电车》车站表）
 *   - 英文站名：用户图 2（红河有轨电车官方导向标识）
 *   - 哈尼文：用户图 3；原表空缺的 4 站（江水地新村、回归路、四普营、长桥左岸）不擅自补写
 * 全线暂停运营，因此 15 站全部使用未开通图元（type: "no"）；线色置灰，虚线线芯由 data_notopen.js 镂空。
 */

const stationsData = {
    // ── 开远米轨观光小火车（HHKY）────────────────────────────────────
    "HHK101": { type: "rdot", x: 982.6, y: 80.00, cn: "开远火车站", en: "KAIYUAN HUOCHEZHAN", align: "top", offset: { x: 0, y: 0 } },
    "HHK102": { type: "rdot", x: 982.6, y: 149.57, cn: "祥云路", en: "XIANGYUNLU", align: "right", offset: { x: 0, y: 0 } },
    "HHK103": { type: "rdot", x: 982.6, y: 219.14, cn: "泸江河", en: "LUJIANGHE", align: "right", offset: { x: 0, y: 0 } },
    "HHK104": { type: "rdot", x: 982.6, y: 288.72, cn: "1909广场", en: "1909GUANGCHANG", align: "right", offset: { x: 0, y: 0 } },
    "HHK105": { type: "rdot", x: 982.6, y: 358, cn: "七孔桥", en: "QIKONGQIAO", align: "right", offset: { x: 0, y: 0 } },
    "HHK106": { type: "rdot", x: 1005.04, y: 483.4, cn: "南洞", en: "NANDONG", align: "top-right", offset: { x: 0, y: 0 } },
    "HHK107": { type: "rdot", x: 1047.56, y: 525.91, cn: "大塔", en: "DATA", align: "bottom", offset: { x: 0, y: 2 } },

    // ── 红河有轨电车（HHM1）────────────────────────────────────────
    "HHM01": { type: "no", x: 672.23, y: 650.00, cn: "蒙自北站", en: "Maoqziif beiqzaf<br>Mengzi North Railway Station", align: "bottom", offset: { x: 0, y: 0 } },
    "HHM02": { type: "no", x: 716.85, y: 650.00, cn: "红河综保区", en: "Haoqhoq zaolbaolqil<br>Honghe Comprehensive Free Trade Zone", align: "top", offset: { x: 0, y: 0 } },
    "HHM03": { type: "no", x: 761.47, y: 650.00, cn: "江水地新村", en: "New Jiangshuidi Village", align: "bottom", offset: { x: 0, y: 0 } },
    "HHM04": { type: "no", x: 809.68, y: 650.00, cn: "雨过铺", en: "Yyugofpuf<br>Yuguopu", align: "top", offset: { x: 0, y: 0 } },
    "HHM05": { type: "no", x: 870.83, y: 674.93, cn: "机场路", en: "Jilca luf<br>Airport Road", align: "bottom-left", offset: { x: 0, y: 0 } },
    "HHM06": { type: "no", x: 907.94, y: 712.04, cn: "龙头寨", en: "Laoqteqzeif<br>Longtou Village", align: "bottom-left", offset: { x: 0, y: 0 } },
    "HHM07": { type: "no", x: 945.05, y: 749.15, cn: "尼苏小镇", en: "Niqsul xaoqzeif<br>Nisu Town", align: "bottom-left", offset: { x: 0, y: 0 } },
    "HHM08": { type: "no", x: 982.16, y: 786.25, cn: "回归路", en: "Huigui Road", align: "bottom-left", offset: { x: 0, y: 0 } },
    "HHM09": { type: "no", x: 1019.27, y: 823.36, cn: "四普营", en: "Sipuying", align: "bottom-left", offset: { x: 0, y: 0 } },
    "HHM10": { type: "no", x: 1056.37, y: 860.46, cn: "十里铺", en: "Siqliqpuf<br>Shilipu", align: "bottom-left", offset: { x: 0, y: 0 } },
    "HHM11": { type: "no", x: 1093.47, y: 897.56, cn: "长桥左岸", en: "Changqiaozuoan", align: "bottom-left", offset: { x: 0, y: 0 } },
    "HHM12": { type: "no", x: 1130.57, y: 934.67, cn: "市行政中心", en: "Siif siqzeif zaolxil<br>Municipal Administrative Center", align: "bottom-left", offset: { x: 0, y: 0 } },
    "HHM13": { type: "no", x: 1167.68, y: 971.77, cn: "文澜公园", en: "Weiqlaq gaolyeiq<br>Wenlan Park", align: "bottom-left", offset: { x: 0, y: 0 } },
    "HHM14": { type: "no", x: 1204.78, y: 1008.88, cn: "振兴路", en: "Zenfxinl luf<br>Zhenxing Road", align: "bottom-left", offset: { x: 0, y: 0 } },
    "HHM15": { type: "no", x: 1241.89, y: 1045.99, cn: "汽车客运站", en: "Qifceil keiqyifzaf<br>Passenger Transport Station", align: "bottom", offset: { x: 0, y: 0 } },
    // 玉林山：昆河铁路技术停车站，返程列车在此停车冷闸，不办理旅客乘降。
    "station_2": { type: "no", x: 982.6, y: 420, cn: "玉林山", en: "YULINSHAN", align: "right", offset: { x: 0, y: 0 } },
};
