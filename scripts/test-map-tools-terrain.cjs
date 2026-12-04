'use strict';
// Zero-dependency regression: execute the production pure functions, without mounting UI.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const routing = require('../core/line-routing.js');
const geometry = require('../core/path-geometry.js');
const source = fs.readFileSync(path.join(__dirname, '../core/shared/tools/map-tools.js'), 'utf8');
const pure = source.slice(source.indexOf('    function sampleField('), source.lastIndexOf('    /**', source.indexOf('    function lineAngle(')));
const api = new Function('FIELD_CELL', `${pure}\nreturn {buildRouteTerrain, sampleRouteTerrain, sampleDisplayField, sampleField, boxBlur};`)(2);
let checks = 0;
function ok(condition, message) { assert.ok(condition, message); checks++; }
const pairKey = (a, b) => JSON.stringify([a, b].sort());
const edgeKey = edge => JSON.stringify(edge.a < edge.b
    ? [edge.a, edge.b, edge.path.map(p => [p.x, p.y])]
    : [edge.b, edge.a, edge.path.slice().reverse().map(p => [p.x, p.y])]);
function connectedByEdges(edges, from, to) {
    const neighbors = new Map();
    for (const { a, b } of edges) {
        if (!neighbors.has(a)) neighbors.set(a, new Set());
        if (!neighbors.has(b)) neighbors.set(b, new Set());
        neighbors.get(a).add(b); neighbors.get(b).add(a);
    }
    const seen = new Set([from]), pending = [from];
    for (let i = 0; i < pending.length; i++) {
        if (pending[i] === to) return true;
        for (const next of neighbors.get(pending[i]) || []) if (!seen.has(next)) {
            seen.add(next); pending.push(next);
        }
    }
    return false;
}
function build(stations, lines, fares, backgroundAt, skipped) {
    const values = new Map(Object.entries(fares));
    const before = JSON.stringify([...values]);
    const terrain = api.buildRouteTerrain(lines, stations, values, geometry, routing, backgroundAt, skipped);
    ok(JSON.stringify([...values]) === before, 'real fares remain immutable');
    return terrain;
}
function checkEdge(terrain, edge, constant = false) {
    let previous = edge.from;
    for (let i = 1; i < edge.path.length; i++) {
        const a = edge.path[i - 1], b = edge.path[i];
        const count = Math.max(2, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2));
        for (let j = 0; j <= count; j++) {
            const t = j / count, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t;
            const value = api.sampleRouteTerrain(terrain, x, y, terrain.backgroundAt ? terrain.backgroundAt(x, y) : (j % 2 ? 99 : -99));
            ok(Number.isFinite(value), 'unconflicted path stays visible');
            ok(constant ? Math.abs(value - edge.from) < 1e-7 : (value - previous) * Math.sign(edge.to - edge.from) >= -1e-7,
                'final post-blur value is monotonic');
            ok(constant ? Math.round(value) === Math.round(edge.from) : (Math.round(value) - Math.round(previous)) * Math.sign(edge.to - edge.from) >= 0,
                'displayed fare bands are monotonic');
            previous = value;
        }
    }
}
const straightStations = { A: { x: 0, y: 0 }, B: { x: 200, y: 0 } };
const straightLines = [{ stationIds: ['A', 'B'] }];
for (const fares of [{ A: 2, B: 7 }, { A: 7, B: 2 }, { A: 4, B: 4 }]) {
    const backgroundAt = (x, y = 0) => fares.A + (fares.B - fares.A) * (x / 200) ** 2 + y * (0.1 + 0.001 * x);
    const terrain = build(straightStations, straightLines, fares, backgroundAt);
    ok(terrain.edges.length === 1, 'one adjacent interval');
    checkEdge(terrain, terrain.edges[0], fares.A === fares.B);
    for (const y of [-10, 10]) {
        for (let x = 0; x <= 200; x += 2) ok(Math.abs(api.sampleRouteTerrain(terrain, x, y, backgroundAt(x, y)) - backgroundAt(x, y)) < 1e-7,
            'non-uniform monotone background and varying transverse gradient remain unchanged');
    }
}
for (const direction of [1, -1]) {
    const transform = v => direction === 1 ? v : 8 - v;
    const original = [2, 2.2, 4, 3, 6].map(transform);
    const expected = [2, 2.2, 3.5, 3.5, 6].map(transform);
    const stations = { A: { x: 0, y: 0 }, B: { x: 8, y: 0 } };
    const terrain = build(stations, straightLines, { A: original[0], B: original[4] }, x => original[Math.round(x / 2)]);
    ok(terrain.edges[0].profile.every((v, i) => Math.abs(v - expected[i]) < 1e-9), 'PAVA changes only the reverse block in either direction');
    checkEdge(terrain, terrain.edges[0]);
    const clipped = build(stations, straightLines, { A: transform(2), B: transform(6) }, x => transform(x < 4 ? -50 : 90));
    ok(clipped.edges[0].profile[0] === transform(2) && clipped.edges[0].profile[4] === transform(6), 'real endpoints stay fixed despite background overshoot');
    checkEdge(clipped, clipped.edges[0]);
}
const curvedStations = { A: { x: 0, y: 0 }, B: { x: 150, y: 150 } };
const curvedLine = { stationIds: ['A', 'B'], useStrictRounding: true,
    pathPoints: [{ x: 0, y: 0 }, { x: 150, y: 0, r: 60 }, { x: 150, y: 150 }] };
