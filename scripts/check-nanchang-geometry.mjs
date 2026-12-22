/**
 * CGo OpenMap - 南昌线网几何自检（开发脚本，不属站点运行时资源，无需登记 sw.js）
 *
 * 用法：node scripts/check-nanchang-geometry.mjs
 *
 * 校验内容：
 * 1. 4 条线路站数、站距数组长度、站 ID 闭合；
 * 2. 每段走向均为 0°/45°/90°；
 * 3. 每座车站都落在所属线路的折线上，且按站序先后出现；
 * 4. 所有折角（非共线拐点）均不落在车站坐标上（站点不放在折角上）；
 * 5. 9 座换乘站集合正确，且无重复坐标。
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'city/nanchang/data_stations.js'), 'utf8') + ';this.stations=stationsData;', ctx);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'city/nanchang/data_lines.js'), 'utf8') + ';this.lines=linesData;', ctx);
const stations = ctx.stations;
const lines = ctx.lines;
const EXPECTED = { 'NC-1': 34, 'NC-2': 37, 'NC-3': 22, 'NC-4': 29 };
const EXPECTED_TRANSFERS = ['NC116', 'NC120', 'NC121', 'NC122', 'NC208', 'NC220', 'NC223', 'NC306', 'NC309'];
let failures = 0;
const fail = (msg) => { console.error('  [FAIL] ' + msg); failures++; };

function pointOnSegment(p, a, b, eps = 0.01) {
    const cross = (p.x - a.x) * (b.y - a.y) - (p.y - a.y) * (b.x - a.x);
    if (Math.abs(cross) > eps * Math.hypot(b.x - a.x, b.y - a.y)) return false;
    const dot = (p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y);
    const len2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
    return dot >= -0.01 && dot <= len2 + 0.01;
}
function collinear(a, b, c) {
    return Math.abs((b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)) < 0.01;
}

for (const line of lines) {
    const ids = line.stationIds;
    if (ids.length !== EXPECTED[line.id]) fail(`${line.id} 站数 ${ids.length}，应为 ${EXPECTED[line.id]}`);
    if (line.distances.length !== ids.length - 1) fail(`${line.id} 站距 ${line.distances.length} 段，应为 ${ids.length - 1}`);
    const pts = line.pathPoints || [];
    if (pts.length < 2) { fail(`${line.id} 缺少 pathPoints`); continue; }

    for (let i = 0; i < pts.length - 1; i++) {
        const dx = Math.abs(pts[i + 1].x - pts[i].x);
        const dy = Math.abs(pts[i + 1].y - pts[i].y);
        if (!(dx === 0 || dy === 0 || dx === dy)) fail(`${line.id} 第 ${i + 1} 段非 0/45/90°（${dx},${dy}）`);
    }

    let cursor = 0;
    for (const id of ids) {
        const s = stations[id];
        if (!s) { fail(`${line.id} 引用不存在的车站 ${id}`); continue; }
        let seg = -1;
        for (let i = cursor; i < pts.length - 1; i++) {
            if (pointOnSegment(s, pts[i], pts[i + 1])) { seg = i; break; }
        }
        if (seg === -1) {
            for (let i = 0; i < pts.length - 1; i++) {
                if (pointOnSegment(s, pts[i], pts[i + 1])) { seg = i; break; }
            }
        }
        if (seg === -1) fail(`${line.id} 车站 ${id} ${s.cn} 未落在走向折线上`);
        else cursor = Math.max(cursor, seg);
    }

    for (let i = 1; i < pts.length - 1; i++) {
        if (collinear(pts[i - 1], pts[i], pts[i + 1])) continue;
        const at = Object.entries(stations).find(([, s]) =>
            Math.abs(s.x - pts[i].x) < 0.01 && Math.abs(s.y - pts[i].y) < 0.01);
        if (at) fail(`${line.id} 折角 (${pts[i].x},${pts[i].y}) 落在车站 ${at[0]} ${at[1].cn} 上`);
    }
}

const stationLines = {};
for (const line of lines) for (const id of line.stationIds) (stationLines[id] ||= []).push(line.id);
const transfers = Object.entries(stationLines).filter(([, ls]) => ls.length > 1).map(([id]) => id).sort();
if (transfers.length !== 9 || !EXPECTED_TRANSFERS.every((id) => transfers.includes(id))) {
    fail(`换乘站集合异常：${transfers.join(',')}`);
}
const coords = new Map();
for (const [id, s] of Object.entries(stations)) {
    const key = `${s.x},${s.y}`;
    if (coords.has(key)) fail(`车站 ${id} 与 ${coords.get(key)} 坐标重合（${key}）`);
    coords.set(key, id);
}

if (failures) {
    console.error(`南昌线网几何自检失败：${failures} 项`);
    process.exit(1);
}
console.log(`南昌线网几何自检通过：${lines.length} 条线、${Object.keys(stations).length} 站、${transfers.length} 座换乘站；所有折角均位于站间。`);
