import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read = name => readFileSync(new URL(`../city/singapore/${name}`, import.meta.url), 'utf8');
const stations = new Function(read('data_stations.js') + ';return stationsData;')();
const geo = JSON.parse(read('station_geo.json'));
const rows = geo.l.flatMap(group => group.st);
const byId = new Map(rows.map(row => [row.id, row]));
const operating = Object.entries(stations).filter(([, station]) => station.type !== 'no');
assert.equal(rows.length, byId.size, 'Geographic station IDs must be unique');
assert.equal(byId.size, operating.length, 'All operating MRT/LRT and Sentosa nodes have coordinates');
for (const [id, station] of operating) {
    const row = byId.get(id);
    assert(row, id);
    assert.equal(row.n, station.cn, `${id}: name matches the route node`);
    assert(row.sl[0] > 103.5 && row.sl[0] < 104.2 && row.sl[1] > 1.1 && row.sl[1] < 1.6, `${id}: WGS84 Singapore bounds, longitude first`);
    assert(row.source && row.sourceId, `${id}: traceable source`);
}
for (const [id, station] of Object.entries(stations)) if (station.type === 'no') assert(!byId.has(id), `${id}: unopened stations do not imply available station maps`);
// Independent area checks catch plausible but wrong geocoding and swapped stations.
for (const [id, lng, lat] of [['NS21',103.838,1.313],['CG2',103.988,1.357],['EW33',103.636,1.341],['SENTOSA_VIVO',103.8223,1.2651],['SENTOSA_BEACH',103.8178,1.2513]]) {
    const [x,y] = byId.get(id).sl;
    assert(Math.hypot(x-lng,y-lat) < .006, `${id}: correct geographic neighbourhood`);
}
console.log(`PASS: ${byId.size} operating nodes have sourced WGS84 coordinates; no schematic or unopened station locations.`);