const curved = build(curvedStations, [curvedLine], { A: 2, B: 7 });
ok(curved.edges[0].path.length > 10, 'core quadratic rounding is sampled');
ok(api.sampleRouteTerrain(curved, 75, 75, 91) === 91, 'station-centre chord is not constrained');
checkEdge(curved, curved.edges[0]);
const branchStations = { A: { x: 0, y: 0 }, J: { x: 100, y: 0 }, B: { x: 200, y: -100 }, C: { x: 200, y: 100 } };
const branch = { hasbranch: true, 'stationIds-way1': ['A', 'J', 'B'], 'stationIds-way2': ['C', 'J', 'A'],
    'pathPoints-main': [branchStations.A, branchStations.J],
    'pathPoints-branch1': [branchStations.J, branchStations.B], 'pathPoints-branch2': [branchStations.J, branchStations.C] };
const branched = build(branchStations, [branch], { A: 2, J: 3, B: 4, C: 5 });
ok(branched.edges.length === 3, 'reverse ways deduplicate shared trunk and retain both arms');
for (const e of branched.edges) checkEdge(branched, e);
const sharedStations = { A: { x: 0, y: 0 }, B: { x: 80, y: 0 }, C: { x: 160, y: 0 }, D: { x: 240, y: 0 } };
const sharedFares = { A: 2, B: 6, C: 3, D: 8 };
const sharedPath = [sharedStations.A, sharedStations.D];
const sharedBackground = x => 4 + 2 * Math.sin(x / 20);
const local = { stationIds: ['A', 'B', 'C', 'D'], pathPoints: sharedPath };
const localTerrain = build(sharedStations, [local], sharedFares, sharedBackground);
const sharedServices = { hasbranch: true, 'stationIds-way1': ['A', 'B', 'C', 'D'],
    'stationIds-way2': ['A', 'D'], 'stationIds-way3': ['D', 'C', 'A'] };
for (const [label, line] of [
    ['local, express and reverse services', { ...sharedServices, pathPoints: sharedPath }],
    ['reverse overlapping geometry', { ...sharedServices, 'pathPoints-way1': sharedPath,
        'pathPoints-way2': sharedPath.slice().reverse(), 'pathPoints-way3': sharedPath.slice().reverse() }],
    ['complementary stops without an all-stop service', { hasbranch: true,
        'stationIds-way1': ['A', 'C'], 'stationIds-way2': ['B', 'D'], pathPoints: sharedPath }]
]) {
    const terrain = build(sharedStations, [line], sharedFares, sharedBackground);
    assert.deepEqual(terrain.edges.map(edgeKey).sort(), localTerrain.edges.map(edgeKey).sort(),
        `${label}: each physical short interval occurs once, without overlapping express constraints`);
    checks++;
    for (const edge of terrain.edges) checkEdge(terrain, edge);
    for (const [sid, fare] of Object.entries(sharedFares)) {
        const { x, y } = sharedStations[sid];
        ok(Math.abs(api.sampleRouteTerrain(terrain, x, y, sharedBackground(x, y)) - fare) < 1e-6,
            `${label}: ${sid} retains its actual fare`);
    }
    for (let x = 0; x <= 240; x += 0.5) {
        ok(Math.abs(api.sampleRouteTerrain(terrain, x, 0, sharedBackground(x))
            - api.sampleRouteTerrain(localTerrain, x, 0, sharedBackground(x))) < 1e-6,
        `${label}: merged centreline agrees with the local-only reference`);
    }
}
const gappedService = { hasbranch: true, 'stationIds-way1': ['A', 'B'],
    'stationIds-way2': ['C', 'D'], pathPoints: sharedPath };
