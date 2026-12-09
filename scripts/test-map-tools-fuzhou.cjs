'use strict';
// Real-city regression: city fare policy -> planner -> computeValues -> production IDW/blur/sampler.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const geometry = require('../core/path-geometry.js');
const routing = require('../core/line-routing.js');
const EPSILON = 1e-6;
let checks = 0;
function ok(condition, message) { assert.ok(condition, message); checks++; }
function close(actual, expected, message) {
    ok(Number.isFinite(actual) && Math.abs(actual - expected) <= EPSILON,
        `${message}: expected ${expected}, got ${actual} (tolerance ${EPSILON})`);
}
const read = file => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const host = { insertBefore() {}, getBoundingClientRect() {
    return { left: 0, top: 0, width: this.clientWidth, height: this.clientHeight };
} };
const canvas = { style: {}, parentElement: host };
const document = { readyState: 'loading', currentScript: null,
    getElementById: id => id === 'map-content' ? host : id === 'cgo-map-tools-canvas' ? canvas : null,
    addEventListener() {}, querySelectorAll: () => [] };
const window = { CGoLineRouting: routing, CGoPathGeometry: geometry };
const context = vm.createContext({ window, document, console, MutationObserver: class {},
    requestAnimationFrame: callback => callback(), getComputedStyle: () => ({ getPropertyValue: () => '' }) });
function load(file) { vm.runInContext(read(file), context, { filename: file }); }
for (const file of ['data_stations.js', 'data_lines.js', 'data_official_fare.js', 'data_timetable.js',
    'data_virtual_transfers.js', 'data_notopen.js', 'modules/fuzhou_route_schemes.js', 'fuzhou.js']) load(`city/fuzhou/${file}`);
for (const file of ['route-data.js', 'route-planner.js']) load(`core/shared/route/${file}`);
const city = vm.runInContext('({stations: stationsData, lines: linesData})', context);
window.processedStations = city.stations;
window.linesData = city.lines;
const { width, height } = window.FUZHOU_CITY.mapSize;
Object.assign(host, { clientWidth: width, clientHeight: height, offsetWidth: width, offsetHeight: height });
load('core/shared/tools/map-tools-color.js');
let source = read('core/shared/tools/map-tools.js');
function injectBefore(marker, addition) {
    assert(source.includes(marker) && source.indexOf(marker) === source.lastIndexOf(marker), `unique test seam: ${marker}`);
    source = source.replace(marker, addition + marker);
}
// Keep the real field construction and cache; skip only the expensive full-map pixel raster.
injectBefore('        // ③ 1:1 输出：双线性上采样 + 分档上色', '        return state.fieldCache;\n');
injectBefore('    if (document.readyState === "loading")',
    '    window.__test = {computeValues, drawMap, buildBands, sampleDisplayField, FIELD_CELL};\n');
vm.runInContext(source, context, { filename: 'core/shared/tools/map-tools.js' });

