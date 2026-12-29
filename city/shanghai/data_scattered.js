/**
 * CGo OpenMap - 上海示意图装饰物 (city/shanghai/data_scattered.js)
 *
 * 官方 D202512 版线网图在国铁车站、机场航站楼与磁浮线旁绘有徽标，
 * 位置与尺寸均取自原图（坐标为徽标中心）。
 * 机场 / 国铁圆环的描边压在原图裁切框边缘上：素材四周各外扩 0.7px，尺寸同步加 1.4px，
 * 图形本身大小与位置不变，圆环不再被裁掉半边。
 */

const SCATTERED_DATA = [
    {
        id: "airport-482_3-1444_4",
        file: "./city/shanghai/assets/icon-airport.svg",
        x: 270.09,
        y: 808.86,
        width: 21.75,
        height: 21.62,
        opacity: 1,
        zIndex: 5
    }, // 虹桥2号航站楼
    {
        id: "airport-610_2-1527_5",
        file: "./city/shanghai/assets/icon-airport.svg",
        x: 341.71,
        y: 855.4,
        width: 21.75,
        height: 21.62,
        opacity: 1,
        zIndex: 5
    }, // 虹桥1号航站楼
    {
        id: "airport-2534_2-2807_0",
        file: "./city/shanghai/assets/icon-airport.svg",
        x: 1419.15,
        y: 1571.92,
        width: 21.75,
        height: 21.62,
        opacity: 1,
        zIndex: 5
    }, // 浦东1号2号航站楼
    {
        id: "maglev-2037_3-1889_5",
        file: "./city/shanghai/assets/icon-maglev.svg",
        x: 1140.89,
        y: 1058.12,
        width: 19.68,
        height: 19.69,
        opacity: 1,
        zIndex: 5
    }, // 龙阳路磁浮
    {
        id: "railway-835_4-972_3",
        file: "./city/shanghai/assets/icon-railway.svg",
        x: 467.82,
        y: 544.49,
        width: 21.85,
        height: 21.85,
        opacity: 1,
        zIndex: 5
    }, // 上海西站
    {
        id: "railway-1299_4-1156_3",
        file: "./city/shanghai/assets/icon-railway.svg",
        x: 727.66,
        y: 647.53,
        width: 21.85,
        height: 21.85,
        opacity: 1,
        zIndex: 5
    }, // 上海火车站
    {
        id: "railway-388_7-1445_2",
        file: "./city/shanghai/assets/icon-railway.svg",
        x: 217.67,
        y: 809.31,
        width: 21.85,
        height: 21.85,
        opacity: 1,
        zIndex: 5
    }, // 虹桥火车站
    {
        id: "railway-853_4-2146_5",
        file: "./city/shanghai/assets/icon-railway.svg",
        x: 477.9,
        y: 1202.04,
        width: 21.85,
        height: 21.85,
        opacity: 1,
        zIndex: 5
    }, // 上海南站
];