const gappedTerrain = build(sharedStations, [gappedService], sharedFares);
assert.deepEqual(gappedTerrain.edges.map(e => pairKey(e.a, e.b)).sort(), [pairKey('A', 'B'), pairKey('C', 'D')].sort(),
    'shared geometry must not invent service across the uncovered middle interval');
checks++;
const otherLineBridge = build(sharedStations, [gappedService, { stationIds: ['B', 'C'] }], sharedFares);
ok(connectedByEdges(otherLineBridge.edges, 'A', 'D') && !connectedByEdges(gappedTerrain.edges, 'A', 'D'),
    'coverage must use same-line edges: another line cannot bridge a service gap');
const joined = build({ A: branchStations.A, B: branchStations.B }, [{ ...branch,
    'stationIds-way1': ['A', 'B'], 'stationIds-way2': [], 'pathPoints-branch2': [] }], { A: 2, B: 4 });
ok(joined.edges.length === 1 && joined.edges[0].path.length === 3, 'interval crosses a non-station segment join');
const loopStations = { A: { x: 0, y: 0 }, B: { x: 200, y: 0 }, C: { x: 200, y: 200 }, D: { x: 0, y: 200 } };
const loop = { isLoop: true, stationIds: ['A', 'B', 'C', 'D'],
    pathPoints: ['A', 'B', 'C', 'D', 'A'].map(id => ({ ...loopStations[id], r: 0 })) };
const ring = build(loopStations, [loop], { A: 2, B: 3, C: 4, D: 3 });
ok(ring.edges.length === 4, 'closed geometry includes last-to-first interval');
ring.edges.forEach(e => checkEdge(ring, e));
const openLoop = build(loopStations, [{ ...loop, pathPoints: loop.pathPoints.slice(0, -1) }], { A: 2, B: 3, C: 4, D: 3 });
ok(openLoop.edges.length === 3, 'no imaginary closure when rendered path is open');
const repeatedLoop = build(loopStations, [{ ...loop, stationIds: [...loop.stationIds, 'A'] }], { A: 2, B: 3, C: 4, D: 3 });
ok(repeatedLoop.edges.length === 4, 'explicit repeated first station does not add duplicate closure');
const missing = build({ A: { x: 0, y: 0 }, U: { x: 100, y: 0 }, B: { x: 200, y: 0 } },
    [{ stationIds: ['A', 'U', 'B'] }], { A: 2, B: 5 });
