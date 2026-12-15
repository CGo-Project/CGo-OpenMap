#!/usr/bin/env node
/**
 * 生成首页世界地图的一级行政区（省/州）界线数据：
 *   - core/portal-map-admin1-data.js
 *
 * 数据源：
 *   - Natural Earth 10m Admin 1 States/Provinces Lines（公有领域）：全球省/州界线
 *     包含美国 51 个州级单位、日本 47 个都道府县等；
 *   - DataV.GeoAtlas（阿里云）中国省级行政区划（100000_full.json）：
 *     中国省级共享边去重（不使用其外轮廓，避免与底图国界/海岸线重复）。
 *
 * 处理流程：沿西经 30° 剪开 → 共享边去重 → 串接折线 → RDP 简化 → 相对路径编码。
 * 中国省级界线来自 DataV（含台湾省、港澳），Natural Earth 的中国 admin1 界线不重复绘制。
 *
 * 用法：
 *   node scripts/build-map-admin.mjs [输出 admin1 文件]
 * 默认从 .tmp-map/ 读取缓存并输出到 core/。缺少缓存文件时尝试联网下载。
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = join(root, '.tmp-map');
const OUT1 = process.argv[2] || join(root, 'core', 'portal-map-admin1-data.js');
const MAP = { width: 1000, height: 586, minLat: -58, maxLat: 80, cutLng: -30 };
const SIMPLIFY_TOLERANCE = 0.5; // 与底图 Natural Earth 110m 相当的简化级别（地图坐标单位，约 0.18°）
const NE_BASE = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';
const DATAV_BASE = 'https://geo.datav.aliyun.com/areas_v3/bound/';

function mercY(lat) {
    const clamped = Math.max(-85.05112878, Math.min(85.05112878, lat));
    const rad = clamped * Math.PI / 180;
    return Math.log(Math.tan(Math.PI / 4 + rad / 2));
}
const Y_TOP = mercY(MAP.maxLat);
const Y_BOTTOM = mercY(MAP.minLat);
function wrapLng(lng) {
    return ((lng - MAP.cutLng) % 360 + 360) % 360;
}
function project(lng, lat) {
    return [
        wrapLng(lng) / 360 * MAP.width,
        (Y_TOP - mercY(lat)) / (Y_TOP - Y_BOTTOM) * MAP.height
    ];
}

async function loadCachedJson(cachePath, url) {
    if (existsSync(cachePath)) {
        return JSON.parse(readFileSync(cachePath, 'utf8'));
    }
    console.log('下载', url);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`下载失败 ${res.status}: ${url}`);
    const text = await res.text();
    mkdirSync(dirname(cachePath), { recursive: true });
    writeFileSync(cachePath, text);
    return JSON.parse(text);
}

// ---------------------------------------------------------------
// 边去重与折线串接
// ---------------------------------------------------------------
const Q = 10000;
const vertexKey = (p) => `${Math.round(p[0] * Q)},${Math.round(p[1] * Q)}`;
function addEdge(counts, pA, pB) {
    const ka = vertexKey(pA);
    const kb = vertexKey(pB);
    if (ka === kb) return;
    const ek = ka < kb ? `${ka}|${kb}` : `${kb}|${ka}`;
    counts.set(ek, (counts.get(ek) || 0) + 1);
}

function addRingEdges(counts, ring) {
    let prev = null;
    let prevW = null;
    for (const coord of ring) {
        const lng = coord[0];
        const lat = coord[1];
        const wlng = wrapLng(lng);
        if (prev && Math.abs(wlng - prevW) > 180) prev = null;
        const p = project(lng, lat);
        if (prev) addEdge(counts, prev, p);
        prev = p;
        prevW = wlng;
    }
}

function addGeometryRingEdges(counts, geometry) {
    if (!geometry) return;
    if (geometry.type === 'Polygon') {
        geometry.coordinates.forEach(ring => addRingEdges(counts, ring));
    } else if (geometry.type === 'MultiPolygon') {
        geometry.coordinates.forEach(polygon => polygon.forEach(ring => addRingEdges(counts, ring)));
    }
}

function addLineEdges(counts, line) {
    let prev = null;
    let prevW = null;
    for (const coord of line) {
        const lng = coord[0];
        const lat = coord[1];
        const wlng = wrapLng(lng);
        if (prev && Math.abs(wlng - prevW) > 180) prev = null;
        const p = project(lng, lat);
        if (prev) addEdge(counts, prev, p);
        prev = p;
        prevW = wlng;
    }
}

function chainEdges(counts, minCount) {
    const adj = new Map();
    for (const [ek, count] of counts) {
        if (count < minCount) continue;
        const [a, b] = ek.split('|');
        if (!adj.has(a)) adj.set(a, []);
        if (!adj.has(b)) adj.set(b, []);
        adj.get(a).push(b);
        adj.get(b).push(a);
    }
    const visited = new Set();
    const lines = [];
    const edgeKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
    const toPoint = (key) => {
        const [x, y] = key.split(',');
        return [Number(x) / Q, Number(y) / Q];
    };

    const walk = (start, next) => {
        const lineKeys = [start];
        let prev = start;
        let cur = next;
        visited.add(edgeKey(start, next));
        while (true) {
            lineKeys.push(cur);
            const neighbors = adj.get(cur) || [];
            if (neighbors.length !== 2) break;
            let nxt = null;
            for (const nb of neighbors) {
                if (!visited.has(edgeKey(cur, nb))) {
                    nxt = nb;
                    break;
                }
            }
            if (!nxt) break;
            visited.add(edgeKey(cur, nxt));
            prev = cur;
            cur = nxt;
        }
        return lineKeys.map(toPoint);
    };

    for (const [start, neighbors] of adj) {
        if (neighbors.length === 2) continue;
        for (const nb of neighbors) {
            if (visited.has(edgeKey(start, nb))) continue;
            lines.push(walk(start, nb));
        }
    }
    for (const [start, neighbors] of adj) {
        for (const nb of neighbors) {
            if (visited.has(edgeKey(start, nb))) continue;
            lines.push(walk(start, nb));
        }
    }
    return lines;
}

// ---------------------------------------------------------------
// RDP 简化与路径编码
// ---------------------------------------------------------------
function rdp(points, tolerance) {
    if (points.length < 3) return points;
    const keep = new Uint8Array(points.length);
    keep[0] = 1;
    keep[points.length - 1] = 1;
    const stack = [[0, points.length - 1]];
    const tolSq = tolerance * tolerance;
    while (stack.length) {
        const [a, b] = stack.pop();
        if (b <= a + 1) continue;
        const x1 = points[a][0], y1 = points[a][1];
        const x2 = points[b][0], y2 = points[b][1];
        const dx = x2 - x1, dy = y2 - y1;
        const lenSq = dx * dx + dy * dy;
        let maxDist = -1;
        let index = -1;
        for (let i = a + 1; i < b; i++) {
            const px = points[i][0], py = points[i][1];
            let d;
            if (lenSq === 0) {
                d = (px - x1) * (px - x1) + (py - y1) * (py - y1);
            } else {
                let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
                t = t < 0 ? 0 : t > 1 ? 1 : t;
                const qx = x1 + t * dx, qy = y1 + t * dy;
                d = (px - qx) * (px - qx) + (py - qy) * (py - qy);
            }
            if (d > maxDist) {
                maxDist = d;
                index = i;
            }
        }
        if (maxDist > tolSq) {
            keep[index] = 1;
            stack.push([a, index]);
            stack.push([index, b]);
        }
    }
    const out = [];
    for (let i = 0; i < points.length; i++) {
        if (keep[i]) out.push(points[i]);
    }
    return out;
}

function fmtTenths(v) {
    const s = (v / 10).toFixed(1);
    return s.endsWith('.0') ? s.slice(0, -2) : s;
}

function encodePolylines(lines, precision = 1) {
    const scale = Math.pow(10, precision);
    const parts = [];
    for (const line of lines) {
        if (!line || line.length < 2) continue;
        let px = Math.round(line[0][0] * scale);
        let py = Math.round(line[0][1] * scale);
        let body = '';
        let hasSegment = false;
        for (let i = 1; i < line.length; i++) {
            const x = Math.round(line[i][0] * scale);
            const y = Math.round(line[i][1] * scale);
            if (x === px && y === py) continue;
            const dx = x - px;
            const dy = y - py;
            body += `l${fmtTenths(dx)} ${fmtTenths(dy)}`;
            px = x;
            py = y;
            hasSegment = true;
        }
        if (hasSegment) {
            parts.push(`M${fmtTenths(Math.round(line[0][0] * scale))} ${fmtTenths(Math.round(line[0][1] * scale))}${body}`);
        }
    }
    return parts.join('');
}

function buildPath(lines) {
    const simplified = lines.map(line => rdp(line, SIMPLIFY_TOLERANCE));
    return encodePolylines(simplified, 1);
}

// ---------------------------------------------------------------
// 数据加载
// ---------------------------------------------------------------
async function loadChinaProvinces() {
    const datavDir = join(CACHE, 'datav');
    const chinaUrl = DATAV_BASE + '100000_full.json';
    const china = await loadCachedJson(join(datavDir, '100000_full.json'), chinaUrl);
    const provinces = china.features.filter(f => Number.isInteger(f.properties && f.properties.adcode));
    return { china, provinces };
}

async function main() {
    // 1) Natural Earth admin1 lines（排除中国，中国省级改用 DataV）
    const neAdmin1 = await loadCachedJson(
        join(CACHE, 'ne_10m_admin_1_states_provinces_lines.geojson'),
        NE_BASE + 'ne_10m_admin_1_states_provinces_lines.geojson'
    );
    const admin1Edges = new Map();
    for (const feature of neAdmin1.features) {
        const props = feature.properties || {};
        if (props.ADM0_A3 === 'CHN') continue;
        const geometry = feature.geometry;
        if (!geometry) continue;
        const lines = geometry.type === 'LineString'
            ? [geometry.coordinates]
            : geometry.type === 'MultiLineString'
                ? geometry.coordinates
                : [];
        lines.forEach(line => addLineEdges(admin1Edges, line));
    }
    const globalAdmin1Lines = chainEdges(admin1Edges, 1);
    const admin1Path = buildPath(globalAdmin1Lines);

    // 2) 中国省级界线（DataV，取相邻省份共享边）
    const { provinces } = await loadChinaProvinces();
    const provinceEdges = new Map();
    provinces.forEach(f => addGeometryRingEdges(provinceEdges, f.geometry));
    const chinaProvinceLines = chainEdges(provinceEdges, 2);
    const chinaProvincePath = buildPath(chinaProvinceLines);

    const admin1 = admin1Path + chinaProvincePath;

    const header1 = `/**
 * CGo OpenMap - 首页世界地图省/州界线数据 (Portal Map Admin 1)
 * 数据源：Natural Earth 10m Admin 1 Lines + DataV.GeoAtlas 中国省级界线。
 * 投影与 core/portal-map-data.js 一致：Web Mercator，沿 30°W 剪开；仅含内部界线。
 * 本文件由 scripts/build-map-admin.mjs 生成，请勿手工编辑。
 */
`;
    const out1 = `${header1}(function () {\n    'use strict';\n    window.PORTAL_MAP_ADMIN1 = ${JSON.stringify(admin1)};\n})();\n`;
    writeFileSync(OUT1, out1, 'utf8');
    console.log(`已生成 ${OUT1}（${(Buffer.byteLength(out1) / 1024).toFixed(1)} KB，折线 ${globalAdmin1Lines.length + chinaProvinceLines.length} 条）`);
    console.log(`中国省级行政区 ${provinces.length} 个`);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