(async () => {
    const started = performance.now();
    const api = window.__test;
    // The official distances and timetable suffice; disable only the optional HTTP coordinate fallback.
    const { network } = await window.CGoRouteData.build({ ...window.CGO_ROUTE_CONFIG,
        coords: null, stationsData: city.stations, linesData: city.lines });
    const planner = window.CGoRoutePlanner.create(network);
    const expectedFares = { BE07: 8, BE06: 11, BE04: 9, BE03: 9, BE02: 12 };
    const values = await api.computeValues('fare', 'M404', planner);
    ok(values && values.size > 0, 'real planner supplies the full operating-station fare field');
    for (const [sid, fare] of Object.entries(expectedFares)) {
        close(planner.cheapestFare('M404', sid), fare, `planner M404→${sid}`);
        close(values.get(sid), fare, `computeValues M404→${sid}`);
    }
    // Multi-tier official fare: with PR #98's fareBest fix, planner finds the 9-yuan via-BE03 tier rather than 14.
    const officialTiers = window.CGO_ROUTE_CONFIG.fareTiers('M404', 'BE04');
    close(Math.min(...officialTiers), 9, 'official M404→BE04 minimum tier matches fareBest planner output');
    ok(officialTiers.includes(14) && values.get('BE04') === 9, 'planner picks cheapest official tier (9) over faster 14-yuan route');
    // Still prove computeValues strictly trusts planner.cheapestFare instead of reading raw fareTiers directly.
    const wrappedValues = await api.computeValues('fare', 'M404', {
        linesAt: sid => planner.linesAt(sid),
        boardingFare: sid => planner.boardingFare(sid),
        cheapestFare: (a, b) => (b === 'BE04' ? 14 : planner.cheapestFare(a, b))
    });
    close(wrappedValues.get('BE04'), 14, 'computeValues trusts planner.cheapestFare over raw fareTiers minimum');
    ok(city.stations.BE05.type === 'no' && !values.has('BE05'), 'unopened BE05 is excluded from the fare field');
    const before = JSON.stringify([...values]);
    const bands = api.buildBands('fare', values, { min: 0, max: 20 });
    const field = await api.drawMap('fare', values, bands, () => true);
    const terrain = field?.routeTerrain;
    ok(terrain && !terrain.limited && terrain.edges.length > 0, 'production drawMap builds complete fare terrain');
    ok(field.smooth.length === field.lowW * field.lowH, 'production IDW and blur populate the cached field');
    ok(!terrain.edges.some(edge => edge.a === 'BE05' || edge.b === 'BE05'), 'unopened BE05 is not a constraint anchor');
    const sample = (x, y) => api.sampleDisplayField(field.smooth, field.lowW, field.lowH,
        (x - field.offsetX) / api.FIELD_CELL - 0.5, (y - field.offsetY) / api.FIELD_CELL - 0.5,
        terrain, field.offsetX, field.offsetY);
    console.log(`M404 planner fares: ${Object.entries(expectedFares).map(([sid, fare]) => `${sid}=${fare}`).join(', ')}; BE05 skipped; official BE04 tiers=${officialTiers.join('/')}`);
    for (const [from, to] of [['BE07', 'BE06'], ['BE06', 'BE04'], ['BE04', 'BE03'], ['BE03', 'BE02']]) {
        const matches = terrain.edges.filter(edge => (edge.a === from && edge.b === to) || (edge.a === to && edge.b === from));
        ok(matches.length === 1, `${from}→${to}: one physical operating interval, without duplicate fast-service constraints`);
        const edge = matches[0];
        const points = edge.a === from ? edge.path : edge.path.slice().reverse();
        const startFare = values.get(from), endFare = values.get(to), direction = Math.sign(endFare - startFare);
        close(sample(city.stations[from].x, city.stations[from].y), startFare, `${from}: actual station-centre fare`);
        close(sample(city.stations[to].x, city.stations[to].y), endFare, `${to}: actual station-centre fare`);
        let previous, previousBand, worstReversal = 0, minimum = Infinity, maximum = -Infinity, count = 0;
        const bandSequence = [];
        for (let i = 1; i < points.length; i++) {
            const a = points[i - 1], b = points[i];
            const steps = Math.max(1000, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 4));
            for (let j = i === 1 ? 0 : 1; j <= steps; j++) {
                const t = j / steps, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
                const value = sample(x, y), band = bands.bandOf(value);
                ok(Number.isFinite(value), `${from}→${to}: finite final centreline sample ${count}`);
                ok(value >= Math.min(startFare, endFare) - EPSILON && value <= Math.max(startFare, endFare) + EPSILON,
                    `${from}→${to}: sample ${count} remains between actual endpoint fares`);
                if (previous !== undefined) {
                    const delta = direction * (value - previous);
                    worstReversal = Math.max(worstReversal, -delta);
                    ok(delta >= -EPSILON, `${from}→${to}: final post-blur centreline reverses at ${count}: ${previous}→${value}`);
                    ok(direction * (band - previousBand) >= 0,
                        `${from}→${to}: displayed band reverses at ${count}: ${previousBand}→${band}`);
                }
                if (bandSequence.at(-1) !== band) bandSequence.push(band);
                minimum = Math.min(minimum, value); maximum = Math.max(maximum, value);
                previous = value; previousBand = band; count++;
            }
        }
        close(sample(points[0].x, points[0].y), startFare, `${from}→${to}: fixed start endpoint`);
        close(previous, endFare, `${from}→${to}: fixed end endpoint`);
        assert.deepEqual(bandSequence, Array.from({ length: Math.abs(endFare - startFare) + 1 },
            (_, i) => bands.bandOf(startFare + direction * i)), `${from}→${to}: displayed fares traverse the expected bands in order`);
        checks++;
        console.log(`${from}→${to}: ${count} centreline samples; range ${minimum.toFixed(6)}..${maximum.toFixed(6)}; bands ${bandSequence.map(b => bands.amounts[b]).join('→')}; max reversal ${worstReversal.toExponential(3)}`);
    }
    ok(JSON.stringify([...values]) === before, 'drawMap and final sampling preserve real station fares');
    const isoStarted = performance.now();
    window.CGO_RETIRED_STATIONS = ['BE03'];
    const times = await api.computeValues('iso', 'BE07', planner);
    const computeMs = performance.now() - isoStarted;
    close(times.get('BE07'), 0, 'iso origin keeps zero minutes');
    ok(!times.has('BE05') && !times.has('BE03'), 'iso computeValues skips unopened and retired stops');
    for (const sid of ['BE06', 'BE04']) close(times.get(sid), planner.plan('BE07', sid, 'time').minutes,
        `iso computeValues uses real fastest-route minutes for ${sid}`);
    const timeBefore = JSON.stringify([...times]);
    const iso = await api.drawMap('iso', times, api.buildBands('iso', times, { min: 0, max: 120 }), () => true);
    ok(iso.routeTerrain && !iso.routeTerrain.limited && iso.routeTerrain !== terrain, 'real iso creates independent complete terrain');
    const isoSample = (x, y) => api.sampleDisplayField(iso.smooth, iso.lowW, iso.lowH,
        (x - iso.offsetX) / api.FIELD_CELL - 0.5, (y - iso.offsetY) / api.FIELD_CELL - 0.5,
        iso.routeTerrain, iso.offsetX, iso.offsetY);
    const origin = city.stations.BE07;
    close(isoSample(origin.x, origin.y), 0, 'final iso sampler preserves zero-minute endpoint');
    ok(!iso.routeTerrain.edges.some(e => ['BE05', 'BE03'].includes(e.a) || ['BE05', 'BE03'].includes(e.b)), 'iso terrain skips inactive anchors');
    for (const [from, to] of [['BE07', 'BE06'], ['BE06', 'BE04']]) {
        const edges = iso.routeTerrain.edges.filter(e => [e.a, e.b].includes(from) && [e.a, e.b].includes(to));
        ok(edges.length === 1, `iso ${from}→${to}: merged same-track interval`);
        const edge = edges[0], direction = Math.sign(edge.to - edge.from);
        let previous = edge.from;
        for (let i = 1; i < edge.path.length; i++) {
            const a = edge.path[i - 1], b = edge.path[i];
            const steps = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2));
            for (let j = 0; j <= steps; j++) {
                const value = isoSample(a.x + (b.x - a.x) * j / steps, a.y + (b.y - a.y) * j / steps);
                ok(Number.isFinite(value) && direction * (value - previous) >= -EPSILON, `real iso ${from}→${to}: monotone final minutes`);
                previous = value;
            }
        }
        close(previous, edge.to, 'real iso endpoint minutes');
    }
    ok(JSON.stringify([...times]) === timeBefore, 'iso terrain leaves planner minutes unchanged');
    console.log(`Real iso BE07: computeValues=${computeMs.toFixed(1)}ms, origin=0min; BE06=${times.get('BE06')}, BE04=${times.get('BE04')}; total=${(performance.now() - isoStarted).toFixed(1)}ms`);
    console.log(`PASS: ${checks} real Fuzhou fare/iso assertions; tolerance=${EPSILON}; ${(performance.now() - started).toFixed(1)}ms`);
})().catch(error => { console.error(error); process.exitCode = 1; });
