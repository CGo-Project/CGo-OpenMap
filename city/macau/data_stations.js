/**
 * CGo OpenMap - 澳門 车站数据库 (city/macau/data_stations.js)
 * 站名三语：中文 / 葡萄牙文 / 英文（第二行为葡文，用 <br> 分隔）
 */

const stationsData = {
    "MC01": { type: "dot", x: 96.5, y: 69.7, cn: "媽閣", en: "Barra<br>Barra", align: "top", offset: { x: 0, y: -2 } },
    "MC02": { type: "dot", x: 96.5, y: 176.5, cn: "海洋", en: "Oceano<br>Ocean", align: "left", offset: { x: -2, y: 0 } },
    "MC03": { type: "dot", x: 272.6, y: 176.5, cn: "氹仔碼頭", en: "Terminal Marítimo da Taipa<br>Taipa Ferry Terminal", align: "top", offset: { x: 0, y: -2 } },
    "MC04": { type: "dot", x: 135.1, y: 210.6, cn: "馬會", en: "Jockey Clube<br>Jockey Club", align: "top", offset: { x: 0, y: -2 } },
    "MC05": { "amenities": ["airport"], type: "dot", x: 272.6, y: 208.2, cn: "機場", en: "Aeroporto<br>Airport", align: "right", offset: { x: 2, y: 0 } },
    "MC06": { type: "dot", x: 171.0, y: 239.8, cn: "運動場", en: "Estádio<br>Stadium", align: "left", offset: { x: -2, y: 0 } },
    "MC07": { type: "dot", x: 272.6, y: 239.8, cn: "科大", en: "UCTM<br>MUST", align: "right", offset: { x: 2, y: 0 } },
    "MC08": { type: "dot", x: 171.0, y: 271.5, cn: "排角", en: "Pai Kok<br>Pai Kok", align: "left", offset: { x: -2, y: 0 } },
    "MC09": { type: "dot", x: 272.6, y: 271.5, cn: "路氹東", en: "Cotai Leste<br>Cotai East", align: "right", offset: { x: 2, y: 0 } },
    "MC10": { type: "dot", x: 171.0, y: 303.1, cn: "路氹西", en: "Cotai Oeste<br>Cotai West", align: "left", offset: { x: -2, y: 0 } },
    "MC11": { type: "dot", x: 272.6, y: 303.1, cn: "東亞運", en: "Jogos da Ásia Oriental<br>East Asian Games", align: "right", offset: { x: 2, y: 0 } },
    "MC12": { type: "tsf", x: 190.3, y: 331.0, cn: "蓮花", en: "Lótus<br>Lotus", align: "bottom", offset: { x: 0, y: 4 } },
    "MC13": { type: "tsf", x: 243.2, y: 325.6, cn: "協和醫院", en: "Hospital Union<br>Union Hospital", align: "bottom-right", offset: { x: 0, y: 0 } },
    "MC14": { type: "dot", x: 39.4, y: 336.8, cn: "橫琴", en: "Hengqin<br>Hengqin", align: "top", offset: { x: 0, y: -2 } },
    "MC15": { type: "dot", x: 190.2, y: 385.3, cn: "石排灣", en: "Seac Pai Van<br>Seac Pai Van", align: "bottom", offset: { x: 0, y: 2 } },
};
