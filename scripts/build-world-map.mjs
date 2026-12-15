#!/usr/bin/env node
/**
 * 生成首页墨卡托投影矢量世界地图数据 (core/portal-map-data.js)
 *
 * 数据源：Natural Earth 1:110m（公有领域），经 world-atlas 打包为 TopoJSON：
 *   - land-110m.json     陆地轮廓（填充）
 *   - countries-110m.json 国界线（描边，排除南极洲）
 *
 * 用法：
 *   node scripts/build-world-map.mjs <land-110m.json> <countries-110m.json> [输出路径]
 * 未提供本地文件时尝试从 jsDelivr 下载（需可联网），否则使用临时目录中已下载的文件。
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TMP_DIR = join(root, '.tmp-map');
const OUT = process.argv[4] || join(root, 'core', 'portal-map-data.js');

// 投影与视口（Web Mercator，裁去南极洲与极北地区，覆盖全部已收录城市）
// 经度沿西经 30°（大西洋）剪开：地图从 30°W 向东展开至 30°W，
// 欧非位于左侧、亚洲居中、美洲位于右侧。
const MAP = {
    width: 1000,
    height: 586,
    minLat: -58,
    maxLat: 80,
    cutLng: -30
};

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
    const x = wrapLng(lng) / 360 * MAP.width;
    const y = (Y_TOP - mercY(lat)) / (Y_TOP - Y_BOTTOM) * MAP.height;
    return [x, y];
}

async function loadJson(localPath, url) {
    if (localPath && existsSync(localPath)) {
        return JSON.parse(readFileSync(localPath, 'utf8'));
    }
    const target = join(TMP_DIR, url.split('/').pop());
    if (existsSync(target)) return JSON.parse(readFileSync(target, 'utf8'));
    console.log('下载', url);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`下载失败 ${res.status}: ${url}`);
    const text = await res.text();
    mkdirSync(TMP_DIR, { recursive: true });
    writeFileSync(target, text);
    return JSON.parse(text);
}

function decodeTopology(topo) {
    const transform = topo.transform;
    const arcs = topo.arcs.map((arc) => {
        let x = 0, y = 0;
        return arc.map(([dx, dy]) => {
            x += dx; y += dy;
            if (transform) {
                return [x * transform.scale[0] + transform.translate[0], y * transform.scale[1] + transform.translate[1]];
            }
            return [x, y];
        });
    });
    const arcCache = new Map();
    const getArc = (index) => {
        if (arcCache.has(index)) return arcCache.get(index);
        const reverse = index < 0;
        const arc = arcs[reverse ? ~index : index];
        const pts = reverse ? [...arc].reverse() : arc;
        arcCache.set(index, pts);
        return pts;
    };
    const ringPoints = (arcIndexes) => {
        const pts = [];
        arcIndexes.forEach((index) => {
            const arc = getArc(index);
            arc.forEach((p, i) => {
                if (i === 0 && pts.length > 0) return; // 去掉相邻 arc 的重复连接点
                pts.push(p);
            });
        });
        return pts;
    };
    const collectRings = (geometry) => {
        const rings = [];
        if (!geometry) return rings;
        if (geometry.type === 'Polygon') {
            geometry.arcs.forEach((ring) => rings.push(ringPoints(ring)));
        } else if (geometry.type === 'MultiPolygon') {
            geometry.arcs.forEach((polygon) => polygon.forEach((ring) => rings.push(ringPoints(ring))));
        }
        return rings;
    };
    return { collectRings, objects: topo.objects };
}

function fmt(n) {
    const r = Math.round(n * 10) / 10;
    return Object.is(r, -0) ? '0' : String(r);
}

function ringToPath(ring) {
    if (!ring || ring.length < 3) return '';
    // 去掉相邻重复点；环在剪开经线（西经 30°）处断开并各自闭合，
    // 否则会在地图上拉出横贯全图的假连线（如格陵兰岛、斐济、楚科奇半岛）。
    let out = '';
    let prevX = null, prevY = null;
    let prevWLng = null;
    let started = false;
    for (let i = 0; i < ring.length; i++) {
        const [lng, lat] = ring[i];
        const wLng = wrapLng(lng);
        if (started && Math.abs(wLng - prevWLng) > 180) {
            out += 'Z';
            started = false;
        }
        const [px, py] = project(lng, lat);
        const x = Math.round(px * 10) / 10;
        const y = Math.round(py * 10) / 10;
        if (started && x === prevX && y === prevY) {
            prevWLng = wLng;
            continue;
        }
        if (!started) {
            out += `M${fmt(x)} ${fmt(y)}`;
            started = true;
        } else {
            out += `l${fmt(x - prevX)} ${fmt(y - prevY)}`;
        }
        prevX = x; prevY = y;
        prevWLng = wLng;
    }
    return started ? out + 'Z' : '';
}

function ringArea(ring) {
    let area = 0;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        area += (ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1]);
    }
    return Math.abs(area / 2);
}

async function main() {
    const landTopo = await loadJson(process.argv[2], 'https://cdn.jsdelivr.net/npm/world-atlas@2/land-110m.json');
    const countriesTopo = await loadJson(process.argv[3], 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json');

    const land = decodeTopology(landTopo);
    const landRings = [];
    land.objects.land.geometries.forEach((g) => {
        land.collectRings(g).forEach((ring) => landRings.push(ring));
    });

    // 陆地填充：丢弃面积极小的碎岛（110m 下小于约 0.004 平方度的碎点）
    const landPath = landRings
        .filter((ring) => ringArea(ring) > 0.0015)
        .map(ringToPath)
        .filter(Boolean)
        .join('');

    const countries = decodeTopology(countriesTopo);
    const borderPaths = [];
    countries.objects.countries.geometries.forEach((g) => {
        const name = (g.properties && g.properties.name) || '';
        const id = String(g.id || '');
        if (name === 'Antarctica' || id === '010') return;
        countries.collectRings(g).forEach((ring) => {
            if (ringArea(ring) < 0.0006) return;
            const d = ringToPath(ring);
            if (d) borderPaths.push(d);
        });
    });
    const bordersPath = borderPaths.join('');

    const output = `/**
 * CGo OpenMap - 首页墨卡托投影矢量世界地图数据 (Portal Map Data)
 * 数据源：Natural Earth 1:110m（公有领域），经 scripts/build-world-map.mjs 预投影生成。
 * 投影：Web Mercator；视口 ${MAP.width}×${MAP.height}；纬度范围 ${MAP.minLat}° ~ ${MAP.maxLat}°（裁去南极洲与极北地区）。
 * 经度：沿 ${Math.abs(MAP.cutLng)}°W（大西洋）剪开，从 30°W 向东展开 360°，美洲位于右侧。
 * 本文件为纯静态数据，请勿手工编辑。
 */
(function () {
    'use strict';
    window.PORTAL_WORLD_MAP = {
        width: ${MAP.width},
        height: ${MAP.height},
        minLat: ${MAP.minLat},
        maxLat: ${MAP.maxLat},
        cutLng: ${MAP.cutLng},
        land: ${JSON.stringify(landPath)},
        borders: ${JSON.stringify(bordersPath)}
    };
})();
`;
    writeFileSync(OUT, output, 'utf8');
    console.log(`已生成 ${OUT}（${(Buffer.byteLength(output) / 1024).toFixed(1)} KB）`);
    console.log(`陆地路径 ${landPath.length} 字节，国界路径 ${bordersPath.length} 字节`);
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