ok(missing.edges.length === 0, 'unknown fare is a barrier, never interpolate A to B');
const inactiveStations = { A: { x: 0, y: 0 }, U: { x: 60, y: 0, type: 'no' }, R: { x: 100, y: 80 }, B: { x: 200, y: 80 } };
const inactiveLines = [{ stationIds: ['A', 'U', 'R', 'B'] }];
const liveFares = new Map([['A', 2], ['B', 5]]);
const skippedTerrain = api.buildRouteTerrain(inactiveLines, inactiveStations, liveFares, geometry, routing, undefined, new Set(['R']));
ok(skippedTerrain.edges.length === 1 && skippedTerrain.edges[0].a === 'A' && skippedTerrain.edges[0].b === 'B', 'skip unopened and retired stops when determining adjacent operating stations');
ok(skippedTerrain.edges[0].path.length > 2, 'skipping inactive stops retains actual curved route geometry');
checkEdge(skippedTerrain, skippedTerrain.edges[0]);
const unknownOperating = api.buildRouteTerrain(inactiveLines, inactiveStations, liveFares, geometry, routing);
ok(unknownOperating.edges.length === 0, 'operating stop without fare remains a barrier after skipping unopened stops');
for (const status of ['no', 'retired']) {
    const skippedStations = { A: { x: 0, y: 0 }, U: { x: 100, y: 80, type: status === 'no' ? 'no' : 'dot' }, B: { x: 200, y: 0 } };
    const terrain = build(skippedStations, [{ stationIds: ['A', 'U', 'B'] }], { A: 2, U: 99, B: 5 }, undefined,
        new Set(status === 'retired' ? ['U'] : []));
    ok(terrain.edges.length === 1 && terrain.edges[0].a === 'A' && terrain.edges[0].b === 'B', `${status}: adjacent operating stops span skipped station`);
    ok(terrain.edges[0].total > 230, 'skipped station preserves bent rendered geometry instead of a chord');
    checkEdge(terrain, terrain.edges[0]);
}
const pointOnly = build(straightStations, [{ ...straightLines[0], isPointOnly: true }], { A: 2, B: 5 });
ok(pointOnly.edges.length === 0, 'point-only lines never create corridors');
const noGeometry = build(branchStations, [{ hasbranch: true, 'stationIds-way1': ['A', 'J', 'B'], 'stationIds-way2': ['A', 'J', 'C'] }], { A: 2, J: 3, B: 4, C: 5 });
ok(noGeometry.edges.length === 0, 'missing branch geometry never creates chords');
const crossStations = { A: { x: -100, y: 0 }, B: { x: 100, y: 0 }, C: { x: 0, y: -100 }, D: { x: 0, y: 100 } };
const crossing = build(crossStations, [{ stationIds: ['A', 'B'] }, { stationIds: ['C', 'D'] }], { A: 2, B: 2, C: 5, D: 5 });
ok(api.sampleRouteTerrain(crossing, 0, 0, 3) === 3, 'incompatible crossing retains original terrain instead of a hole');
let lastCross = api.sampleRouteTerrain(crossing, -6, 0, 3);
for (let x = -5.99; x <= 6; x += 0.01) {
    const value = api.sampleRouteTerrain(crossing, x, 0, 3);
    ok(Number.isFinite(value) && Math.abs(value - lastCross) < 0.02, 'crossing relaxation is continuous and finite');
    lastCross = value;
}
ok(api.sampleRouteTerrain(crossing, 50, 0, 99) === 2, 'conflict remains local');
const uStations = { A: { x: 0, y: 0 }, B: { x: 0, y: 80 } };
const uLine = { stationIds: ['A', 'B'], pathPoints: [{ x: 0, y: 0 }, { x: 160, y: 0 }, { x: 160, y: 80 }, { x: 0, y: 80 }] };
const uTerrain = build(uStations, [uLine], { A: 2, B: 6 });
checkEdge(uTerrain, uTerrain.edges[0]);
const nearby = build({ ...straightStations, C: { x: 0, y: 10 }, D: { x: 200, y: 10 } },
    [...straightLines, { stationIds: ['C', 'D'] }], { A: 2, B: 2, C: 5, D: 5 });
ok(api.sampleRouteTerrain(nearby, 100, 0, 0) === 2 && api.sampleRouteTerrain(nearby, 100, 10, 0) === 5,
    'parallel nearby centre lines are not treated as crossing conflicts');
const overlap = build(straightStations, [{ stationIds: ['A', 'B'], pathPoints: [{ x: 0, y: 0, r: 0 },
    { x: 160, y: 0, r: 0 }, { x: 80, y: 0, r: 0 }, { x: 200, y: 0, r: 0 }] }], { A: 2, B: 6 });
