/** CGo OpenMap - 太原 图例 */
const LEGEND_CONFIG = [
    { type: 'title', title: '太原地铁', subtitle: 'Taiyuan Metro', desc: '本图经过变形处理，线路仅为示意。', marginTop: 8 },
    { type: 'grid', cols: 2, items: [
        { targets: ['TY-1'], name: '1号线' },
        { targets: ['TY-2'], name: '2号线' }
    ] }
];
window.LEGEND_CONFIG = LEGEND_CONFIG;
