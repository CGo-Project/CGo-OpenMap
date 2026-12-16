/**
 * CGo OpenMap - 乌鲁木齐轨道交通 图例配置 (city/urumqi/data_legend.js)
 */

const LEGEND_CONFIG = [
    { type: 'title', title: '乌鲁木齐轨道交通', subtitle: 'Urumqi Rail Transit', marginTop: 8 },
    { type: 'grid', cols: 2, items: [
        { targets: ['URM1'], name: '1号线' },
        { targets: ['URM2'], name: '2号线' },
        { targets: ['URM-APM'], name: '机场捷运' },
    ] }
];

window.LEGEND_CONFIG = LEGEND_CONFIG;