ok(api.sampleRouteTerrain(overlap, 120, 0, 3) === 3, 'same-edge incompatible distant arcs relax to original terrain');
ok(api.sampleRouteTerrain({ buckets: new Map([['0,0', null]]) }, 1, 1, 3) === 3, 'saturated bucket retains background');
const badFares = build(straightStations, straightLines, { A: NaN, B: 5 });
ok(badFares.edges.length === 0, 'non-finite fare does not create constraints');
const overBudget = build(straightStations, [{ stationIds: ['A', 'B'], pathPoints: Array.from({ length: 24001 }, (_, i) => ({ x: i, y: i % 2, r: 0 })) }], { A: 2, B: 5 });
ok(overBudget.limited && overBudget.edges.length === 0 && overBudget.buckets.size === 0, 'budget exhaustion clears partial constraints and safely falls back');
const buffer = Float32Array.from({ length: 64 }, (_, i) => (i % 3) * 30);
api.boxBlur(buffer, new Uint8Array(64).fill(1), 8, 8, 5);
for (let x = 0; x <= 100; x++) {
    const fx = (x + 120) / 2 - 0.5, fy = 120 / 2 - 0.5;
    const output = api.sampleDisplayField(buffer, 8, 8, fx, fy, crossing, -120, -120);
    ok(Number.isFinite(output) && (x < 4 || Math.abs(output - 2) < 1e-7), 'final field stays finite and preserves corridor away from conflict');
    ok(api.sampleDisplayField(buffer, 8, 8, fx, fy, null, -120, -120) === api.sampleField(buffer, 8, 8, fx, fy), 'unconstrained meet retains exact original bilinear values');
}
for (const [begin, end] of [['    async function drawMap(', '    function valuesLayer('], ['    function onHoverMove(', '    function onHover(']]) {
    const body = source.slice(source.indexOf(begin), source.indexOf(end));
    ok(body.includes('sampleDisplayField(') && body.includes('!Number.isFinite(value)'), 'actual output and hover both use final sampler with finite-value guard');
}
// Real city coverage uses synthetic finite fares solely to exercise geometry, never writes city data.
for (const city of ['shenyang', 'dalian', 'changchun', 'harbin', 'hohhot', 'fuzhou']) {
    const context = vm.createContext({});
    for (const file of ['data_stations.js', 'data_lines.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../city', city, file), 'utf8'), context);
    const { stations, lines } = vm.runInContext('({stations: stationsData, lines: linesData})', context);
    const values = new Map(Object.keys(stations).map(id => [id, 3]));
    const started = performance.now();
    const terrain = api.buildRouteTerrain(lines, stations, values, geometry, routing);
    const renderedEdges = new Set(terrain.edges.map(edgeKey));
    ok(!terrain.limited, `${city}: normal city fits work budgets`);
    let eligibleCount = 0, chainedCount = 0;
    for (const line of lines) {
        if (line.isPointOnly) continue;
        const lineTerrain = api.buildRouteTerrain([line], stations, values, geometry, routing);
        ok(!lineTerrain.limited, `${city}/${line.id}: individual line fits work budgets`);
        // Edge endpoints alone do not identify a track. Retain the geometry and prove each
        // per-line edge exists in the full field before allowing that line's chain as coverage.
        const lineEdges = lineTerrain.edges.filter(edge => renderedEdges.has(edgeKey(edge)));
        ok(lineEdges.length === lineTerrain.edges.length, `${city}/${line.id}: all physical intervals survive full-network merging`);
        const direct = new Set(lineEdges.map(edge => pairKey(edge.a, edge.b)));
        const eligible = new Set();
        const addPair = (a, b) => {
            if (a !== b && stations[a] && stations[b]) eligible.add(pairKey(a, b));
        };
        for (const way of routing.ways(line)) {
            const ids = way.ids.filter(id => stations[id]?.type !== 'no');
            for (let i = 1; i < ids.length; i++) addPair(ids[i - 1], ids[i]);
            if (line.isLoop) addPair(ids[ids.length - 1], ids[0]);
        }
        for (const pair of eligible) {
            const [a, b] = JSON.parse(pair);
            ok(connectedByEdges(lineEdges, a, b), `${city}/${line.id}: ${a}→${b} is covered by a same-line physical interval chain`);
            if (!direct.has(pair)) chainedCount++;
        }
        eligibleCount += eligible.size;
    }
    console.log(`${city}: ${eligibleCount}/${eligibleCount} operating service pairs (${chainedCount} via same-line short-edge chains); ${(performance.now() - started).toFixed(1)}ms`);
}
console.log(`PASS: ${checks} fare-terrain assertions`);

