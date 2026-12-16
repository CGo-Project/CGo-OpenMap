/**
 * CGo OpenMap - 乌鲁木齐 车站数据库 (city/urumqi/data_stations.js)
 *
 * 站名三语：中文 / 维吾尔文 / 英文（第二行为维吾尔文、第三行为英文，均用 <br> 分隔）。
 * 线路与站名的相对位置按 2026 年 11 月《乌鲁木齐市轨道交通线网示意图》排布。
 * 1号线站名依据乌鲁木齐地铁官网《地铁线路图》三语版：
 *   https://www.urumqimtr.com/DTXLT/
 * 2号线一期北段、机场捷运站名依据乌鲁木齐市交通运输局开通公告及
 * 2026 年乌鲁木齐市轨道交通线网示意图（汉语、维吾尔语、英语三语标注）核对。
 * 线路为示意排布，不代表实际里程与比例。
 */

const stationsData = {
    // ── 1号线（三屯碑 → 国际机场）────────────────────────────────────────
    "URM101": { type: "dot", x: 851, y: 1472, cn: "三屯碑", en: "سەندۇڭبېي<br>Santunbei", align: "bottom", offset: { x: 0, y: 0 } },
    "URM102": { type: "dot", x: 891, y: 1433, cn: "新疆大学", en: "شىنجاڭ داشۆ<br>Xinjiang University", align: "bottom-right", offset: { x: 0, y: 0 } },
    "URM103": { type: "dot", x: 929, y: 1396, cn: "二道桥", en: "ئېرداۋچياۋ<br>Erdaoqiao", align: "bottom-right", offset: { x: 0, y: 0 } },
    "URM104": { type: "tsf", x: 947, y: 1342, cn: "南门", en: "نەنمېن<br>Nanmen", align: "right", offset: { x: 4, y: 0 } },
    "URM105": { type: "dot", x: 947, y: 1292, cn: "北门", en: "بېيمېن<br>Beimen", align: "right", offset: { x: 0, y: 0 } },
    "URM106": { type: "dot", x: 947, y: 1242, cn: "新兴街", en: "شىنشىڭ كوچىسى<br>Xinxing Street", align: "right", offset: { x: 0, y: 0 } },
    "URM107": { type: "dot", x: 947, y: 1190, cn: "南湖广场", en: "نەنخۇ مەيدانى<br>Nanhu Square", align: "right", offset: { x: 0, y: 0 } },
    "URM108": { type: "dot", x: 947, y: 1137, cn: "南湖北路", en: "نەنخۇ شىمالىي يولى<br>Nanhu North Road", align: "right", offset: { x: 0, y: 0 } },
    "URM109": { type: "dot", x: 903, y: 1107, cn: "王家梁", en: "ۋاڭجيالياڭ<br>Wangjialiang", align: "bottom", offset: { x: 0, y: 0 } },
    "URM110": { type: "dot", x: 851, y: 1107, cn: "八楼", en: "بالوۋ<br>Balou", align: "bottom", offset: { x: 0, y: 0 } },
    "URM111": { type: "dot", x: 800, y: 1068, cn: "新疆图书馆", en: "شىنجاڭ كۈتۈپخانىسى<br>Xinjiang Library", align: "right", offset: { x: 0, y: 0 } },
    "URM112": { type: "dot", x: 800, y: 1017, cn: "中营工", en: "جۇڭيىڭگۇڭ<br>Zhongyinggong", align: "right", offset: { x: 0, y: 0 } },
    "URM113": { type: "dot", x: 800, y: 965, cn: "小西沟", en: "شياۋشىگوۋ<br>Xiaoxigou", align: "right", offset: { x: 0, y: 0 } },
    "URM114": { type: "dot", x: 800, y: 914, cn: "铁路局", en: "تۆمۈر يول ئىدارىسى<br>Tieluju", align: "right", offset: { x: 0, y: 0 } },
    "URM115": { type: "dot", x: 800, y: 864, cn: "体育中心", en: "تەنتەربىيە مەركىزى<br>Sports Center", align: "right", offset: { x: 0, y: 0 } },
    "URM116": { type: "dot", x: 800, y: 812, cn: "植物园", en: "ئۆسۈملۈكلەر باغچىسى<br>Botanical Garden", align: "right", offset: { x: 0, y: 0 } },
    "URM117": { type: "dot", x: 800, y: 760, cn: "迎宾路口", en: "يىڭبىن يولى ئېغىزى<br>Yingbin Road Crossing", align: "right", offset: { x: 0, y: 0 } },
    "URM118": { type: "dot", x: 800, y: 708, cn: "三工", en: "سەنگۇڭ<br>Sangong", align: "right", offset: { x: 0, y: 0 } },
    "URM119": { type: "dot", x: 753, y: 680, cn: "宣仁墩", en: "شۈەنرېندۇن<br>Xuanrendun", align: "bottom", offset: { x: 0, y: 0 } },
    "URM120": { type: "dot", x: 700, y: 680, cn: "大地窝堡", en: "دادىۋوپۇ<br>Dadiwopu", align: "bottom", offset: { x: 0, y: 0 } },
    "URM121": {"type":"tsf","x":640,"y":680,"cn":"国际机场","en":"خەلقئارا ئايروپورتى<br>International Airport","align":"left","offset":{"x":-4,"y":0},"amenities":["airport"]},

    // ── 2号线一期北段（南门 → 华山街）────────────────────────────────────
    "URM202": { type: "dot", x: 890, y: 1342, cn: "中桥", en: "ئوتتۇرا كۆۋرۈك<br>Zhongqiao", align: "bottom", offset: { x: 0, y: 0 } },
    "URM203": { type: "dot", x: 839, y: 1312, cn: "碾子沟", en: "نيەنزىگوۋ<br>Nianzigou", align: "bottom-left", offset: { x: 0, y: 0 } },
    "URM204": { type: "dot", x: 798, y: 1272, cn: "南梁坡", en: "نەنلياڭپو<br>Nanliangpo", align: "bottom-left", offset: { x: 0, y: 0 } },
    "URM205": { type: "dot", x: 756, y: 1229, cn: "农业大学", en: "يېزا ئىگىلىك داشۆسى<br>Agricultural University", align: "bottom-left", offset: { x: 0, y: 0 } },
    "URM206": { type: "dot", x: 713, y: 1187, cn: "马料地", en: "مالياۋدى<br>Maliaodi", align: "bottom-left", offset: { x: 0, y: 0 } },
    "URM207": { type: "dot", x: 670, y: 1144, cn: "平川路", en: "پىڭچۇەن يولى<br>Pingchuan Road", align: "bottom-left", offset: { x: 0, y: 0 } },
    "URM208": { type: "dot", x: 630, y: 1103, cn: "九家湾", en: "جيۇجياۋەن<br>Jiujiawan", align: "bottom-left", offset: { x: 0, y: 0 } },
    "URM209": { type: "dot", x: 614, y: 1040, cn: "乌鲁木齐站", en: "ئۈرۈمچى پويىز ئىستانسىسى<br>Urumqi Railway Station", align: "left", offset: { x: 0, y: 0 } },
    "URM210": { type: "dot", x: 614, y: 988, cn: "华山街", en: "خۇاشەن كوچىسى<br>Huashan Street", align: "left", offset: { x: 0, y: 0 } },

    // ── 机场捷运（国际机场 → 国际机场北 → 国际机场东）────────────────────
    "URM221": {"type":"dot","x":673,"y":633,"cn":"国际机场北","en":"خەلقئارا ئايروپورتى شىمالى<br>North International Airport","align":"top","offset":{"x":0,"y":0},"amenities":["airport"]},
    "URM222": {"type":"no","x":725,"y":633,"cn":"国际机场东","en":"خەلقئارا ئايروپورتى شەرقى<br>East International Airport","align":"bottom","offset":{"x":0,"y":0},"amenities":["airport"]}
};
