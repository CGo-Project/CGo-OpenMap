/** CGo OpenMap - 迪拜 图例 */
const LEGEND_CONFIG = [
    { type: 'title', title: '迪拜地铁', subtitle: 'Dubai Metro', desc: '本图根据迪拜地铁线网示意图绘制，线路仅为示意。', marginTop: 8 },
    { type: 'grid', cols: 2, items: [
        { targets: ['DX-RED'], name: '红线' },
        { targets: ['DX-GRN'], name: '绿线' }
    ] }
];

window.LEGEND_CONFIG = LEGEND_CONFIG;
