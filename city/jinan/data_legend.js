/* CGo OpenMap City Pack: jinan (济南) */

const LEGEND_CONFIG = [
    {
        type: "title",
        title: "城市轨道交通",
        subtitle: "Urban Rail Transit"
    },
    {
        type: "grid",
        cols: 2,
        items: [
            { targets: ["JN-1"], name: "1号线" },
            { targets: ["JN-2"], name: "2号线" },
            { targets: ["JN-3"], name: "3号线" },
            { targets: ["JN-4"], name: "4号线" },
            { targets: ["JN-6"], name: "6号线" },
            { targets: ["JN-8"], name: "8号线" }
        ]
    },
    {
        type: "title",
        title: "市域与云巴",
        subtitle: "Regional / Yunba"
    },
    {
        type: "grid",
        cols: 2,
        items: [
            { targets: ["JN-JY"], name: "济阳线" },
            { targets: ["JN-YB"], name: "云巴1号线" }
        ]
    }
];

window.LEGEND_CONFIG = LEGEND_CONFIG;
