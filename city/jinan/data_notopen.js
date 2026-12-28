/**
 * 济南轨道交通 未开通区段 (city/jinan/data_notopen.js)
 *
 * 6号线 北坦—山东大学 区段暂未开通（编辑器对应线段标记为“未开通虚线”，但导出时未带上该段）。
 * 这里按编辑器画布的观感补回：先用背景色遮罩盖住 data_lines.js 的实线，再叠画灰色虚线。
 * 折线取 6 号线 y=1293 的直线段，自北坦（x=844）至山东大学（x=1003.2），途经大明湖、老东门、东仓。
 */

const NOT_OPEN_LINES = [
    {
        name: "6号线 北坦—山东大学（未开通，遮罩）",
        points: [{ x: 844, y: 1293 }, { x: 1003.2, y: 1293 }],
        style: { color: "var(--map-bg)", width: "11", opacity: 1, dashArray: "none" }
    },
    {
        name: "6号线 北坦—山东大学（未开通虚线）",
        points: [{ x: 844, y: 1293 }, { x: 1003.2, y: 1293 }],
        style: { color: "#94a3b8", width: "3.4", opacity: 1, dashArray: "6,6" }
    }
];
