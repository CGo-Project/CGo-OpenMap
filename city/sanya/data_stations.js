/**
 * CGo OpenMap - 三亚 车站数据库 (city/sanya/data_stations.js)
 * 有轨电车 1 号线（站名三语：中文 / 英文 / 俄文，第二行为英文、第三行为俄文，用 <br> 分隔）
 * 三乐旅游铁路（中英双语，源图直接提取）
 */

const stationsData = {
    "SY01": { type: "dot", x: 723.5, y: 238.0, cn: "三亚火车站", en: "Sanya Railway Station<br>Железнодорожный вокзал Санья", align: "bottom", offset: { x: 0, y: 2 } },
    "SY02": { type: "dot", x: 651.4, y: 278.2, cn: "育秀路", en: "Yuxiu Rd.<br>улица Юйсю", align: "left", offset: { x: -2, y: 0 } },
    "SY03": { type: "dot", x: 651.4, y: 350.3, cn: "凤凰路", en: "Fenghuang Rd.<br>улица Фэнхуан", align: "left", offset: { x: -2, y: 0 } },
    "SY04": { type: "dot", x: 690.1, y: 429.1, cn: "水城路", en: "Shuicheng Rd.<br>улица Шуйчэн", align: "top-right", offset: { x: -2, y: 2 } },
    "SY05": { type: "dot", x: 717.6, y: 494.1, cn: "三亚河东路", en: "Sanyahe Rd. East<br>улица Саньяхэдун", align: "bottom-right", offset: { x: -2, y: -2 } },
    "SY06": { type: "dot", x: 646.1, y: 565.7, cn: "解放路", en: "Jiefang Rd.<br>улица Цзефан", align: "top-left", offset: { x: 2, y: 2 } },
    "SY07": { type: "dot", x: 628.9, y: 607.3, cn: "金鸡岭街", en: "Jinjiling St.<br>улица Цзиньцзилин", align: "left", offset: { x: -2, y: 0 } },
    "SY08": { type: "dot", x: 628.9, y: 645.0, cn: "友谊街", en: "Youyi St.<br>улица Юи", align: "right", offset: { x: 2, y: 0 } },
    "SY09": { type: "dot", x: 628.9, y: 682.6, cn: "迎宾路", en: "Yingbin Rd.<br>улица Инбинь", align: "left", offset: { x: -2, y: 0 } },
    "SY10": { type: "dot", x: 628.9, y: 720.3, cn: "吉祥街", en: "Jixiang St.<br>улица Цзисян", align: "right", offset: { x: 2, y: 0 } },
    "SY11": { type: "dot", x: 628.9, y: 758.0, cn: "团结街", en: "Tuanjie St.<br>улица Туаньцзе", align: "left", offset: { x: -2, y: 0 } },
    "SY12": { type: "dot", x: 628.9, y: 795.7, cn: "新风街", en: "Xinfeng St.<br>улица Синьфэн", align: "right", offset: { x: 2, y: 0 } },
    "SY13": { type: "dot", x: 628.9, y: 833.4, cn: "光明街", en: "Guangming St.<br>улица Гуанмин", align: "left", offset: { x: -2, y: 0 } },
    "SY14": { type: "no", x: 628.9, y: 871.1, cn: "跃进街", en: "Yuejin St.<br>улица Юэцзинь", align: "right", offset: { x: 2, y: 0 } },
    "SY15": { type: "no", x: 628.9, y: 908.8, cn: "建港路", en: "Jiangang Rd.<br>улица Цзяньган", align: "bottom", offset: { x: 0, y: 0 } },
    "SL01": { type: "rdot", x: 723.5, y: 224.0, cn: "三亚", en: "Sanya", align: "top", offset: { x: 0, y: -2 } },
    "SL02": {"type":"rdot","x":417.6,"y":224,"cn":"凤凰机场","en":"Fenghuang Jichang","align":"top","offset":{"x":0,"y":-2},"amenities":["airport"]},
    "SL03": { type: "rdot", x: 352.5, y: 202.6, cn: "天涯海角", en: "Tianya Haijiao", align: "bottom-left", offset: { x: 2, y: -2 } },
    "SL04": { type: "no", x: 303.9, y: 154.0, cn: "红塘湾", en: "Hongtangwan", align: "top-right", offset: { x: -2, y: 2 } },
    "SL05": { type: "rdot", x: 236.4, y: 133.1, cn: "南山北", en: "Nanshanbei", align: "top", offset: { x: 0, y: -2 } },
    "SL06": { type: "rdot", x: 138.5, y: 133.1, cn: "崖州湾", en: "Yazhouwan", align: "top", offset: { x: 0, y: -2 } },
    "SL08": { type: "rdot", x: 40.6, y: 133.1, cn: "崖州", en: "Yazhou", align: "top", offset: { x: 0, y: -2 } },
};
