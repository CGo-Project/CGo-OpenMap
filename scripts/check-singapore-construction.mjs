// TEL5 / DTL3e opening regression: passenger topology and original curve must agree.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const routing = createRequire(import.meta.url)('../core/line-routing.js');
const read = (file, variable) => new Function(readFileSync(new URL(`../city/singapore/${file}`, import.meta.url), 'utf8') + `;return ${variable};`)();
const stations = read('data_stations.js', 'stationsData');
const lines = read('data_lines.js', 'linesData');
const shapes = read('data_reference_geometry.js', 'SG_REFERENCE_GEOMETRY');
const te = lines.find(line => line.id === 'TE'), dt = lines.find(line => line.id === 'DT');
assert.deepEqual(te.stationIds.slice(-3), ['TE29','TE30','TE31']);
assert.deepEqual(dt.stationIds.slice(-3), ['CG1','DT36','TE31']);
assert.equal(te.stationIds.length, 29, 'LTA operational TEL station count');
assert.equal(dt.stationIds.length, 37, 'LTA operational DTL station count');
assert.equal(stations.TE31.type, 'tsf');
assert.equal(stations.TE31.stationCodes, 'TE31 / DT37');
for (const id of ['TE30','TE31','DT36']) {
    assert.equal(stations[id].openingDate, '2026-12-26');
    assert.notEqual(stations[id].type, 'no');
    assert(!stations[id].construction);
    assert(lines.some(line => !line.isPointOnly && routing.allStationIds(line).includes(id)));
}
assert.equal(lines.filter(line => routing.allStationIds(line).includes('TE31')).length, 2, 'Sungei Bedok is one shared operational interchange');
for (const line of [te,dt]) assert.equal(line.distances.length,line.stationIds.length-1);
assert(!lines.some(line => /-UC$/.test(line.id)), 'No stale construction route tabs');
assert.deepEqual(read('data_notopen.js','NOT_OPEN_LINES'), []);
assert.deepEqual(read('data_construction.js','SG_CONSTRUCTION_ANNOTATION'), []);
assert(shapes.DT.at(-1).d.includes('C'), 'DTL keeps the official curve before Xilin');
assert(!shapes.TE.at(-1).d.includes('C'), 'TEL retains its straight diagonal approach');
for (const line of [te,dt]) assert(Math.hypot(line.pathPoints.at(-1).x-stations.TE31.x,line.pathPoints.at(-1).y-stations.TE31.y)<16, 'Both approaches finish inside the shared plate');
function entryX(line,y) { const [a,b]=line.pathPoints.slice(-2);return a.x+(y-a.y)*(b.x-a.x)/(b.y-a.y); }
assert(entryX(te,stations.TE31.y+16)<stations.TE31.x);
assert(entryX(dt,stations.TE31.y-16)>stations.TE31.x);
const graph=new Map(Object.keys(stations).map(id=>[id,new Set()]));
for(const line of lines) for(const way of routing.ways(line)) for(let i=1;i<way.ids.length;i++){graph.get(way.ids[i-1]).add(way.ids[i]);graph.get(way.ids[i]).add(way.ids[i-1]);}
const seen=new Set(),queue=['TE29'];
while(queue.length){const id=queue.pop();if(seen.has(id))continue;seen.add(id);queue.push(...graph.get(id));}
assert(seen.has('DT36')&&seen.has('CG1'), 'TEL reaches Expo through the new Sungei Bedok interchange');
console.log('PASS: TEL5 / DTL3e opened 2026-12-26; 29 TEL and 37 DTL stops, continuous official curves, one operational interchange, no construction leakage.');