// Run the actual rendering entry with a minimal Canvas/DOM, including cache transitions.
class Canvas {
    constructor() { this.style = {}; }
    getContext() { return {
        createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
        putImageData: image => { this.image = image; },
        clearRect() {}, drawImage: off => { this.image = off.image; }
    }; }
}
const host = { clientWidth: 240, clientHeight: 160, offsetWidth: 240,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 240, height: 160 }), insertBefore() {} };
const canvas = new Canvas(); canvas.parentElement = host;
const document = { readyState: 'loading', currentScript: null,
    getElementById: id => id === 'map-content' ? host : id === 'cgo-map-tools-canvas' ? canvas : null,
    addEventListener() {}, querySelectorAll: () => [], createElement: () => new Canvas() };
const window = { processedStations: { A: { x: 20, y: 80 }, B: { x: 220, y: 80 }, C: { x: 120, y: 100 } },
    linesData: [{ stationIds: ['A', 'B'] }], CGoLineRouting: routing, CGoPathGeometry: geometry };
const context = vm.createContext({ window, document, console, MutationObserver: class {},
    requestAnimationFrame: cb => cb(), getComputedStyle: () => ({ getPropertyValue: () => '' }) });
vm.runInContext(fs.readFileSync(path.join(__dirname, '../core/shared/tools/map-tools-color.js'), 'utf8'), context);
vm.runInContext(source.replace('    if (document.readyState === "loading")',
    '    window.__test = {drawMap, buildBands};\n    if (document.readyState === "loading")'), context);
