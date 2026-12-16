/** CGo OpenMap - 贵阳图例 */
const LEGEND_CONFIG = [
    { type: 'title', title: '贵阳轨道交通', subtitle: 'Guiyang Rail Transit', desc: '本图按用户提供的线网示意重绘，线路仅为示意。', marginTop: 8 },
    { type: 'grid', cols: 2, items: [
        { targets: ['GY-1'], name: '1号线' },
        { targets: ['GY-2'], name: '2号线' },
        { targets: ['GY-3'], name: '3号线' },
        { targets: ['GY-S1'], name: 'S1线' }
    ] },
    { type: 'title', title: '铁路', subtitle: 'Railway', marginTop: 12 },
    { type: 'grid', cols: 1, items: [
        { targets: ['GYL'], name: '贵阳环线' }
    ] }
];
window.LEGEND_CONFIG = LEGEND_CONFIG;
