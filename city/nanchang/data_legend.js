/** CGo OpenMap - 南昌 图例 */
const LEGEND_CONFIG = [
    { type: 'title', title: '南昌轨道交通', subtitle: 'Nanchang Rail Transit', desc: '4 条运营线路 · 113 座车站 · 9 座换乘站', marginTop: 8 },
    { type: 'grid', cols: 2, items: [
        { targets: ['NC-1'], name: '1号线' },
        { targets: ['NC-2'], name: '2号线' },
        { targets: ['NC-3'], name: '3号线' },
        { targets: ['NC-4'], name: '4号线' }
    ] },
    { type: 'title', title: '数据说明', subtitle: 'Notes', marginTop: 12, items: [
        { text: '1、2 号线延长线于 2025 年 6 月 28 日开通，全网运营里程 160.2 千米' },
        { text: '站距暂未取得可靠逐站官方里程，以 "??" 占位待核' }
    ] }
];

window.LEGEND_CONFIG = LEGEND_CONFIG;
