/**
 * CGo OpenMap - 红河轨道交通 图例配置 (city/honghe/data_legend.js)
 */

const LEGEND_CONFIG = [
    {
        type: 'title',
        title: '红河轨道交通',
        subtitle: 'Honghe Rail Transit',
        desc: '红河有轨电车暂停运营',
        marginTop: 8
    },
    { type: 'grid', cols: 1, items: [
        { targets: ['HHKY'], name: '开远米轨观光小火车' },
        { targets: ['HHM1'], name: '红河有轨电车' },
    ] }
];

window.LEGEND_CONFIG = LEGEND_CONFIG;