(async () => {
    const render = window.__test;
    const values = new Map([['A', 3], ['B', 3], ['C', 9]]);
    const bands = render.buildBands('fare', values, { min: 2, max: 9 });
    const result = await render.drawMap('fare', values, bands, () => true);
    assert(result && canvas.image);
    let transverseVariation = false;
    for (let x = 25; x < 215; x++) {
        const centreBackground = result.routeTerrain.backgroundAt(x, 80);
        assert(Math.abs(api.sampleRouteTerrain(result.routeTerrain, x, 80, centreBackground) - 3) < 1e-7,
            'actual rendering terrain keeps same fare on centreline');
        for (const dy of [-8, 8]) {
            const px = x + 0.5, py = 80 + dy + 0.5;
            const background = result.routeTerrain.backgroundAt(px, py);
            const expected = api.sampleRouteTerrain(result.routeTerrain, px, py, background);
            const color = bands.colors[bands.bandOf(expected)];
            const i = ((80 - result.offsetY + dy) * canvas.image.width + x - result.offsetX) * 4;
            const actual = [...canvas.image.data.slice(i, i + 3)];
            const contour = [-3, -2, -1, 1, 2, 3].some(d => [[px + d, py], [px, py + d]].some(([nx, ny]) =>
                bands.bandOf(api.sampleRouteTerrain(result.routeTerrain, nx, ny, result.routeTerrain.backgroundAt(nx, ny))) !== bands.bandOf(expected)));
            if (!contour) assert.deepEqual(actual, Array.from(color, Number),
                'non-contour raster pixels use additive terrain, including transverse variations');
            assert(canvas.image.data[i + 3] > 0);
            if (Math.abs(expected - 3) > 0.05) transverseVariation = true;
        }
    }
    assert(transverseVariation, 'same-fare centreline does not flatten the transverse terrain');
    const cached = await render.drawMap('fare', values, bands, () => true);
    assert.equal(cached.routeTerrain, result.routeTerrain, 'reuse same-input terrain cache');
    const changed = await render.drawMap('fare', new Map([['A', 2], ['B', 7], ['C', 9]]), bands, () => true);
    assert.notEqual(changed.routeTerrain, result.routeTerrain, 'new fares invalidate terrain cache');
    window.processedStations = { A: { x: 20, y: 80 }, B: { x: 220, y: 80 }, C: { x: 120, y: 20 }, D: { x: 120, y: 140 } };
    window.linesData = [{ stationIds: ['A', 'B'] }, { stationIds: ['C', 'D'] }];
    const crossingValues = new Map([['A', 2], ['B', 2], ['C', 6], ['D', 6]]);
    const crossed = await render.drawMap('fare', crossingValues, render.buildBands('fare', crossingValues, { min: 2, max: 6 }), () => true);
    for (let x = 117; x <= 123; x++) for (let y = 77; y <= 83; y++) {
        const i = ((y - crossed.offsetY) * canvas.image.width + x - crossed.offsetX) * 4;
        assert(canvas.image.data[i + 3] > 0, 'actual incompatible crossing remains filled');
    }
    window.processedStations = { A: { x: 20, y: 80 }, B: { x: 220, y: 80 }, C: { x: 65, y: 100 },
        U: { x: 90, y: 80, type: 'no' }, R: { x: 150, y: 80 } };
    window.CGO_RETIRED_STATIONS = ['R'];
    window.linesData = [{ stationIds: ['A', 'U', 'R', 'B'] }];
    let previousTerrain = crossed.routeTerrain;
    for (const [a, b] of [[0, 30], [30, 0], [12, 12]]) {
        const times = new Map([['A', a], ['B', b], ['C', 25], ['U', 999], ['R', 999]]);
        const isoBands = render.buildBands('iso', times, { min: 0, max: 30 });
        const iso = await render.drawMap('iso', times, isoBands, () => true);
        assert(iso.routeTerrain && iso.routeTerrain !== previousTerrain, 'iso/new origin builds its own terrain');
        assert.equal(iso.routeTerrain.edges.length, 1, 'iso skips no/retired constraint anchors');
        assert.equal(iso.routeTerrain.edges[0].a, 'A');
        assert.equal(iso.routeTerrain.edges[0].b, 'B');
        assert.equal(iso.routeTerrain.backgroundAt(90, 80) < 31, true, 'iso excludes no/retired background values');
        checkEdge(iso.routeTerrain, iso.routeTerrain.edges[0], a === b);
        const edge = iso.routeTerrain.edges[0];
        if (a !== b) assert(edge.profile.some((v, i) => Math.abs(v - (a + (b - a) * i / (edge.profile.length - 1))) > 0.1),
            'iso keeps non-uniform time profiles rather than replacing them with linear ramps');
        const cachedIso = await render.drawMap('iso', times, isoBands, () => true);
        assert.equal(cachedIso.routeTerrain, iso.routeTerrain, 'same iso inputs reuse terrain cache');
        const fare = await render.drawMap('fare', times, bands, () => true);
        assert.notEqual(fare.routeTerrain, iso.routeTerrain, 'tool switch invalidates terrain even with same values reference');
        const isoAgain = await render.drawMap('iso', times, isoBands, () => true);
        assert.notEqual(isoAgain.routeTerrain, fare.routeTerrain, 'switch back to iso does not reuse fare terrain');
        previousTerrain = isoAgain.routeTerrain;
    }
    const meetValues = new Map([['A', 3], ['B', 3], ['U', 80], ['R', 80]]);
    const meet = await render.drawMap('meet', meetValues, render.buildBands('meet', meetValues, null, 2), () => true);
    assert.equal(meet.routeTerrain, null, 'meet remains unconstrained');
    const fx = (90 - meet.offsetX) / 2 - 0.5, fy = (80 - meet.offsetY) / 2 - 0.5;
    assert.equal(api.sampleDisplayField(meet.values, meet.lowW, meet.lowH, fx, fy, meet.routeTerrain, meet.offsetX, meet.offsetY),
        api.sampleField(meet.values, meet.lowW, meet.lowH, fx, fy), 'meet keeps exact original bilinear field');
    assert(api.sampleField(meet.values, meet.lowW, meet.lowH, fx, fy) > 3, 'meet retains original no/retired input handling');
    console.log('PASS actual drawMap raster: fare/iso constraints, time directions/equality/non-uniformity, skip no/retired, cache switches, meet isolation');
})().catch(error => { console.error(error); process.exitCode = 1; });
