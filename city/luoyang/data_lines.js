/**
 * CGo OpenMap - 洛阳 线路数据库 (city/luoyang/data_lines.js)
 */

const LINE_META = {
    "LO-1": { svg: "icon@01.svg", company: "洛阳市轨道交通集团有限责任公司" },
    "LO-2": { svg: "icon@02.svg", company: "洛阳市轨道交通集团有限责任公司" },
};

const linesData = [
    {
        id: "LO-1",
        name: "1号线",
        color: "#C4608C",
        svg: "icon@01.svg",
        svgclr: "#C4608C",
        svgtext: "#ffffff",
        company: "洛阳市轨道交通集团有限责任公司",
        stationIds: ["LO01", "LO02", "LO03", "LO04", "LO05", "LO06", "LO07", "LO08", "LO09", "LO10", "LO11", "LO12", "LO13", "LO14", "LO15", "LO16", "LO17", "LO18", "LO19"],
        distances: ["??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??"],
        pathPoints: [{x:180.0,y:180.0}, {x:477.0,y:477.0}, {x:561.8,y:392.1}, {x:1101.8,y:392.1}]
    },
    {
        id: "LO-2",
        name: "2号线",
        color: "#6FBA2C",
        svg: "icon@02.svg",
        svgclr: "#6FBA2C",
        svgtext: "#ffffff",
        company: "洛阳市轨道交通集团有限责任公司",
        stationIds: ["LO20", "LO21", "LO22", "LO23", "LO24", "LO10", "LO25", "LO26", "LO27", "LO28", "LO29", "LO30", "LO31", "LO32", "LO33"],
        distances: ["??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??", "??"],
        pathPoints: [{x:443.8,y:152.1}, {x:561.8,y:152.1}, {x:561.8,y:392.1}, {x:689.1,y:519.45}, {x:625,y:583}, {x:689.1,y:646.59}, {x:689.1,y:784.3}, {x:749.1,y:784.3}]
    },
];
