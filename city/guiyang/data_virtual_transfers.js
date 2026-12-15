/**
 * CGo OpenMap - 贵阳 站外换乘 (city/guiyang/data_virtual_transfers.js)
 * 轨道换乘贵阳环线铁路站，以及 1 号线贵阳火车站与环线贵阳站的
 * “三亚站”式相邻换乘：两站分别落点，以虚拟换乘连接线相连。
 */

const VIRTUAL_FREE_TRANSFER_MAP = {};
const VIRTUAL_TRANSFER_MAP = {
    "GY103": ["GYL15"],
    "GYL15": ["GY103"],
    "GY111": ["GYL18"],
    "GYL18": ["GY111"],
    "GY119": ["GYL19"],
    "GYL19": ["GY119"],
    "GY227": ["GYL02"],
    "GYL02": ["GY227"],
    "GYS102": ["GYL11"],
    "GYL11": ["GYS102"]
};

const VIRTUAL_FREE_CONNECT_LINES = [];

const VIRTUAL_CONNECT_LINES = [
    { from: "GY103", to: "GYL15", offsetFrom: { x: 0, y: 0 }, offsetTo: { x: 0, y: 0 } },
    { from: "GY111", to: "GYL18", offsetFrom: { x: 0, y: 0 }, offsetTo: { x: 0, y: 0 } },
    { from: "GY119", to: "GYL19", offsetFrom: { x: 0, y: 0 }, offsetTo: { x: 0, y: 0 } },
    { from: "GY227", to: "GYL02", offsetFrom: { x: 0, y: 0 }, offsetTo: { x: 0, y: 0 } },
    { from: "GYS102", to: "GYL11", offsetFrom: { x: 0, y: 0 }, offsetTo: { x: 0, y: 0 } }
];
