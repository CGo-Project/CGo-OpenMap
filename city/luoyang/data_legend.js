/** CGo OpenMap - 洛阳 图例 */
const LEGEND_CONFIG = [
    { type: 'title', title: '洛阳轨道交通', subtitle: 'Luoyang Rail Transit', marginTop: 8 },
    { type: 'grid', cols: 2, items: [
        { targets: ['LO-1'], name: '1号线' },
        { targets: ['LO-2'], name: '2号线' }
    ] }
];
window.LEGEND_CONFIG = LEGEND_CONFIG;
