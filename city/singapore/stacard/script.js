import { createStaCard } from '../../../core/shared/station/stacard-engine.js';

window.SingaporeStaCard = createStaCard({
    cityName: '新加坡',
    geoDataUrl: './city/singapore/station_geo.json',
    index: { byId: true },
    hasCard: 'strict',
    placeholder: 'onlyWithCoords',
    tileUrl: (x, y, z) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`,
    attribution: true,
    attributionText: '© OpenStreetMap contributors',
    attributionUrl: 'https://www.openstreetmap.org/copyright',
    zoom: { default: 16, min: 13, max: 18 },
    interactions: { wheel: false, dblclick: true }
});
