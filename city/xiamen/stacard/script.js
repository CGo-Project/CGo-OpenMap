/**
 * CGo OpenMap - 厦门车站卡片模块 (city/xiamen/stacard/script.js)
 *
 * 读取高德坐标数据（amap_data.json），在车站详情中渲染可缩放的周边地图。
 * 实现参考 city/qingdao/stacard/script.js，仅替换城市名与坐标数据源。
 */

const escapeHtml = (value) => String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");

const sanitizeText = (value) => String(value ?? "").replace(/<br\s*\/?>/gi, " ").replace(/\s+/g, " ").trim();

const AMapTile = {
    getTileUrl(x, y, z) {
        const server = (x + y) % 4 + 1;
        return `https://webrd0${server}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x=${x}&y=${y}&z=${z}`;
    }
};

const WebMercator = {
    TILE_SIZE: 256,
    lngLatToPoint(lng, lat, zoom) {
        const scale = this.TILE_SIZE * Math.pow(2, zoom);
        const x = (lng + 180) / 360 * scale;
        const sinLat = Math.sin(lat * Math.PI / 180);
        const y = (0.5 - Math.log((1 + sinLat) / (1 - sinLat)) / (4 * Math.PI)) * scale;
        return { x, y };
    }
};

const XiamenStaCard = {
    initialized: false,
    initPromise: null,
    stationsData: {},
    geoDataUrl: "./city/xiamen/amap_data.json",

    async init(options = {}) {
        if (this.initialized) return this;
        if (this.initPromise) return this.initPromise;

        if (options.geoDataUrl) {
            this.geoDataUrl = options.geoDataUrl;
        }

        this.initPromise = this.loadData(options)
            .then(() => {
                this.initialized = true;
                return this;
            })
            .catch((error) => {
                this.initPromise = null;
                throw error;
            });

        return this.initPromise;
    },

    async loadData(options) {
        const geoDataUrl = options.geoDataUrl || this.geoDataUrl;
        const response = await fetch(geoDataUrl);
        if (!response.ok) {
            throw new Error(`无法加载厦门车站坐标数据: ${response.status}`);
        }

        const geoData = await response.json();
        const stationsData = {};

        for (const line of geoData?.l || []) {
            for (const station of line?.st || []) {
                const coordinates = this.parseCoordinates(station.sl);
                if (!coordinates) continue;

                const normalizedStation = {
                    id: String(station.sid || station.id || ""),
                    name: station.n || "",
                    lng: coordinates.lng,
                    lat: coordinates.lat
                };

                if (normalizedStation.name) {
                    stationsData[normalizedStation.name] = normalizedStation;
                }
                if (normalizedStation.id) {
                    stationsData[normalizedStation.id] = normalizedStation;
                }
            }
        }

        this.stationsData = stationsData;
    },

    parseCoordinates(value) {
        if (typeof value !== "string") return null;

        const [lngRaw, latRaw] = value.split(",");
        const lng = Number(lngRaw);
        const lat = Number(latRaw);
        if (!Number.isFinite(lng) || !Number.isFinite(lat) || lng === 0 || lat === 0) {
            return null;
        }

        return { lng, lat };
    },

    getStation(stationId, stationInfo = {}) {
        const stationName = stationInfo.cn || stationInfo.name || stationInfo.stationName || "";
        const globalGeo = window.STATION_GEO_MAP?.[stationName];

        if (Array.isArray(globalGeo) && globalGeo.length === 2) {
            const [lng, lat] = globalGeo.map(Number);
            if (Number.isFinite(lng) && Number.isFinite(lat)) {
                return {
                    id: String(stationId || ""),
                    name: stationName,
                    lng,
                    lat
                };
            }
        }

        if (globalGeo?.lng != null && globalGeo?.lat != null) {
            return {
                id: String(stationId || ""),
                name: stationName,
                lng: Number(globalGeo.lng),
                lat: Number(globalGeo.lat)
            };
        }

        return this.stationsData[String(stationId || "")] || this.stationsData[stationName] || null;
    },

    getStationCoords(station) {
        if (!station) return null;

        if (Number.isFinite(station.lng) && Number.isFinite(station.lat)) {
            return [station.lng, station.lat];
        }
        if (Number.isFinite(station.longitude) && Number.isFinite(station.latitude)) {
            return [station.longitude, station.latitude];
        }

        const stationId = station.id || station.stationId || "";
        const stationName = station.cn || station.name || station.stationName || "";
        const matchedStation = this.getStation(stationId, { name: stationName });
        return matchedStation ? [matchedStation.lng, matchedStation.lat] : null;
    },

    hasCard(stationId, lineId, stationInfo) {
        const stationFromData = typeof stationsData !== "undefined" ? stationsData[stationId] : null;
        const station = stationInfo?.cn || stationInfo?.name
            ? stationInfo
            : stationFromData || { id: stationId };
        return Boolean(this.getStationCoords(station));
    },

    getCardPlaceholderHtml(station, lineInfo = {}, isCrossPlatform = false) {
        const stationId = station?.id || "";
        const stationName = station?.cn || station?.name || "";
        const lineId = lineInfo?.id || "";
        const lineColor = lineInfo?.lineColor || lineInfo?.color || "var(--primary-color)";
        const coordinates = this.getStationCoords(station);
        const coordinateValue = coordinates ? coordinates.join(",") : "";
        const extraClass = isCrossPlatform ? "hoisted-stacard" : "";
        const extraStyle = isCrossPlatform ? "margin: 0 0 12px 0;" : "margin: 8px 0 14px 0;";

        return `
            <div class="stacard-container stacard-minimap-box ${extraClass}"
                data-sid="${escapeHtml(stationId)}"
                data-sname="${escapeHtml(sanitizeText(stationName))}"
                data-lid="${escapeHtml(lineId)}"
                data-color="${escapeHtml(lineColor)}"
                data-coords="${escapeHtml(coordinateValue)}"
                style="${extraStyle}">
                <div class="stacard-loading-tip">
                    <span>正在加载车站地图...</span>
                </div>
            </div>
        `;
    },

    async renderCard(container, context = {}) {
        if (!container) return;
        try {
            await this.init();
        } catch (error) {
            container.innerHTML = "<div class=\"stacard-empty-box\"><span>车站坐标数据加载失败</span></div>";
            return;
        }
        this.destroyResizeObserver(container);

        const station = context.station || {
            id: context.id || context.stationId || container.dataset.sid || "",
            cn: context.cn || context.name || context.stationName || container.dataset.sname || ""
        };
        const stationName = sanitizeText(station.cn || station.name || container.dataset.sname || "");
        const lineColor = context.color || container.dataset.color || "var(--primary-color)";
        let coordinates = this.getStationCoords(station);

        if (!coordinates && container.dataset.coords) {
            const [lngRaw, latRaw] = container.dataset.coords.split(",");
            const lng = Number(lngRaw);
            const lat = Number(latRaw);
            if (Number.isFinite(lng) && Number.isFinite(lat)) {
                coordinates = [lng, lat];
            }
        }

        if (!coordinates) {
            container.innerHTML = "<div class=\"stacard-empty-box\"><span>暂无该站点地理坐标数据</span></div>";
            return;
        }

        const initialZoom = 15;
        let currentZoom = initialZoom;
        const minZoom = 12;
        const maxZoom = 18;
        const centerLng = coordinates[0];
        const centerLat = coordinates[1];

        container.innerHTML = `
            <div class="stacard-minimap-viewport" tabindex="0" aria-label="${escapeHtml(stationName)}周边地图">
                <div class="stacard-tiles-wrapper"></div>
                <div class="stacard-pin-marker" style="--marker-color: ${escapeHtml(lineColor)};">
                    <div class="stacard-pin-pulse"></div>
                    <div class="stacard-pin-dot"></div>
                    <div class="stacard-pin-label">${escapeHtml(stationName)}</div>
                </div>
                <div class="stacard-controls">
                    <button type="button" class="stacard-ctrl-btn zoom-in" aria-label="放大地图">+</button>
                    <button type="button" class="stacard-ctrl-btn zoom-out" aria-label="缩小地图">-</button>
                </div>
            </div>
        `;

        const viewport = container.querySelector(".stacard-minimap-viewport");
        const tilesElement = container.querySelector(".stacard-tiles-wrapper");

        const renderMap = () => {
            const width = viewport.clientWidth;
            const height = viewport.clientHeight;
            if (!width || !height) return;

            const centerPoint = WebMercator.lngLatToPoint(centerLng, centerLat, currentZoom);
            const startTileX = Math.floor((centerPoint.x - width / 2) / WebMercator.TILE_SIZE);
            const endTileX = Math.floor((centerPoint.x + width / 2) / WebMercator.TILE_SIZE);
            const startTileY = Math.floor((centerPoint.y - height / 2) / WebMercator.TILE_SIZE);
            const endTileY = Math.floor((centerPoint.y + height / 2) / WebMercator.TILE_SIZE);
            const maxTile = Math.pow(2, currentZoom);

            tilesElement.replaceChildren();
            for (let tileY = startTileY; tileY <= endTileY; tileY += 1) {
                if (tileY < 0 || tileY >= maxTile) continue;

                for (let tileX = startTileX; tileX <= endTileX; tileX += 1) {
                    const wrappedTileX = ((tileX % maxTile) + maxTile) % maxTile;
                    const tile = document.createElement("img");
                    tile.className = "stacard-tile-img";
                    tile.src = AMapTile.getTileUrl(wrappedTileX, tileY, currentZoom);
                    tile.alt = "";
                    tile.draggable = false;
                    tile.onerror = () => {
                        tile.style.opacity = "0";
                    };
                    tile.style.left = `${tileX * WebMercator.TILE_SIZE - centerPoint.x + width / 2}px`;
                    tile.style.top = `${tileY * WebMercator.TILE_SIZE - centerPoint.y + height / 2}px`;
                    tilesElement.appendChild(tile);
                }
            }
        };

        const changeZoom = (delta) => {
            const nextZoom = Math.max(minZoom, Math.min(maxZoom, currentZoom + delta));
            if (nextZoom === currentZoom) return;
            currentZoom = nextZoom;
            renderMap();
        };

        container.querySelector(".zoom-in").addEventListener("click", () => changeZoom(1));
        container.querySelector(".zoom-out").addEventListener("click", () => changeZoom(-1));
        viewport.addEventListener("wheel", (event) => {
            event.preventDefault();
            changeZoom(event.deltaY < 0 ? 1 : -1);
        }, { passive: false });
        viewport.addEventListener("dblclick", (event) => {
            event.preventDefault();
            changeZoom(1);
        });

        if (typeof ResizeObserver !== "undefined") {
            let rafId = 0;
            const scheduleRender = () => {
                if (rafId) return;
                rafId = requestAnimationFrame(() => {
                    rafId = 0;
                    renderMap();
                });
            };
            const resizeObserver = new ResizeObserver(scheduleRender);
            resizeObserver.observe(viewport);
            container._xiamenStaCardResizeObserver = {
                disconnect() {
                    if (rafId) {
                        cancelAnimationFrame(rafId);
                        rafId = 0;
                    }
                    resizeObserver.disconnect();
                }
            };
        }
        renderMap();
    },

    destroyResizeObserver(container) {
        container._xiamenStaCardResizeObserver?.disconnect();
        delete container._xiamenStaCardResizeObserver;
    },

    async renderPanelCards(panel, stationInfo) {
        const containers = panel?.querySelectorAll(".stacard-container") || [];
        await Promise.all([...containers].map((container) => this.renderCard(container, stationInfo)));
    }
};

window.XiamenStaCard = XiamenStaCard;
window.XIAMEN_STACARD = XiamenStaCard;
window.StaCard = XiamenStaCard;

export { XiamenStaCard };
