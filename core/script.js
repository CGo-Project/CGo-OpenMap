/**
 * CGo OpenMap - 核心矢量渲染与交互引擎 (core/script.js)
 */


const APP_VERSION = "270101.191742";
const originalTitle = document.title;
const originalDesc = document.querySelector('meta[name="description"]')?.getAttribute('content') || "CGo OpenMap";

// 用户最近点击查看的车站历史 ID 队列 (用于侧边栏吸附历史记录)
window.STATION_HISTORY = [];

/**
 * 从 GLOBAL_SCHEDULE_DATA 条目取出可点击的官网 URL。
 * 兼容字符串外链，以及带 url 字段的官方首末班结构对象。
 */
function resolveScheduleHref(entry) {
    if (!entry) return null;
    if (typeof entry === 'string') return entry;
    if (typeof entry === 'object' && typeof entry.url === 'string' && entry.url) return entry.url;
    return null;
}

const isCgoWmActive = () => !!window.CGoWMAdapter?.isActive?.();
const isCgoWmDesktop = () => window.innerWidth > 640 && isCgoWmActive();
let closingStationFromScript = false;
let cgoWmPanelsRegistered = false;

function getStationHistoryLimit() {
    const savedLimit = localStorage.getItem('cgo_openmap_history_limit') || localStorage.getItem('nal_sidebar_history_limit');
    const parsed = savedLimit ? parseInt(savedLimit, 10) : 5;
    return Number.isFinite(parsed) && parsed > 0 ? Math.min(9, parsed) : 5;
}

function formatStationWindowTitle(station) {
    if (!station) return '车站详情';
    const cn = typeof plainName === 'function' ? plainName(station.cn || '') : String(station.cn || '').replace(/<[^>]*>/g, '').trim();
    if (!cn) return '车站详情';
    if (/^[\x00-\x7F]+$/.test(cn)) return cn;
    if (cn.endsWith('站')) {
        const hasDuplicate = Object.values(processedStations || {}).some(other => {
            if (!other || other.id === station.id) return false;
            const otherCn = typeof plainName === 'function' ? plainName(other.cn || '') : String(other.cn || '').replace(/<[^>]*>/g, '').trim();
            return otherCn === cn;
        });
        if (hasDuplicate) {
            const isRail = (station.relatedLines && station.relatedLines.some(lid => lid === 'Rwy' || lid === 'Rwy2' || isSuburbanLine(lid))) || station.type === 'rdot';
            return isRail ? `${cn} (火车站)` : `${cn} (地铁站)`;
        }
        return cn;
    }
    return `${cn}站`;
}

function buildStationWindowMeta(station) {
    if (!station) return { title: '车站详情', lines: [] };
    const lines = [];
    const seen = new Set();
    const sortedIds = (station.relatedLines || []).slice().sort((a, b) => window.getLineSortIndex(a) - window.getLineSortIndex(b));
    sortedIds.forEach(lid => {
        if (seen.has(lid)) return;
        seen.add(lid);
        const line = (typeof linesData !== 'undefined' && Array.isArray(linesData))
            ? linesData.find(l => l.id === lid)
            : null;
        if (!line) return;
        lines.push({
            id: line.id,
            name: line.name || line.id,
            color: line.color || 'var(--primary-color, #00263b)'
        });
    });
    return {
        id: station.id,
        title: formatStationWindowTitle(station),
        lines
    };
}

function recordStationHistory(station, options = {}) {
    if (!station || !station.id) return;
    const preserveOrder = options.preserveOrder === true;
    const maxLimit = getStationHistoryLimit();
    const history = Array.isArray(window.STATION_HISTORY) ? window.STATION_HISTORY : [];
    if (history.includes(station.id)) {
        if (preserveOrder) return;
        window.STATION_HISTORY = history.filter(id => id !== station.id);
    } else {
        window.STATION_HISTORY = history.slice();
    }
    window.STATION_HISTORY.push(station.id);
    while (window.STATION_HISTORY.length > maxLimit) {
        window.STATION_HISTORY.shift();
    }
}

/**
 * 重建常驻侧边栏中的历史车站折叠面板列表
 */
function rebuildSidebarHistory() {
    const container = document.getElementById('sidebar-dynamic-content');
    if (!container) return;
    const panel = document.getElementById('info-panel');
    if (panel && container.contains(panel)) {
        document.body.appendChild(panel);
        panel.style.display = 'none';
    }
    container.innerHTML = '';
    if (isCgoWmActive()) {
        return;
    }
    if (!document.body.classList.contains('legend-pinned')) return;
    window.STATION_HISTORY.forEach(sid => {
        const station = processedStations[sid];
        if (!station) return;
        const sectionId = `station-section-${sid}`;
        const div = document.createElement('div');
        div.id = sectionId;
        div.className = 'panel-section station-history-section collapsed'; // 默认折叠
        div.dataset.sid = sid;
        let sectionTitle = station.cn + '站';
        if (sectionTitle.includes('站站')) {
            const isRail = station.relatedLines && station.relatedLines.some(lid => isSuburbanLine(lid));
            sectionTitle = isRail ? sectionTitle.replace('站站', '站 (火车站)') : sectionTitle.replace('站站', '站 (地铁站)');
        }
        div.innerHTML = `
            <div class="section-header" role="button" tabindex="0" aria-expanded="false">
                <span class="section-title-text"></span>
                <span class="header-color-squares"></span>
                <cgo-icon name="expand-more" class="section-arrow"></cgo-icon>
            </div>
            <div class="section-body">
                <div class="station-history-detail-trigger" role="button" tabindex="0" style="padding:20px;text-align:center;color:var(--text-light);font-size:12px;cursor:pointer;border:1px dashed var(--divider);margin:10px;border-radius:6px;">点击此处查看详情</div>
            </div>
        `;
        div.querySelector('.section-title-text').textContent = sectionTitle;
        const squaresContainer = div.querySelector('.header-color-squares');
        (station.relatedLines || []).slice().sort((a, b) => window.getLineSortIndex(a) - window.getLineSortIndex(b)).forEach(lid => {
            const line = linesData.find(l => l.id === lid);
            if (!line) return;
            const square = document.createElement('span');
            square.className = 'header-color-square';
            square.style.background = line.color;
            square.title = line.name;
            squaresContainer.appendChild(square);
        });
        div.querySelector('.station-history-detail-trigger').addEventListener('click', () => selectStation(sid));
        container.appendChild(div);
    });
}

/**
 * 获取当前处于激活状态的城市配置与业务对象
 * @returns {Object} 激活城市对象（包含排序、连通关系、外链生成器等）
 */
function getActiveCity() {
    let registryData = null;
    if (typeof window.getCurrentCityData === 'function') {
        registryData = window.getCurrentCityData();
    }
    const runtimeCity = window.CURRENT_CITY || (registryData?.id === 'shanghai' ? window.SHANGHAI_CITY : window.BEIJING_CITY) || {};

    let currentMeta = {};
    if (typeof window !== 'undefined' && window._GLOBAL_LINE_META) {
        currentMeta = window._GLOBAL_LINE_META;
    } else if (typeof linesData !== 'undefined' && Array.isArray(linesData)) {
        currentMeta = linesData.reduce((acc, l) => {
            if (l.name && !acc[l.name]) {
                acc[l.name] = { id: l.id, svg: l.svg, svgclr: l.svgclr, svgtext: l.svgtext, company: l.company, color: l.color };
            }
            return acc;
        }, {});
    }

    const defaultFallback = {
        id: 'beijing',
        name: '北京',
        center: { x: 900, y: 640 },
        defaultScale: 1.1,
        mapSize: { width: 1850, height: 1300 },
        searchCity: '北京',
        maintainers: [
            { name: "NaL - CentralGo", role: "城市主理人" },
            { name: "SierraQin", role: "运营数据支持" },
            { name: "Freedom Space", role: "市郊铁路校对" }
        ],
        LINE_META: currentMeta,
        LINE_SORT_ORDER: [],
        LINE_SYNC_GROUPS: [],
        SUBURBAN_LINES: [],
        MERGE_STATIONS: [],
        CROSS_PLATFORM_STATIONS: [],
        getNavigationUrl: (name, isR) => `https://uri.amap.com/search?keyword=${encodeURIComponent(name + (isR ? '' : '地铁站'))}&city=${encodeURIComponent(registryData?.searchCity || '北京')}`,
        getRailway12306Url: (name) => `https://kyfw.12306.cn/otn/leftTicket/init?linktypeid=dc&fs=${encodeURIComponent(name.replace(/站$/, ''))}`,
        getSuburbanLinks: () => null,
        dataFiles: {
            // 只有北京本身才回落到北京的站名库（避免其他城市 404）。
            // 注意：当前城市 ID 是 city/data.js 闭包内的私有变量，这里拿不到，必须用注册表数据判定
            stanameCsvUrl: ((registryData?.id || 'beijing') === 'beijing') ? './city/beijing/staname.csv' : null,
            amapDataUrl: ((registryData?.id || 'beijing') === 'beijing') ? './city/beijing/amap_data.json' : null
        },
        formatOwnerName: (name) => name,
        formatCompanyString: (list) => [...new Set(list)].join('，')
    };

    const merged = Object.assign({}, defaultFallback, registryData || {}, runtimeCity);
    if (!merged.LINE_META || Object.keys(merged.LINE_META).length === 0) {
        merged.LINE_META = currentMeta;
    }
    return merged;
}

window.getActiveCity = getActiveCity;

/**
 * 获取指定线路在当前城市中的展示排序索引
 * @param {string} lineId - 线路 ID
 * @returns {number} 排序序号 (数值越小越靠前)
 */
window.getLineSortIndex = function (lineId) {
    const city = getActiveCity();
    if (typeof city.getLineSortIndex === 'function') {
        return city.getLineSortIndex(lineId);
    }
    const sortOrder = city.LINE_SORT_ORDER || [];
    const index = sortOrder.indexOf(lineId);
    return index === -1 ? 9999 : index;
};

// 全局响应式属性代理
Object.defineProperty(window, 'LINE_SORT_ORDER', {
    get() { return getActiveCity().LINE_SORT_ORDER || []; },
    set(val) { const c = getActiveCity(); if (c) c.LINE_SORT_ORDER = val; },
    configurable: true
});
let _manualLineMeta = null;
Object.defineProperty(window, 'LINE_META', {
    get() {
        if (_manualLineMeta) return _manualLineMeta;
        if (typeof window !== 'undefined' && window._GLOBAL_LINE_META) return window._GLOBAL_LINE_META;
        return getActiveCity().LINE_META || {};
    },
    set(val) {
        _manualLineMeta = val;
        const c = getActiveCity();
        if (c) c.LINE_META = val;
    },
    configurable: true
});
Object.defineProperty(window, 'LINE_SYNC_GROUPS', {
    get() { return getActiveCity().LINE_SYNC_GROUPS || []; },
    set(val) { const c = getActiveCity(); if (c) c.LINE_SYNC_GROUPS = val; },
    configurable: true
});

/**
 * 车站 SVG 图标模板字典
 * 包括：换乘站(tsf)、虚拟换乘站(tsfo)、普通站(dot)、暂缓开通站(no)、国铁火车站(rdot)
 */
// 车站图元模板的唯一真源在 core/station-icons.js，OpenMap Editor 编辑器共用同一份，
// 以保证编辑器画布上的图元尺寸与配色就是线路图上的真实效果。
const { SVGTemplates } = window.CGoStationIcons;

// 折线倒角算法与半径常量的唯一真源在 core/path-geometry.js，
// OpenMap Editor 编辑器共用同一份实现以保证「所见即所得」。此处仅取引用。
const { RADIUS_90, RADIUS_45 } = window.CGoPathGeometry;

// 转义、读屏播报、动效偏好与焦点工具的唯一真源在 core/a11y.js（须早于本文件加载）
const { escapeHtml, safeNameHtml, plainName, announce, prefersReducedMotion, focusElement } = window.CGoA11y;

/**
 * 交路（way）模型：一条线路的 1～99 条运营交路（stationIds-way1 … -way99）、
 * 走向与交路的归属、以及「点某个车站该亮哪些交路」的判定，唯一真源都在
 * core/line-routing.js（须早于本文件加载）。
 *
 * 以前这些判断散落在本文件各处，且写死了 way1 / way2：点支线车站时会把
 * 自己那条交路淡出、只留主干，或者把另一条支线也一起点亮。现在统一走交路模型：
 *   点主干车站  → 经过它的交路 = 全部交路 → 主线、支线一起亮；
 *   点支线车站  → 只亮这条交路 → 支线 + 它贯通的主线区段。
 */
const CGoRouting = window.CGoLineRouting;

/** 线路的全部交路（缺交路模块时按单交路兜底，保证页面仍可渲染） */
const lineWays = (line) => (CGoRouting
    ? CGoRouting.ways(line)
    : [{ key: 'way1', index: 1, ids: (line && line.stationIds) || [], distances: (line && line.distances) || [] }]);

/** 线路涉及的全部车站（跨交路去重） */
const lineAllStationIds = (line) => (CGoRouting
    ? CGoRouting.allStationIds(line)
    : Array.from(new Set(lineWays(line).reduce((acc, w) => acc.concat(w.ids), []))));

/** 经过某站的交路；同一站可能同时属于多条交路（主干共用区段） */
const lineWaysOfStation = (line, sid) => (CGoRouting
    ? CGoRouting.waysOfStation(line, sid)
    : lineWays(line).filter((w) => w.ids.includes(sid)));

/** 交路显示名（优先 wayNames，其次按首末站名推导） */
const lineWayLabel = (line, way) => (CGoRouting ? CGoRouting.wayLabel(line, way, processedStations) : '');

/**
 * 规范化 SVG 徽标文件路径
 * @param {string} filename - 文件名或路径
 * @returns {string} 统一格式后的 assets 路径
 */
const getSvgPath = (filename) => {
    if (!filename) return '';
    if (/^(https?:|\/|\.\/)/.test(filename)) {
        return filename;
    }
    const clean = filename.replace(/^(\.\/)?(assets\/svg\/|svg\/)/, '');
    return `./assets/svg/${clean}`;
};
window.getSvgPath = getSvgPath;

// DOM 核心容器元素引用
const mapContainer = document.getElementById('map-container');
const mapContent = document.getElementById('map-content');
const svgLayer = document.getElementById('lines-layer');
const stationsLayer = document.getElementById('stations-layer');
const labelsLayer = document.getElementById('labels-layer');
const infoPanel = document.getElementById('info-panel');
const lineTooltip = document.getElementById('line-tooltip');
const lineTooltipImg = document.getElementById('line-tooltip-img');

// 运行时状态变量
let processedStations = {};      // 归并拓扑后的车站字典 (Key: sid)
let currentScale = 1.1;           // 当前缩放比例
let currentX = 0;                 // 当前画布 X 轴平移像素
let currentY = 0;                 // 当前画布 Y 轴平移像素
let tooltipTimer = null;          // 悬停线路徽标隐藏定时器
let lastSelectedStationId = null; // 当前选中的车站 ID
let HeadlessSvgRenderer = null;
let isMapDragging = false;        // 地图是否处于拖拽状态

const DEFAULT_MIN_SCALE = 0.5;
const DEFAULT_MAX_SCALE = 3.0;
const ABSOLUTE_MIN_SCALE = 0.05;
let scaleLimitsOverride = null;

/**
 * 解析百分比形式的缩放值（如 80 -> 0.8、"80%" -> 0.8）；非正或非法返回 null。
 */
function parseZoomPercentValue(raw) {
    if (typeof raw === 'number') {
        return Number.isFinite(raw) && raw > 0 ? raw / 100 : null;
    }
    if (typeof raw === 'string') {
        const trimmed = raw.trim();
        if (!trimmed) return null;
        const normalized = trimmed.endsWith('%') ? trimmed.slice(0, -1).trim() : trimmed;
        if (!/^\+?\d+(?:\.\d+)?$/.test(normalized)) return null;
        const num = Number(normalized);
        return Number.isFinite(num) && num > 0 ? num / 100 : null;
    }
    return null;
}

/**
 * 解析倍率或百分比形式的缩放值（兼容旧字段 minScale / maxScale）。
 */
function parseScaleNumberValue(raw) {
    if (typeof raw === 'string' && raw.trim().endsWith('%')) {
        return parseZoomPercentValue(raw);
    }
    if (typeof raw === 'number') {
        return Number.isFinite(raw) && raw > 0 ? raw : null;
    }
    return null;
}

/**
 * 当前城市允许的缩放范围。
 * 优先级：临时覆盖 > minZoomPercent / maxZoomPercent（百分比）> minScale / maxScale（兼容旧倍率）> 缺省 50% ~ 300%。
 */
function getScaleLimits(cityOverride) {
    let min;
    let max;
    if (!cityOverride && scaleLimitsOverride && Number.isFinite(scaleLimitsOverride.min) && Number.isFinite(scaleLimitsOverride.max)) {
        min = scaleLimitsOverride.min;
        max = scaleLimitsOverride.max;
    } else {
        const city = cityOverride || getActiveCity() || {};
        min = parseZoomPercentValue(city.minZoomPercent)
            ?? parseScaleNumberValue(city.minScale)
            ?? DEFAULT_MIN_SCALE;
        max = parseZoomPercentValue(city.maxZoomPercent)
            ?? parseScaleNumberValue(city.maxScale)
            ?? DEFAULT_MAX_SCALE;
    }
    min = Math.max(ABSOLUTE_MIN_SCALE, min);
    max = Math.max(min, max);
    return {
        min,
        max,
        minPercent: Math.round(min * 10000) / 100,
        maxPercent: Math.round(max * 10000) / 100
    };
}

function clampScale(v) {
    const { min, max } = getScaleLimits();
    if (!Number.isFinite(v)) {
        return Number.isFinite(currentScale) ? Math.min(max, Math.max(min, currentScale)) : min;
    }
    return Math.min(max, Math.max(min, v));
}

/**
 * 以视口中心为锚点应用缩放并同步控件状态。
 */
function applyCenteredScale(targetScale, options = {}) {
    const { animate = false } = options;
    const prevScale = Number.isFinite(currentScale) && currentScale > 0 ? currentScale : 1;
    const newScale = clampScale(Number(targetScale));
    if (Math.abs(newScale - prevScale) < 1e-6) {
        syncZoomControls();
        return false;
    }
    if (animate && mapContent) mapContent.classList.add('animate-zoom');
    if (mapContainer && mapContainer.clientWidth > 0 && mapContainer.clientHeight > 0) {
        const containerW = mapContainer.clientWidth;
        const containerH = mapContainer.clientHeight;
        const oldOffsetX = (containerW / 2) - currentX;
        const oldOffsetY = (containerH / 2) - currentY;
        const scaleRatio = newScale / prevScale;
        currentX = (containerW / 2) - (oldOffsetX * scaleRatio);
        currentY = (containerH / 2) - (oldOffsetY * scaleRatio);
    }
    currentScale = newScale;
    if (typeof enforceBoundaries === 'function' && mapContainer) enforceBoundaries();
    if (typeof updateMapTransform === 'function' && mapContent) updateMapTransform();
    syncZoomControls();
    return true;
}

/**
 * 同步缩放滑块、数值文本与放大/缩小按钮极限禁用态。
 */
function syncZoomControls() {
    const { min, max } = getScaleLimits();
    const clamped = Math.min(max, Math.max(min, Number.isFinite(currentScale) ? currentScale : min));
    const pct = Math.round(clamped * 100);
    const minPct = Math.round(min * 100);
    const maxPct = Math.round(max * 100);
    const locked = (max - min) < 1e-4;

    const mzSlider = document.getElementById('mz-slider');
    if (mzSlider) {
        mzSlider.min = String(min);
        mzSlider.max = String(max);
        mzSlider.step = 'any';
        mzSlider.value = String(clamped);
        mzSlider.disabled = locked;
        mzSlider.setAttribute('aria-valuemin', String(minPct));
        mzSlider.setAttribute('aria-valuemax', String(maxPct));
        mzSlider.setAttribute('aria-valuenow', String(pct));
        mzSlider.setAttribute('aria-valuetext', `${pct}%`);
    }

    const zoomVal = document.getElementById('zoom-val');
    if (zoomVal) zoomVal.innerText = pct + '%';

    const atMax = clamped >= max - 1e-4;
    const atMin = clamped <= min + 1e-4;
    const btnIn = document.getElementById('mz-in');
    if (btnIn) {
        btnIn.removeAttribute('disabled');
        btnIn.setAttribute('aria-disabled', String(atMax));
        btnIn.classList?.toggle('is-disabled', atMax);
        btnIn.title = atMax ? `已达最大缩放 (${maxPct}%)` : '放大';
    }
    const btnOut = document.getElementById('mz-out');
    if (btnOut) {
        btnOut.removeAttribute('disabled');
        btnOut.setAttribute('aria-disabled', String(atMin));
        btnOut.classList?.toggle('is-disabled', atMin);
        btnOut.title = atMin ? `已达最小缩放 (${minPct}%)` : '缩小';
    }
}

/**
 * 供「开通历史」等临时放宽视口的工具使用，替代直接篡改城市配置对象。
 */
function setScaleLimitsOverride(limits) {
    if (!limits || typeof limits !== 'object') return false;
    const min = Number(limits.min);
    const max = Number(limits.max);
    if (!Number.isFinite(min) || !Number.isFinite(max)) return false;
    const safeMin = Math.max(ABSOLUTE_MIN_SCALE, min);
    scaleLimitsOverride = { min: safeMin, max: Math.max(safeMin, max) };
    syncZoomControls();
    return true;
}

function clearScaleLimitsOverride(options = {}) {
    scaleLimitsOverride = null;
    if (options && options.skipTransform) {
        currentScale = clampScale(currentScale);
        syncZoomControls();
        return;
    }
    if (!applyCenteredScale(currentScale, { animate: false })) {
        syncZoomControls();
    }
}

/**
 * 初始化车站卡片系统 (StaCard API)
 */
async function initStaCardSystem() {
    const city = getActiveCity();
    if (typeof city.initStaCard === 'function') {
        try {
            await city.initStaCard();
        } catch (e) {
            console.warn("[StaCard] 城市车站卡片初始化异常:", e);
        }
    }
}

/**
 * 应用城市开通时刻表 (城市可选能力)
 *
 * 未开通区段与车站的预计开通时刻由各城 data_opening.js 维护，
 * 共享层 core/shared/station/opening-schedule.js 负责按当前时刻把状态转为
 * 已开通或保持未开通。这里只提供通用入口，未接入该能力的城市整段不产生任何影响。
 * 在模块顶层、init() 之前调用：既要早于 processData()，让派生出的车站站型与经停线路
 * 与最终状态一致；也要早于 DOMContentLoaded，好让 core/notice.js 推送「新开通线路」通知时
 * 能读到本次已生效的条目。
 */
function applyOpeningSchedule() {
    if (!window.CGoOpening || typeof window.CGoOpening.applySchedule !== 'function') return;
    const schedule = (typeof CGO_OPENING_SCHEDULE !== 'undefined') ? CGO_OPENING_SCHEDULE : [];
    window.CGoOpening.applySchedule(schedule);
}

/**
 * 应用站名更名的定时回退 (城市可选能力)
 *
 * 站点数据存的是更名后的现名；更名日之前由 core/shared/station/rename-schedule.js
 * 按沿革里的 rename 事件把显示名回退成旧名，到点整页刷新即可切换到新名。
 * 同样要早于 processData()，否则派生数据（站名索引、检索别名）会先按新名建好。
 */
function applyRenameSchedule() {
    if (!window.CGoRenameSchedule || typeof window.CGoRenameSchedule.apply !== 'function') return;
    window.CGoRenameSchedule.apply();
}

/**
 * 地图总入口初始化函数 (Main Initialization)
 */
async function init() {
    await initStaCardSystem();
    initGeoSystem();
    processData();
    await loadStationAliases();

    renderScatteredObjects();
    renderLines();
    renderNotOpenLines();
    renderVirtualConnectors();
    renderStations();

    renderLegend();
    currentScale = clampScale(currentScale);
    bindEvents();
    initInputControls()
    initTheme();
    centerMap();
    syncZoomControls();
    handleUrlParams();
}

/**
 * 解析并处理 URL 中的快捷定位与激活参数
 * 支持格式: ?=nmlsta&{lineId}&{stationId} 或 ?=nmlsta&{lineId}&{stationId}tab2
 */
function handleUrlParams() {
    const search = window.location.search;
    if (!search.startsWith('?=')) return;

    // 格式: ?=属性&lineid&stationid[&city=xxx]
    const params = search.substring(2).split('&');
    if (params.length < 3) return;

    const attr = params[0]; // nmlsta
    const lineId = params[1];
    let stationId = decodeURIComponent(params[2] || '').split('=')[0];
    let tabIndex = 0;

    // 解析 tab 后缀 (例如 M123tab2 代表直接打开第2个选项卡)
    const tabMatch = stationId.match(/^(.*?)(tab(\d+))?$/);
    if (tabMatch) {
        stationId = tabMatch[1];
        if (tabMatch[3]) {
            // URL 中是 1-based index (tab1, tab2...), 转换为 0-based
            tabIndex = parseInt(tabMatch[3]) - 1;
        }
    }

    // 验证车站是否存在并延时触发平滑飞跃居中
    if (processedStations && processedStations[stationId]) {
        console.log(`URL Activation: Activating station ${stationId} on ${attr} with tab index ${tabIndex}`);
        setTimeout(() => {
            selectStation(stationId, undefined, undefined, tabIndex);
        }, 100);
    } else {
        console.warn(`URL Activation: Station ${stationId} not found, ignoring.`);
    }
}

/**
 * 立即隐藏悬停线路徽标的气泡提示
 */
function hideLineTooltipNow() {
    if (tooltipTimer) {
        clearTimeout(tooltipTimer);
        tooltipTimer = null;
    }
    if (lineTooltip) {
        lineTooltip.style.display = 'none';
    }
}

/**
 * 异步加载并解析历史曾用站名与拼音别名库 (staname.csv)
 * 作用：建立旧站名、别名、历史更名与当前标准站名的多对一映射，增强搜索识别度
 */
async function loadStationAliases() {
    const csvUrl = getActiveCity()?.dataFiles?.stanameCsvUrl;
    if (!csvUrl) return;
    try {
        const response = await fetch(csvUrl);
        if (!response.ok) return;
        const [headerLine, ...rows] = (await response.text()).split(/\r?\n/);
        if (!headerLine || !rows.length) return;

        const headers = headerLine.split(',').map(h => h.trim());
        const chIndex = headers.indexOf('ch');
        const yearIndexes = headers.map((h, i) => /^20\d{2}$/.test(h) ? i : -1).filter(i => i !== -1);
        if (chIndex === -1 || !yearIndexes.length) return;

        const aliasMap = {};
        for (const row of rows) {
            const cols = row.split(',');
            const cnName = cols[chIndex]?.trim();
            if (!cnName) continue;
            const aliases = (aliasMap[cnName] ||= new Set());
            yearIndexes.forEach(idx => {
                const val = cols[idx]?.trim();
                if (val && val !== '\\') aliases.add(val);
            });
        }

        Object.values(processedStations).forEach(s => {
            if (aliasMap[s.cn]) s.aliases = Array.from(aliasMap[s.cn]);
        });
        console.log("成功加载车站旧名数据库。");
    } catch (e) {
        console.warn("历史站名数据加载失败:", e);
    }
}

/**
 * 绑定搜索栏输入事件与图例面板交互
 * 包含：拼音音调剥离、常用缩写标准化、模糊匹配打分与高亮列表生成
 */
function bindSearchAndLegendEvents() {
    const searchInput = document.getElementById('station-search-input');
    const searchResults = document.getElementById('search-results-list');
    const clearBtn = document.getElementById('search-clear-btn');
    const legendContent = document.getElementById('legend-content');
    if (searchInput && searchResults && clearBtn) {
        /**
         * 标准化搜索文本：统一转小写、剥离音调、替换常见英文缩写
         */
        const normalizeSearchText = (input) => {
            if (!input) return "";
            // 站名中的 <br> 只是排版换行，检索时按空格处理
            let s = input.replace(/<br\s*\/?>/gi, " ").toLowerCase();
            s = s.replace(/[ɑɑ̌ɑ̄]/g, 'a');
            s = s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
            s = s.replace(/railway|rail/g, 'rwy');
            s = s.replace(/station/g, 'sta');
            s = s.replace(/international/g, "int'l");
            s = s.replace(/university/g, 'univ');
            s = s.replace(/technology/g, 'tech');
            return s.replace(/[\s\.\'\(\)\-]/g, '');
        };
        /**
         * 模糊搜索打分算法：完全包含得 100 分，子序列顺序包含得 50 分，否则得 0 分
         */
        const calculateScore = (search, target) => {
            if (!search || !target) return 0;
            if (target.includes(search)) return 100;
            let searchIdx = 0;
            let targetIdx = 0;
            while (searchIdx < search.length && targetIdx < target.length) {
                if (search[searchIdx] === target[targetIdx]) {
                    searchIdx++;
                }
                targetIdx++;
            }
            return searchIdx === search.length ? 50 : 0;
        };
        // combobox 状态：当前键盘高亮的候选项，以及结果列表的展开 / 收起
        const setActiveOption = (option) => {
            searchResults.querySelectorAll('.search-item.kbd-active').forEach(el => {
                el.classList.remove('kbd-active');
                el.setAttribute('aria-selected', 'false');
            });
            if (option) {
                option.classList.add('kbd-active');
                option.setAttribute('aria-selected', 'true');
                searchInput.setAttribute('aria-activedescendant', option.id);
                option.scrollIntoView({ block: 'nearest' });
            } else {
                searchInput.removeAttribute('aria-activedescendant');
            }
        };
        const setListOpen = (open) => {
            searchResults.style.display = open ? 'block' : 'none';
            searchInput.setAttribute('aria-expanded', open ? 'true' : 'false');
            if (!open) setActiveOption(null);
        };
        searchInput.oninput = (e) => {
            const rawVal = e.target.value;
            const cleanVal = normalizeSearchText(rawVal);
            searchResults.innerHTML = '';
            setActiveOption(null);
            if (rawVal.trim().length > 0) {
                clearBtn.style.display = 'block';
                setListOpen(true);
            } else {
                clearBtn.style.display = 'none';
                setListOpen(false);
                return;
            }
            const matchResults = [];
            for (let sid in processedStations) {
                const s = processedStations[sid];
                let maxScore = 0;
                if (s.cn && s.cn.includes(rawVal.trim())) maxScore = 100;
                if (s.en) {
                    const stationEnClean = normalizeSearchText(s.en);
                    maxScore = Math.max(maxScore, calculateScore(cleanVal, stationEnClean));
                }
                if (maxScore < 100 && s.aliases) {
                    for (let alias of s.aliases) {
                        const aliasClean = normalizeSearchText(alias);
                        maxScore = Math.max(maxScore, calculateScore(cleanVal, aliasClean));
                        if (maxScore === 100) break;
                    }
                }
                if (maxScore < 100 && s.siblings && Array.isArray(s.siblings)) {
                    for (let sib of s.siblings) {
                        if (sib.cn && sib.cn.includes(rawVal.trim())) {
                            maxScore = 100;
                            break;
                        }
                        if (sib.en) {
                            const sibEnClean = normalizeSearchText(sib.en);
                            maxScore = Math.max(maxScore, calculateScore(cleanVal, sibEnClean));
                            if (maxScore === 100) break;
                        }
                    }
                }
                if (maxScore > 0) {
                    matchResults.push({ station: s, score: maxScore });
                }
            }
            if (matchResults.length === 0) {
                searchResults.innerHTML = '<div role="presentation" style="padding:10px;color:var(--text-light);font-size:12px;text-align:center">未找到相关车站</div>';
                announce('未找到相关车站');
                return;
            }
            matchResults.sort((a, b) => {
                if (b.score !== a.score) return b.score - a.score;
                return a.station.cn.length - b.station.cn.length;
            });
            let listHtml = '';
            matchResults.forEach((item, optionIndex) => {
                const s = item.station;
                let svgsHtml = '';
                if (s.relatedLines) {
                    const sortedLines = [...s.relatedLines].sort((a, b) => window.getLineSortIndex(a) - window.getLineSortIndex(b));
                    sortedLines.forEach(lid => {
                        const lineInfo = linesData.find(l => l.id === lid);
                        if (lineInfo) {
                            const svgFile = lineInfo.svg || (LINE_META[lineInfo.name] && LINE_META[lineInfo.name].svg);
                            if (svgFile) {
                                const meta = getLineSvgMeta(svgFile || lineInfo.id);
                                const styleStr = meta ? `--svgclr:${meta.svgclr};--svgtext:${meta.svgtext};` : '';
                                svgsHtml += `<span class="svg-icon-placeholder search-line-icon" data-src="${getSvgPath(svgFile)}" style="${styleStr}"></span>`;
                            }
                        }
                    });
                }
                let nameHtml = safeNameHtml(s.cn);
                if (s.en) nameHtml += ` <span lang="en" style="font-size:12px;color:var(--text-light);">${safeNameHtml(s.en.replace(/<br>/gi, ' '))}</span>`;
                let itemClass = 'search-item';
                if (s.type === 'no') {
                    nameHtml += ' <span style="font-size:12px;color:var(--not-open-text);">(暂未开通)</span>';
                    itemClass += ' pending';
                }
                listHtml += `
                    <div class="${itemClass}" data-sid="${escapeHtml(s.id)}" role="option" id="search-option-${optionIndex}" aria-selected="false">
                        ${svgsHtml}
                        <span class="search-item-text">${nameHtml}</span>
                    </div>
                `;
            });
            searchResults.innerHTML = listHtml;
            injectInlineSvgs(searchResults);
            announce(`找到 ${matchResults.length} 个车站`);
        };
        // 键盘：上下键在候选项间移动，回车选中（无高亮项时取第一项），Esc 先收起列表
        searchInput.onkeydown = (e) => {
            // 输入法组词期间的回车 / 方向键属于候选窗，不接管
            if (e.isComposing || e.keyCode === 229) return;
            const options = Array.from(searchResults.querySelectorAll('.search-item'));
            const isOpen = searchResults.style.display === 'block';
            const current = searchResults.querySelector('.search-item.kbd-active');
            if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                if (!isOpen || !options.length) return;
                e.preventDefault();
                const idx = options.indexOf(current);
                const next = e.key === 'ArrowDown'
                    ? (idx + 1) % options.length
                    : (idx <= 0 ? options.length - 1 : idx - 1);
                setActiveOption(options[next]);
            } else if (e.key === 'Enter') {
                if (!isOpen || !options.length) return;
                e.preventDefault();
                (current || options[0]).click();
            } else if (e.key === 'Escape') {
                // 列表未展开时不拦截，交给外层关闭图例面板
                if (!isOpen) return;
                e.preventDefault();
                e.stopPropagation();
                setListOpen(false);
            }
        };
        clearBtn.onclick = () => {
            searchInput.value = '';
            searchResults.innerHTML = '';
            setListOpen(false);
            clearBtn.style.display = 'none';
            searchInput.focus();
        };
        searchResults.onclick = (e) => {
            const item = e.target.closest('.search-item');
            if (item) {
                const sid = item.dataset.sid;
                selectStation(sid);
                if (isCgoWmActive()) {
                    if (isCgoWmDesktop() && window.CGoWMAdapter.isSidebar('legend')) {
                        searchInput.value = '';
                        setListOpen(false);
                        clearBtn.style.display = 'none';
                    } else {
                        window.CGoWMAdapter.close('legend');
                        if (document.activeElement === searchInput) searchInput.blur();
                    }
                } else if (document.body.classList.contains('legend-pinned')) {
                    searchInput.value = '';
                    setListOpen(false);
                    clearBtn.style.display = 'none';
                } else {
                    document.getElementById('legend-overlay').style.display = 'none';
                    // selectStation 可能已把焦点移到信息板标题，只在焦点仍留在搜索框时才收起键盘
                    if (document.activeElement === searchInput) searchInput.blur();
                }
            }
        };
    }
    if (legendContent) {
        // 折叠头 / 线路头的 aria-expanded 随容器 class 自动同步（幂等，只挂一次观察器）
        window.CGoA11y.observeDisclosures(legendContent);
        const gridItems = legendContent.querySelectorAll('.legend-item');
        gridItems.forEach(item => {
            item.onclick = (e) => {
                e.stopPropagation();
                try {
                    const targets = JSON.parse(item.dataset.targets);
                    clearHighlights();
                    let targetX = null;
                    let targetY = null;
                    if (targets && targets.length > 0) {
                        let foundAny = false;
                        targets.forEach((lineId, index) => {
                            const success = highlightLine(lineId);
                            if (success) foundAny = true;
                            if (index === 0) {
                                const lineData = linesData.find(l => l.id === lineId);
                                if (lineData) {
                                    let firstStationId = lineAllStationIds(lineData)[0];
                                    if (firstStationId) {
                                        const s = processedStations[firstStationId];
                                        if (s) {
                                            targetX = s.x;
                                            targetY = s.y;
                                        }
                                    }
                                }
                            }
                        });
                        if (targetX !== null && targetY !== null) {
                            const viewportW = mapContainer.clientWidth;
                            const viewportH = mapContainer.clientHeight;
                            currentX = (viewportW / 2) - (targetX * currentScale);
                            currentY = (viewportH / 2) - (targetY * currentScale);
                            mapContent.classList.add('animate-zoom');
                            enforceBoundaries();
                            updateMapTransform();
                            setTimeout(() => mapContent.classList.remove('animate-zoom'), 300);
                        }
                    }
                } catch (err) {
                    console.error("Legend interaction error", err);
                } finally {
                    if (isCgoWmActive()) {
                        if (!isCgoWmDesktop() || !window.CGoWMAdapter.isSidebar('legend')) {
                            const hadFocus = item.contains(document.activeElement);
                            window.CGoWMAdapter.close('legend');
                            if (hadFocus) focusElement(mapContainer);
                        }
                    } else if (!document.body.classList.contains('legend-pinned')) {
                        const hadFocus = item.contains(document.activeElement);
                        document.getElementById('legend-overlay').style.display = 'none';
                        // 浮层收起后焦点所在的条目已不可见，交给地图本身（方向键可直接平移）
                        if (hadFocus) focusElement(mapContainer);
                    }
                }
            };
        });
        const fixedHeaders = legendContent.querySelectorAll('.panel-section:not(.station-history-section) .section-header');
        fixedHeaders.forEach(header => {
            header.onclick = (e) => {
                const section = header.parentElement;
                section.classList.toggle('collapsed');
            };
        });
        const dynamicContainer = document.getElementById('sidebar-dynamic-content');
        if (dynamicContainer) {
            dynamicContainer.onclick = (e) => {
                const header = e.target.closest('.section-header');
                if (!header) return;
                const section = header.closest('.station-history-section');
                if (!section) return;
                e.stopPropagation();
                const sid = section.dataset.sid;
                if (section.classList.contains('collapsed')) {
                    if (sid) selectStation(sid);
                } else {
                    resetMapState();
                }
            };
        }
    }
}
const SEARCH_BAR_HTML = `
    <div class="search-container">
        <div class="search-input-wrapper">
            <input type="text" id="station-search-input" placeholder="请输入需要查找的站名" autocomplete="off"
                role="combobox" aria-label="搜索车站" aria-autocomplete="list" aria-expanded="false" aria-controls="search-results-list">
            <button type="button" id="search-clear-btn" title="清空" aria-label="清空搜索" style="display:none;">
                <cgo-icon name="close" size="16"></cgo-icon>
            </button>
        </div>
    </div>
    <div id="search-results-list" role="listbox" aria-label="搜索结果"></div>
`;
function renderPinModeTree() {
    const container = document.getElementById('legend-content');
    if (!container) return;
    const panel = document.getElementById('info-panel');
    if (panel && panel.closest('#legend-content')) {
        document.body.appendChild(panel);
        panel.style.display = 'none';
    }
    const sortedLines = [...linesData].sort((a, b) => {
        return window.getLineSortIndex(a.id) - window.getLineSortIndex(b.id);
    });
    let treeInnerHtml = '<div class="pin-tree-container">';
    sortedLines.forEach(line => {
        if (line.isVirtual || line.name === '中国铁路') return;
        const stationIds = lineAllStationIds(line);
        if (stationIds.length === 0) return;
        let stationsHtml = '';
        stationIds.forEach(sid => {
            const s = processedStations[sid];
            if (s) {
                const pendingClass = s.type === 'no' ? 'pending' : '';
                const extraText = s.type === 'no' ? ' <span style="font-size:10px;opacity:0.7">(未开通)</span>' : '';
                stationsHtml += `
                    <button type="button" class="tree-station-item ${pendingClass}" data-sid="${escapeHtml(sid)}" data-ctx-longpress>
                        <span class="tree-station-dot" style="background-color:${s.type === 'no' ? 'var(--not-open-color)' : ''}"></span>
                        <span>${safeNameHtml(s.cn)}${extraText}</span>
                    </button>
                `;
            }
        });
        treeInnerHtml += `
            <div class="tree-line-group" data-line-id="${escapeHtml(line.id)}">
                <button type="button" class="tree-line-header" aria-expanded="false" data-ctx-longpress>
                    <span class="tree-line-color" style="background-color: ${escapeHtml(line.color)}"></span>
                    <span class="tree-line-name">${escapeHtml(line.name)}</span>
                    <cgo-icon name="expand-more" class="tree-arrow"></cgo-icon>
                </button>
                <div class="tree-station-list">${stationsHtml}</div>
            </div>
        `;
    });
    treeInnerHtml += '</div>';
    let finalHtml = '';
    finalHtml += createPanelSection('搜索', SEARCH_BAR_HTML, true);
    finalHtml += createPanelSection('图例', treeInnerHtml, true);
    finalHtml += '<div id="sidebar-dynamic-content"></div>';
    container.innerHTML = finalHtml;
    rebuildSidebarHistory();
    container.querySelectorAll('.tree-line-header').forEach(header => {
        header.addEventListener('click', (e) => {
            e.stopPropagation();
            const group = e.target.closest('.tree-line-group');
            group.classList.toggle('expanded');
            const isExpanded = group.classList.contains('expanded');
            const lineId = group.dataset.lineId;
            if (lineId) {
                clearHighlights();
                lastSelectedStationId = null;
                const infoPanel = document.getElementById('info-panel');
                if (isCgoWmDesktop()) {
                    window.CGoWMAdapter.deactivateStation({ clearFloat: true });
                } else if (infoPanel) {
                    infoPanel.style.display = 'none';
                }
                const dynamicContainer = document.getElementById('sidebar-dynamic-content');
                if (dynamicContainer) {
                    const sections = dynamicContainer.querySelectorAll('.station-history-section');
                    sections.forEach(sec => sec.classList.add('collapsed'));
                }
                if (isExpanded) {
                    if (highlightLine(lineId)) {
                        const lineData = linesData.find(l => l.id === lineId);
                        if (lineData) {
                            // 交路模型：首站取第一条交路的起点（缺交路时不定位，避免抛错）
                            let firstStationId = lineAllStationIds(lineData)[0];
                            if (firstStationId && processedStations[firstStationId]) {
                                const s = processedStations[firstStationId];
                                currentX = (mapContainer.clientWidth / 2) - (s.x * currentScale);
                                currentY = (mapContainer.clientHeight / 2) - (s.y * currentScale);
                                mapContent.classList.add('animate-zoom');
                                enforceBoundaries();
                                updateMapTransform();
                                setTimeout(() => mapContent.classList.remove('animate-zoom'), 300);
                            }
                        }
                    }
                }
            }
        });
    });
    container.querySelectorAll('.tree-station-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.stopPropagation();
            const sid = item.dataset.sid;
            if (sid) {
                container.querySelectorAll('.tree-station-item').forEach(i => i.classList.remove('active'));
                item.classList.add('active');
                selectStation(sid);
            }
        });
    });
    if (typeof bindSearchAndLegendEvents === 'function') {
        bindSearchAndLegendEvents();
    }
}
function renderDefaultLegend() {
    const container = document.getElementById('legend-content');
    if (!container) return;

    let activeLegendConfig = (typeof window !== 'undefined' && window.LEGEND_CONFIG)
        || (typeof LEGEND_CONFIG !== 'undefined' ? LEGEND_CONFIG : null)
        || (typeof window !== 'undefined' && window.LEGEND_SECTIONS)
        || (typeof LEGEND_SECTIONS !== 'undefined' ? LEGEND_SECTIONS : null)
        || (getActiveCity().LEGEND_CONFIG)
        || null;

    // 兼容 legendData 结构（如 beijing_plan 等以 { groups: [{ title, lineIds }] } 格式声明的数据）
    const activeLegendData = (typeof window !== 'undefined' && window.legendData)
        || (typeof legendData !== 'undefined' ? legendData : null);

    if ((!activeLegendConfig || !Array.isArray(activeLegendConfig) || activeLegendConfig.length === 0) &&
        activeLegendData && Array.isArray(activeLegendData.groups)) {
        activeLegendConfig = [];
        activeLegendData.groups.forEach(g => {
            activeLegendConfig.push({ type: 'title', title: g.title });
            activeLegendConfig.push({
                type: 'grid',
                cols: 2,
                items: (g.lineIds || []).map(id => ({ targets: [id] }))
            });
        });
    }

    // 仍未获取到有效图例时，从 linesData 自动兜底生成全线图例列表
    if ((!activeLegendConfig || !Array.isArray(activeLegendConfig) || activeLegendConfig.length === 0) &&
        typeof linesData !== 'undefined' && Array.isArray(linesData) && linesData.length > 0) {
        activeLegendConfig = [
            { type: 'title', title: '线路列表', subtitle: 'Lines' },
            { type: 'grid', cols: 2, items: linesData.map(l => ({ targets: [l.id], name: l.name })) }
        ];
    }

    if (!Array.isArray(activeLegendConfig)) {
        activeLegendConfig = [];
    }

    const panel = document.getElementById('info-panel');
    if (panel && panel.closest('#legend-content')) {
        document.body.appendChild(panel);
        panel.style.display = 'none';
    }
    let legendInnerHtml = '';
    activeLegendConfig.forEach(section => {
        if (section.type === 'title') {
            const titleCn = section.title || section.name || '';
            const titleEn = section.subtitle || '';
            const mt = section.marginTop ? `margin-top:${section.marginTop}px;` : '';
            legendInnerHtml += `
                <div class="legend-section-title" style="${mt}">
                    <div class="legend-section-heading">
                        <span class="legend-section-title-cn">${titleCn}</span>
                        ${titleEn ? `<span class="legend-section-title-en">${titleEn}</span>` : ''}
                    </div>
                    ${section.desc ? `<div class="legend-section-desc">${section.desc}</div>` : ''}
                </div>
            `;
            if (section.items && Array.isArray(section.items)) {
                legendInnerHtml += `<div class="legend-tree-content">`;
                section.items.forEach(item => {
                    const colorStyle = item.color ? `background-color:${item.color};` : '';
                    legendInnerHtml += `
                    <div class="legend-tree-item">
                        ${item.color ? `<span class="legend-color-block" style="${colorStyle}"></span>` : ''}
                        <span class="legend-tree-text">${item.text || item.name || ''}</span>
                    </div>`;
                });
                legendInnerHtml += `</div>`;
            }
        } else if (section.type === 'grid') {
            const cols = section.cols || 2;
            const gridStyle = `grid-template-columns: repeat(${cols}, minmax(0, 1fr));`;
            legendInnerHtml += `<div class="legend-grid" style="${gridStyle}">`;
            section.items.forEach(item => {
                const targets = item.targets || [];
                const targetStr = JSON.stringify(targets).replace(/"/g, '&quot;');
                
                let colors = [];
                let names = [];
                targets.forEach(lineId => {
                    const lineInfo = (typeof linesData !== 'undefined' && Array.isArray(linesData)) ? linesData.find(l => l.id === lineId) : null;
                    if (lineInfo) {
                        const clr = lineInfo.color || (typeof LINE_META !== 'undefined' && LINE_META[lineInfo.name] && LINE_META[lineInfo.name].color) || '#0c598b';
                        if (!colors.includes(clr)) colors.push(clr);
                        names.push(lineInfo.name);
                    }
                });
                
                let colorBlocksHtml = '';
                if (colors.length > 0) {
                    colorBlocksHtml = `<span class="legend-color-blocks">${colors.map(c => `<span class="legend-color-block" style="background-color:${c};"></span>`).join('')}</span>`;
                } else if (item.color) {
                    colorBlocksHtml = `<span class="legend-color-blocks"><span class="legend-color-block" style="background-color:${item.color};"></span></span>`;
                }
                
                const displayName = item.name || names.join(' / ') || (targets[0] || '');
                
                legendInnerHtml += `
                    <button type="button" class="legend-item" data-targets="${targetStr}" data-ctx-longpress>
                        ${colorBlocksHtml}
                        <span class="legend-item-name">${displayName}</span>
                    </button>
                `;
            });
            legendInnerHtml += `</div>`;
        }
    });
    let finalHtml = '';
    finalHtml += createPanelSection('搜索', SEARCH_BAR_HTML, true);
    if (legendInnerHtml.trim()) {
        finalHtml += createPanelSection('图例', legendInnerHtml, true);
    }
    finalHtml += '<div id="sidebar-dynamic-content"></div>';
    container.innerHTML = finalHtml;
    injectInlineSvgs(container);
    bindSearchAndLegendEvents();
}
function createPanelSection(title, content, isExpanded = true) {
    const idStr = title === '搜索' ? 'id="section-search"' : '';
    const sectionId = (title === '图例' || title === '线路') ? 'id="section-legend-tree"' : '';
    const collapsedClass = isExpanded ? '' : 'collapsed';
    return `
        <div class="panel-section ${collapsedClass}" ${idStr} ${sectionId}>
            <div class="section-header" role="button" tabindex="0" aria-expanded="${isExpanded ? 'true' : 'false'}">
                <span>${title}</span>
                <cgo-icon name="expand-more" class="section-arrow"></cgo-icon>
            </div>
            <div class="section-body">
                ${content}
            </div>
        </div>
    `;
}
/**
 * 渲染图例面板 (根据是否固定侧边栏自动选择平铺或树状树状结构)
 */
function renderLegend() {
    const isDesktop = window.innerWidth > 640;
    const isWmSidebar = isCgoWmDesktop() && window.CGoWMAdapter.isSidebar('legend');
    const isPinned = document.body.classList.contains('legend-pinned');
    if (isDesktop && (isWmSidebar || isPinned)) {
        renderPinModeTree();
    } else {
        renderDefaultLegend();
    }
}

/**
 * 数据预处理与拓扑构建 (Data Processing & Station Topology)
 * 作用：
 * 1. 拷贝原始车站坐标字典；
 * 2. 遍历各线路，为车站统计经停该站的所有线路 ID (`relatedLines`) 与标志色 (`lineColors`)；
 * 3. 统计各站在线路中的站序编码 (`codes`, 如 "1号线#5")。
 */
function processData() {
    if (typeof stationsData === 'undefined' || typeof linesData === 'undefined') {
        showToast("数据加载失败", "error");
        return;
    }
    for (let key in stationsData) {
        processedStations[key] = {
            ...stationsData[key],
            id: key, codes: [], lineColors: [], relatedLines: []
        };
    }
    linesData.forEach(line => {
        // 多交路（branch）线路跨全部交路去重后再统计：一个车站只计一次经停，
        // 否则主干共用区段的车站会被重复 unshift 上同一条线路的标志色。
        lineAllStationIds(line).forEach((sid, index) => {
            if (processedStations[sid]) {
                const s = processedStations[sid];
                s.codes.push(`${line.name}#${index + 1}`);
                if (line.isPointOnly) {
                    s.lineColors.push(line.color);
                } else {
                    s.lineColors.unshift(line.color);
                }
                if (!s.relatedLines.includes(line.id)) {
                    s.relatedLines.push(line.id);
                }
            }
        });
    });
}

/**
 * 矢量线路绘制引擎 (SVG Lines Renderer)
 * 作用：
 * 1. 遍历 linesData 中的折线点阵 points；
 * 2. 调用 generateRoundedPath 自动倒角生成双层平滑矢量路径（外描边防粘连 + 内主色实线）；
 * 3. 如配置 overlayStyle 则叠加虚线纹理（常用于国铁/市郊铁路）；
 * 4. 生成不可见的宽描边交互路径 (`pathInteraction`)，提供高灵敏度的鼠标悬停徽标气泡与点击反馈。
 */
function renderLines() {
    const isMouseDevice = () => window.matchMedia('(hover: hover)').matches;
    linesData.forEach(line => {
        if (line.isPointOnly) return;
        const isStrict = line.useStrictRounding || false;
        const visualGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
        visualGroup.setAttribute("class", "line-visual-group");
        visualGroup.setAttribute("data-visual-id", line.id);
        // 同一条线路的各段分别绘制时，后画段的白色外描边会盖住先画段的实体色，
        // 在 Y 形分歧处留下白缝；因此先把各层收集起来，再按 外描边 → 实体 → 纹理 → 热区 的顺序统一入组
        const layers = { outer: [], inner: [], overlay: [], interaction: [] };
        // segmentKey：该段走向在数据里的键（pathPoints / pathPoints-main / pathPoints-branchN），
        // 高亮时按「交路 → 走向段」的归属逐段增减透明度，不再用位置或硬编码 way1/way2 判段。
        const drawSegment = (points, segmentClass, segmentKey) => {
            if (!points || points.length < 2) return;
            const d = generateRoundedPath(points, isStrict);
            // 外描边底色（隔离不同相交线路，增强立体可读性）
            // noOuter：跳过白色外描边。双色并行线路（如川西 M-TR 的左蓝右绿）需要两条描边
            // 直接贴合，若各自带 7px 白边，后画的一条会把前一条的颜色边缘盖住，露出约 0.8px 的白缝。
            const pathOuter = document.createElementNS("http://www.w3.org/2000/svg", "path");
            pathOuter.setAttribute("d", d);
            pathOuter.setAttribute("class", `line-visual-outer ${segmentClass}`);
            if (segmentKey) pathOuter.setAttribute("data-seg-key", segmentKey);
            pathOuter.setAttribute("stroke", line.noOuter ? "none" : "var(--map-bg)");
            pathOuter.setAttribute("stroke-width", "7");
            // 内描边（线路实体主题色）
            const pathInner = document.createElementNS("http://www.w3.org/2000/svg", "path");
            pathInner.setAttribute("d", d);
            pathInner.setAttribute("class", `line-visual-inner ${segmentClass}`);
            if (segmentKey) pathInner.setAttribute("data-seg-key", segmentKey);
            pathInner.setAttribute("stroke", line.color);
            pathInner.setAttribute("stroke-width", "5.4");
            layers.outer.push(pathOuter);
            layers.inner.push(pathInner);
            // 叠加虚线/市郊纹理
            // overlayStyle 为单层（旧写法）；overlayStyles 为多层叠加，按数组顺序自下而上绘制。
            // 多层用于「底色带 + 白色虚线段 + 同色细芯」这类轨道纹理，单层表达不了。
            const overlayList = [];
            if (line.overlayStyle) overlayList.push(line.overlayStyle);
            if (Array.isArray(line.overlayStyles)) overlayList.push(...line.overlayStyles);
            overlayList.forEach((ov, ovIndex) => {
                if (!ov) return;
                const pathOverlay = document.createElementNS("http://www.w3.org/2000/svg", "path");
                pathOverlay.setAttribute("d", d);
                pathOverlay.setAttribute("class",
                    `line-visual-overlay line-visual-overlay-${ovIndex} ${segmentClass}`);
                if (segmentKey) pathOverlay.setAttribute("data-seg-key", segmentKey);
                pathOverlay.setAttribute("stroke", ov.color);
                pathOverlay.setAttribute("stroke-width", ov.width);
                pathOverlay.setAttribute("stroke-opacity", ov.opacity);
                pathOverlay.setAttribute("stroke-dasharray", ov.dashArray);
                pathOverlay.setAttribute("fill", "none");
                pathOverlay.setAttribute("stroke-linecap", ov.linecap || "butt");
                layers.overlay.push(pathOverlay);
            });
            // 交互判定层 (透明加宽热区)
            const pathInteraction = document.createElementNS("http://www.w3.org/2000/svg", "path");
            pathInteraction.setAttribute("d", d);
            pathInteraction.setAttribute("class", "line-interaction");
            pathInteraction.setAttribute("data-line-id", line.id);
            if (segmentKey) pathInteraction.setAttribute("data-seg-key", segmentKey);
            pathInteraction.setAttribute("stroke", "transparent");
            pathInteraction.setAttribute("stroke-width", "15");
            pathInteraction.setAttribute("fill", "none");
            pathInteraction.style.cursor = "pointer";
            pathInteraction.addEventListener('mouseenter', (e) => {
                if (isMapDragging || e.buttons === 1) return;
                handleTooltipShow(line.name);
                updateTooltipPos(e.clientX, e.clientY);
            });
            pathInteraction.addEventListener('mousemove', (e) => {
                if (isMapDragging || e.buttons === 1) return;
                updateTooltipPos(e.clientX, e.clientY);
            });
            pathInteraction.addEventListener('mouseleave', () => {
                if (isMouseDevice()) {
                    hideLineTooltipNow();
                } else {
                    if (!tooltipTimer) {
                        hideLineTooltipNow();
                    }
                }
            });
            pathInteraction.addEventListener('click', (e) => {
                if (isMapDragging) return;
                if (isMouseDevice()) return;
                e.stopPropagation();
                handleTooltipShow(line.name);
                updateTooltipPos(e.clientX, e.clientY);
                if (tooltipTimer) clearTimeout(tooltipTimer);
                tooltipTimer = setTimeout(() => {
                    hideLineTooltipNow();
                }, 3000);
            });
            layers.interaction.push(pathInteraction);
        };
        // 走向来源的判定统一在 core/path-geometry.js → core/line-routing.js（与 OpenMap Editor 共用），
        // 每段走向只出现一次并带自己的段键，多个交路重叠在同一区间时不会重复绘制。
        window.CGoPathGeometry.lineSegments(line, processedStations)
            .forEach(seg => drawSegment(seg.points, seg.cls, seg.key));
        layers.outer.forEach(p => visualGroup.appendChild(p));
        layers.inner.forEach(p => visualGroup.appendChild(p));
        layers.overlay.forEach(p => visualGroup.appendChild(p));
        layers.interaction.forEach(p => visualGroup.appendChild(p));
        svgLayer.appendChild(visualGroup);
    });
}

/**
 * 绘制在建/规划未开通线路的平滑虚线走向
 */
function renderNotOpenLines() {
    const layer = document.getElementById('not-open-layer');
    if (!layer || typeof NOT_OPEN_LINES === 'undefined') return;
    NOT_OPEN_LINES.forEach(item => {
        const d = generateRoundedPath(item.points, 0.99);
        if (d) {
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            path.setAttribute("d", d);
            const style = item.style || {};
            const color = style.color || "var(--map-bg)";
            const width = style.width || "3.4";
            const opacity = style.opacity !== undefined ? style.opacity : 1;
            const dashArray = style.dashArray || "none";
            path.setAttribute("stroke", color);
            path.setAttribute("stroke-width", width);
            path.setAttribute("stroke-opacity", opacity);
            if (dashArray !== "none") {
                path.setAttribute("stroke-dasharray", dashArray);
            }
            path.setAttribute("fill", "none");
            path.setAttribute("stroke-linecap", "round");
            path.setAttribute("stroke-linejoin", "round");
            layer.appendChild(path);
        }
    });
}

/**
 * 绘制虚拟换乘与出站连通虚线连接器
 */
function renderVirtualConnectors() {
    const group = document.createElementNS("http://www.w3.org/2000/svg", "g");
    group.setAttribute("class", "virtual-connectors");
    if (typeof VIRTUAL_CONNECT_LINES !== 'undefined') {
        VIRTUAL_CONNECT_LINES.forEach(conn => {
            const pathD = getConnectorPath(conn);
            if (pathD) {
                group.appendChild(createSvgPath(pathD, "var(--map-bg)", "3.25"));
                group.appendChild(createSvgPath(pathD, "#78848b", "2.25"));
                group.appendChild(createSvgPath(pathD, "var(--map-bg)", "0.85"));
            }
        });
    }
    if (typeof VIRTUAL_FREE_CONNECT_LINES !== 'undefined') {
        VIRTUAL_FREE_CONNECT_LINES.forEach(conn => {
            const pathD = getConnectorPath(conn);
            if (pathD) {
                group.appendChild(createSvgPath(pathD, "var(--map-bg)", "2.75"));
                group.appendChild(createSvgPath(pathD, "#78848b", "1.5"));
            }
        });
    }
    svgLayer.appendChild(group);
}

/**
 * 渲染全图车站节点图标与中英文双语站名文本
 * 包含：精准锚点偏移算法 (8 方向对齐)、字体 X 轴微调拉伸 (textScale)
 */
function renderStations() {
    const getDomId = (type, id) => `${type}_${id}`;
    for (let id in processedStations) {
        const s = processedStations[id];
        const stationDiv = document.createElement('div');
        stationDiv.className = `station ${s.type}`;
        stationDiv.id = getDomId('node', id);
        stationDiv.style.left = s.x + 'px';
        stationDiv.style.top = s.y + 'px';
        stationDiv.dataset.sid = id;
        // 地图上的车站节点不进 Tab 序列（数百个停靠点），键盘入口由搜索与图例的线路 → 车站树承担
        const stationLabel = plainName(s.cn) + (s.type === 'no' ? '（未开通）' : '');
        stationDiv.setAttribute('role', 'button');
        stationDiv.setAttribute('tabindex', '-1');
        stationDiv.setAttribute('aria-label', stationLabel);
        // 城市可自定义站点图元画法（如上海式短横与换乘胶囊）；未实现时回落到通用模板
        const city = getActiveCity();
        // 胶囊 / 哑铃等明确指定形状的通用图元不交给城市钩子（规则见 core/station-icons.js isExplicitGlyph）
        const explicitGlyph = window.CGoStationIcons?.isExplicitGlyph?.(s.type);
        const customIcon = (!explicitGlyph && typeof city.renderStationIcon === 'function') ? city.renderStationIcon(s, id) : null;
        if (customIcon && customIcon.html) {
            stationDiv.innerHTML = customIcon.html;
            if (customIcon.className) stationDiv.className += ' ' + customIcon.className;
            // 自定义尺寸的图元同步写负 margin 居中（.station 已弃用 translate(-50%,-50%)，
            // 见 css/style.css；只写一半尺寸是因为定位锚点在站点坐标上）
            if (customIcon.width) stationDiv.style.width = customIcon.width + 'px';
            if (customIcon.height) stationDiv.style.height = customIcon.height + 'px';
            if (customIcon.width && customIcon.height) {
                stationDiv.style.margin = (-customIcon.height / 2) + 'px 0 0 ' + (-customIcon.width / 2) + 'px';
            }
            if (customIcon.zIndex !== undefined) stationDiv.style.zIndex = customIcon.zIndex;
        } else if (s.type === 'dot' || s.type === 'tsfo') {
            const stationColor = s.lineColors.length > 0 ? s.lineColors[0] : 'var(--station-stroke)';
            stationDiv.innerHTML = SVGTemplates.dot.replace('{{COLOR}}', stationColor);
        } else if (SVGTemplates[s.type]) {
            stationDiv.innerHTML = SVGTemplates[s.type];
        } else {
            const stationColor = s.lineColors.length > 0 ? s.lineColors[0] : 'var(--station-stroke)';
            stationDiv.innerHTML = SVGTemplates.dot.replace('{{COLOR}}', stationColor);
        }
        stationsLayer.appendChild(stationDiv);
        if (s.hideLabel === true) continue;
        const labelDiv = document.createElement('div');
        labelDiv.className = `label-group type-${s.type}`;
        labelDiv.id = getDomId('label', id);
        labelDiv.dataset.sid = id;
        labelDiv.setAttribute('role', 'button');
        labelDiv.setAttribute('tabindex', '-1');
        labelDiv.setAttribute('aria-label', stationLabel);
        const distV = 5.2, distH = 6, distD = 6;
        let left = s.x, top = s.y, transform = "", textAlign = "center", transformOriginX = "50%";
        switch (s.align) {
            case 'top': top -= distV; transform = "translate(-50%, -100%)"; break;
            case 'bottom': top += distV; transform = "translate(-50%, 0)"; break;
            case 'left': left -= distH; transform = "translate(-100%, -50%)"; textAlign = "right"; transformOriginX = "100%"; break;
            case 'right': left += distH; transform = "translate(0, -50%)"; textAlign = "left"; transformOriginX = "0%"; break;
            case 'top-left': left -= distD; top -= distD; transform = "translate(-100%, -100%)"; textAlign = "right"; transformOriginX = "100%"; break;
            case 'top-right': left += distD; top -= distD; transform = "translate(0, -100%)"; textAlign = "left"; transformOriginX = "0%"; break;
            case 'bottom-left': left -= distD; top += distD; transform = "translate(-100%, 0)"; textAlign = "right"; transformOriginX = "100%"; break;
            case 'bottom-right': left += distD; top += distD; transform = "translate(0, 0)"; textAlign = "left"; transformOriginX = "0%"; break;
            default: top += distV; transform = "translate(-50%, 0)";
        }
        if (s.offset) {
            if (s.offset.x) left += s.offset.x;
            if (s.offset.y) top += s.offset.y;
        }
        labelDiv.style.left = left + 'px';
        labelDiv.style.top = top + 'px';
        labelDiv.style.transform = transform;
        labelDiv.style.textAlign = textAlign;
        let scaleCn = s.textScale?.cn || 1;
        let scaleEn = s.textScale?.en || 1;
        const codeBadge = s.code ? (window.CGoStationIcons?.renderStationCodeBadge?.(s.code, s.lineColors?.[0]) || `<span class="station-code-pill" style="background:${s.lineColors?.[0] || 'var(--station-stroke)'};">${s.code}</span>`) : '';
        // 城市可用 showLabelAmenities: false 关闭站名后的徽标（数据 amenities 仍保留），
        // 适用于机场/国铁已由散点装饰或站型图元独立表达的线网（如沈阳、长春）。
        const amenitiesHtml = (city.showLabelAmenities !== false && s.amenities && Array.isArray(s.amenities)) ? (window.CGoStationIcons?.renderAmenitiesHtml?.(s.amenities) || '') : '';
        const mainColor = s.color || '';
        const mainColorStyle = mainColor ? `color:${mainColor} !important;` : '';
        labelDiv.innerHTML = `
            <span class="stacn" style="${mainColorStyle}transform:scaleX(${scaleCn});transform-origin:${transformOriginX} center;">${codeBadge}${safeNameHtml(s.cn)}${amenitiesHtml}</span>
            <span class="staen" lang="en" style="${mainColorStyle}transform:scaleX(${scaleEn});transform-origin:${transformOriginX} center;">${safeNameHtml(s.en)}</span>
        `;
        labelsLayer.appendChild(labelDiv);

        // 渲染同址异名站（siblings 莫斯科型换乘，共用同一个站点图元，各自拥有独立站名与朝向）
        if (s.siblings && Array.isArray(s.siblings)) {
            s.siblings.forEach((sib, sibIdx) => {
                if (!sib || (!sib.cn && !sib.en)) return;
                const sibDiv = document.createElement('div');
                sibDiv.className = `label-group type-${s.type} station-sibling-label`;
                sibDiv.id = `${getDomId('label', id)}_sib_${sibIdx}`;
                sibDiv.dataset.sid = id;
                sibDiv.dataset.siblingIndex = String(sibIdx);
                sibDiv.setAttribute('role', 'button');
                sibDiv.setAttribute('tabindex', '-1');
                sibDiv.setAttribute('aria-label', `${plainName(sib.cn || '')} (${stationLabel})`);

                let sibLeft = s.x, sibTop = s.y;
                let sibTransform = "", sibTextAlign = "center", sibTransformOriginX = "50%";
                const sibAlign = sib.align || (s.align === 'top-left' ? 'bottom-right' : 'bottom');
                switch (sibAlign) {
                    case 'top': sibTop -= distV; sibTransform = "translate(-50%, -100%)"; break;
                    case 'bottom': sibTop += distV; sibTransform = "translate(-50%, 0)"; break;
                    case 'left': sibLeft -= distH; sibTransform = "translate(-100%, -50%)"; sibTextAlign = "right"; sibTransformOriginX = "100%"; break;
                    case 'right': sibLeft += distH; sibTransform = "translate(0, -50%)"; sibTextAlign = "left"; sibTransformOriginX = "0%"; break;
                    case 'top-left': sibLeft -= distD; sibTop -= distD; sibTransform = "translate(-100%, -100%)"; sibTextAlign = "right"; sibTransformOriginX = "100%"; break;
                    case 'top-right': sibLeft += distD; sibTop -= distD; sibTransform = "translate(0, -100%)"; sibTextAlign = "left"; sibTransformOriginX = "0%"; break;
                    case 'bottom-left': sibLeft -= distD; sibTop += distD; sibTransform = "translate(-100%, 0)"; sibTextAlign = "right"; sibTransformOriginX = "100%"; break;
                    case 'bottom-right': sibLeft += distD; sibTop += distD; sibTransform = "translate(0, 0)"; sibTextAlign = "left"; sibTransformOriginX = "0%"; break;
                    default: sibTop += distV; sibTransform = "translate(-50%, 0)";
                }
                if (sib.offset) {
                    if (sib.offset.x) sibLeft += sib.offset.x;
                    if (sib.offset.y) sibTop += sib.offset.y;
                }
                sibDiv.style.left = sibLeft + 'px';
                sibDiv.style.top = sibTop + 'px';
                sibDiv.style.transform = sibTransform;
                sibDiv.style.textAlign = sibTextAlign;

                const sibScaleCn = sib.textScale?.cn || 1;
                const sibScaleEn = sib.textScale?.en || 1;
                const sibColor = sib.color || (sib.lineId && Array.isArray(linesData) ? linesData.find(l => l.id === sib.lineId)?.color : '') || '';
                const sibColorStyle = sibColor ? `color:${sibColor} !important;` : '';
                sibDiv.innerHTML = `
                    <span class="stacn" style="${sibColorStyle}transform:scaleX(${sibScaleCn});transform-origin:${sibTransformOriginX} center;">${safeNameHtml(sib.cn || '')}</span>
                    <span class="staen" lang="en" style="${sibColorStyle}transform:scaleX(${sibScaleEn});transform-origin:${sibTransformOriginX} center;">${safeNameHtml(sib.en || '')}</span>
                `;
                labelsLayer.appendChild(sibDiv);
            });
        }
    }
}

/**
 * 渲染地图背景装饰物 (指南针、城门、文化图腾)
 */
function renderScatteredObjects() {
    const layer = document.getElementById('scattered-layer');
    if (!layer || typeof SCATTERED_DATA === 'undefined') return;
    SCATTERED_DATA.forEach(item => {
        const div = document.createElement('div');
        div.className = 'scattered-item';
        div.style.left = item.x + 'px';
        div.style.top = item.y + 'px';
        div.style.zIndex = item.zIndex || 5;
        if (item.width) div.style.width = item.width + 'px';
        else div.style.width = 'auto';
        if (item.height) div.style.height = item.height + 'px';
        else div.style.height = 'auto';
        if (item.opacity !== undefined) div.style.opacity = item.opacity;
        if (item.rotation) {
            div.style.transform = `translate(-50%, -50%) rotate(${item.rotation}deg)`;
        }
        if (item.file) {
            const img = document.createElement('img');
            img.src = getSvgPath(item.file);
            img.alt = ''; // 纯装饰图
            img.style.cssText = "width:100%; height:100%; display:block;";
            img.draggable = false;
            div.appendChild(img);
        }
        layer.appendChild(div);
    });
}

// 焦点管理：信息板打开时把焦点移到标题，关闭时归还到触发元素
let panelFocusReturnEl = null;   // 打开信息板前持有焦点的元素
let pendingPanelFocus = false;   // 固定侧栏形态下，信息板要等吸附完成后才可聚焦

function focusPanelTitle() {
    pendingPanelFocus = false;
    const panel = document.getElementById('info-panel');
    if (!panel) return;
    const title = panel.querySelector('.panel-cn-name') || panel.querySelector('.panel-header');
    if (title && title.offsetParent !== null && focusElement(title)) return;
    const fallback = panel.querySelector('.tab-item.active, .tab-item')
        || panel.closest('.cgowm-window')?.querySelector('.cgowm-btn-minimize, .cgowm-titlebar')
        || panel;
    if (fallback && !fallback.hasAttribute('tabindex')) fallback.setAttribute('tabindex', '-1');
    focusElement(fallback);
}

function restorePanelFocus() {
    const target = panelFocusReturnEl;
    panelFocusReturnEl = null;
    // 触发元素已被重建或随面板收起而不可见时，退回检索面板入口，再退回地图本身
    if (focusElement(target)) return;
    if (focusElement(document.getElementById('mz-menu'))) return;
    focusElement(mapContainer);
}

/**
 * 选中指定车站 (Select & Fly-to Station)
 * 作用：
 * 1. 在视口中高亮选中车站圆点；
 * 2. 计算视口目标位置并平滑过渡飞跃居中；
 * 3. 展开或呼出车站详情面板 / 卡片；
 * 4. 自动高亮经停该站的所有线路。
 * @param {string} sid - 车站 ID
 * @param {number} [pageX] - 触发坐标 X
 * @param {number} [pageY] - 触发坐标 Y
 * @param {number} [initialTabIndex=0] - 默认激活的线路选项卡索引
 */
function selectStation(sid, pageX, pageY, initialTabIndex = 0) {
    hideLineTooltipNow();
    const s = processedStations[sid];
    if (!s) return;
    // 触发点在地图内（指针点选车站）或页面本身（URL 直达）时不挪焦点，地图快捷键照常可用，只做读屏播报；
    // 从搜索、图例树、换乘跳转等控件触发时才把焦点带到信息板标题。
    const focusTrigger = document.activeElement;
    const triggerInPanel = Boolean(focusTrigger && infoPanel && infoPanel.contains(focusTrigger));
    const shouldMoveFocus = Boolean(focusTrigger && focusTrigger !== document.body
        && focusTrigger !== document.documentElement && !mapContainer.contains(focusTrigger));
    // 在信息板内部跳转（如换乘跳转）时沿用最初的触发元素
    if (shouldMoveFocus && !triggerInPanel) panelFocusReturnEl = focusTrigger;
    lastSelectedStationId = sid;
    clearHighlights();
    const activate = (targetSid) => {
        const targetS = processedStations[targetSid];
        if (!targetS) return;
        const nodeEl = document.getElementById(`node_${targetSid}`);
        if (nodeEl) nodeEl.classList.add('active');
        const labelEl = document.getElementById(`label_${targetSid}`);
        if (labelEl) labelEl.classList.add('active');
        document.querySelectorAll(`.label-group[data-sid="${targetSid}"]`).forEach(el => el.classList.add('active'));
        if (targetS.relatedLines) targetS.relatedLines.forEach(lineId => highlightLine(lineId, sid));
    };
    activate(sid);
    if (typeof VIRTUAL_TRANSFER_MAP !== 'undefined' && VIRTUAL_TRANSFER_MAP[sid]) {
        VIRTUAL_TRANSFER_MAP[sid].forEach(partnerSid => activate(partnerSid));
    }
    if (typeof VIRTUAL_FREE_TRANSFER_MAP !== 'undefined' && VIRTUAL_FREE_TRANSFER_MAP[sid]) {
        VIRTUAL_FREE_TRANSFER_MAP[sid].forEach(partnerSid => activate(partnerSid));
    }
    renderUserModePanel(s, initialTabIndex);
    const stationPlainName = plainName(s.cn);
    if (infoPanel) infoPanel.setAttribute('aria-label', `${stationPlainName} 车站信息`);
    announce(`已打开 ${stationPlainName} 的车站信息`);
    const isPinned = document.body.classList.contains('legend-pinned');
    const panel = document.getElementById('info-panel');
    const dynamicContainer = document.getElementById('sidebar-dynamic-content');
    const viewportW = mapContainer.clientWidth;
    const viewportH = mapContainer.clientHeight;
    if (isCgoWmDesktop()) {
        document.body.classList.remove('mobile-split-active');
        recordStationHistory(s, { preserveOrder: true });
        rebuildSidebarHistory();
        window.CGoWMAdapter.openStation(s.id, buildStationWindowMeta(s));
        mapContent.classList.add('animate-zoom');
        const focus = getViewportCenter();
        currentX = focus.x - (s.x * currentScale);
        currentY = focus.y - (s.y * currentScale);
        syncZoomControls();
        enforceBoundaries();
        updateMapTransform();
        if (shouldMoveFocus) focusPanelTitle();
    } else if (window.innerWidth > 640 && isPinned && dynamicContainer) {
        document.body.classList.remove('pinned-hidden');
        const overlay = document.getElementById('legend-overlay');
        if (overlay) overlay.style.display = 'block';
        // 吸附是异步的（面板节点会被挪进历史分区），聚焦推迟到 dockStationPanel 完成时
        pendingPanelFocus = shouldMoveFocus;
        dockStationPanel(s);
        panel.style.display = 'block';
        panel.style.opacity = '1';
        mapContent.classList.add('animate-zoom');
        const focus = getViewportCenter();
        currentX = focus.x - (s.x * currentScale);
        currentY = focus.y - (s.y * currentScale);
        enforceBoundaries();
        updateMapTransform();
    } else {
        if (isCgoWmActive()) {
            recordStationHistory(s);
        } else if (dynamicContainer) {
            dockStationPanel(s);
        }
        const fallbackParent = document.body;
        if (panel && panel.parentElement !== fallbackParent) {
            fallbackParent.appendChild(panel);
        }
        const isMobile = window.innerWidth <= 640;
        if (isMobile) {
            mapContent.classList.add('animate-zoom');
            document.body.classList.add('mobile-split-active');
            infoPanel.style.display = 'flex';
            currentScale = clampScale(1.4);
            // 底部抽屉与浮层遮挡由 getViewportCenter 统一扣除，落点即上半可用区的中心
            const focus = getViewportCenter();
            const targetVisualX = focus.x;
            const targetVisualY = focus.y;
            currentX = targetVisualX - (s.x * currentScale);
            currentY = targetVisualY - (s.y * currentScale);
        } else {
            document.body.classList.remove('mobile-split-active');
            if (pageX === undefined || pageY === undefined) {
                mapContent.classList.add('animate-zoom');
                const focus = getViewportCenter();
                currentX = focus.x - (s.x * currentScale);
                currentY = focus.y - (s.y * currentScale);
                showPanelAt(viewportW / 2 - 160, viewportH / 2 - 100);
            } else {
                showPanelAt(pageX, pageY);
            }
        }
        syncZoomControls();
        enforceBoundaries();
        updateMapTransform();
        if (shouldMoveFocus) focusPanelTitle();
    }
}
function bindEvents() {
    initLegendPin();
    const menuBtn = document.getElementById('mz-menu');
    const legendOverlay = document.getElementById('legend-overlay');
    const legendModal = document.querySelector('.legend-modal');
    const legendClose = document.querySelector('.legend-close-btn');
    if (menuBtn && legendOverlay && legendModal) {
        menuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            hideLineTooltipNow();
            if (isCgoWmActive()) {
                window.CGoWMAdapter.toggle('legend');
                return;
            }
            const isPinned = document.body.classList.contains('legend-pinned');
            const isHidden = document.body.classList.contains('pinned-hidden');
            if (isPinned) {
                document.body.classList.remove('pinned-hidden');
                const dynamicContainer = document.getElementById('sidebar-dynamic-content');
                if (dynamicContainer) {
                    const historySections = dynamicContainer.querySelectorAll('.station-history-section');
                    historySections.forEach(sec => sec.classList.add('collapsed'));
                }
                const fixedSections = document.querySelectorAll('.panel-section:not(.station-history-section)');
                fixedSections.forEach(sec => sec.classList.remove('collapsed'));
                if (typeof enforceBoundaries === 'function') setTimeout(enforceBoundaries, 300);
                if (isHidden) {
                    legendOverlay.style.display = 'block';
                    return;
                }
            }
            legendOverlay.style.display = 'block';
            if (isPinned && window.innerWidth > 640) {
            } else {
                document.body.classList.remove('legend-pinned');
                const rect = menuBtn.getBoundingClientRect();
                const availableHeight = window.innerHeight - rect.top - 30;
                let topPos = rect.top;
                if (availableHeight < 280) {
                    topPos = Math.max(10, window.innerHeight - 520);
                }
                legendModal.style.top = topPos + 'px';
                legendModal.style.left = rect.left + 'px';
            }
            const searchInput = document.getElementById('station-search-input');
            if (searchInput) setTimeout(() => searchInput.focus(), 100);
        });
    }
    const closeLegend = () => {
        if (isCgoWmActive()) {
            window.CGoWMAdapter.close('legend');
            return;
        }
        // 焦点在图例面板内时，关闭后归还给检索面板入口按钮
        const focusWasInLegend = Boolean(legendModal && legendModal.contains(document.activeElement));
        resetMapState();
        if (focusWasInLegend && menuBtn) focusElement(menuBtn);
        if (document.body.classList.contains('legend-pinned')) {
            document.body.classList.add('pinned-hidden');
        } else {
            if (legendOverlay) legendOverlay.style.display = 'none';
            document.body.classList.remove('legend-pinned');
            document.body.classList.remove('pinned-hidden');
        }
        if (typeof enforceBoundaries === 'function') setTimeout(enforceBoundaries, 300);
    };
    if (legendClose) legendClose.addEventListener('click', (e) => { e.stopPropagation(); closeLegend(); });
    if (legendOverlay) legendOverlay.addEventListener('click', (e) => { if (e.target === legendOverlay) closeLegend(); });
    // Esc 关闭：监听挂在面板自身，只有焦点位于其内时才会触发，不影响地图快捷键
    if (legendModal) {
        legendModal.addEventListener('keydown', (e) => {
            if (isCgoWmActive()) return;
            if (e.key !== 'Escape' || e.defaultPrevented) return;
            e.stopPropagation();
            closeLegend();
        });
    }
    // 跳转链接（跳到搜索 / 跳到线路列表）：两者都在图例面板内，先展开面板再落焦
    document.querySelectorAll('.skip-link[data-skip-target]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const wantLines = link.dataset.skipTarget === 'lines';
            if (isCgoWmActive()) {
                if (!window.CGoWMAdapter.isVisible('legend')) {
                    window.CGoWMAdapter.open('legend');
                }
            } else {
                const legendVisible = legendOverlay && legendOverlay.style.display === 'block'
                    && !document.body.classList.contains('pinned-hidden');
                if (!legendVisible && menuBtn) menuBtn.click();
            }
            // 打开面板的流程会在 100ms 后聚焦搜索框，这里排在其后
            setTimeout(() => {
                const sectionId = wantLines ? 'section-legend-tree' : 'section-search';
                document.getElementById(sectionId)?.classList.remove('collapsed');
                if (wantLines) {
                    const firstLine = document.querySelector('#legend-content .tree-line-header, #legend-content .legend-item');
                    if (focusElement(firstLine)) return;
                }
                focusElement(document.getElementById('station-search-input'));
            }, 160);
        });
    });
    if (document.getElementById('station-search-input')) {
        bindSearchAndLegendEvents();
    }

    const mzSlider = document.getElementById('mz-slider');
    const btnIn = document.getElementById('mz-in');
    const btnOut = document.getElementById('mz-out');
    const updateZoom = (val) => {
        hideLineTooltipNow();
        return applyCenteredScale(parseFloat(val), { animate: true });
    };
    if (mzSlider) {
        mzSlider.addEventListener('input', (e) => updateZoom(e.target.value));
    }
    syncZoomControls();
    if (btnIn) btnIn.addEventListener('click', () => {
        const { max } = getScaleLimits();
        const maxPct = Math.round(max * 100);
        if (btnIn.getAttribute('aria-disabled') === 'true') {
            announce(`已达最大缩放 ${maxPct}%`);
            return;
        }
        updateZoom(currentScale + 0.1);
        if (currentScale >= max - 1e-4) announce(`已达最大缩放 ${maxPct}%`);
    });
    if (btnOut) btnOut.addEventListener('click', () => {
        const { min } = getScaleLimits();
        const minPct = Math.round(min * 100);
        if (btnOut.getAttribute('aria-disabled') === 'true') {
            announce(`已达最小缩放 ${minPct}%`);
            return;
        }
        updateZoom(currentScale - 0.1);
        if (currentScale <= min + 1e-4) announce(`已达最小缩放 ${minPct}%`);
    });
    const stationClickHandler = (e) => {
        const nodeTarget = e.target.closest('.station');
        const labelTarget = e.target.closest('.label-group');
        const target = nodeTarget || labelTarget;
        if (!target) return;
        e.stopPropagation();
        const clickedSid = target.dataset.sid;
        if (nodeTarget) {
            const oldSelector = document.getElementById('station-selector');
            if (oldSelector) oldSelector.remove();
            selectStation(clickedSid, e.pageX, e.pageY);
            return;
        }
        if (labelTarget) {
            const currentStation = processedStations[clickedSid];
            if (!currentStation) return;
            const name = currentStation.cn;
            let candidates = [];
            for (let sid in processedStations) {
                const s = processedStations[sid];
                if (s.cn === name) {
                    candidates.push(s);
                }
            }
            const activeCandidates = candidates.filter(s => s.type !== 'no');
            if (activeCandidates.length === 0) {
                selectStation(clickedSid, e.pageX, e.pageY);
            }
            else if (activeCandidates.length === 1) {
                selectStation(activeCandidates[0].id, e.pageX, e.pageY);
            }
            else {
                const oldSelector = document.getElementById('station-selector');
                if (oldSelector) oldSelector.remove();
                showStationSelector(labelTarget, activeCandidates);
            }
        }
    };
    stationsLayer.addEventListener('click', stationClickHandler);
    labelsLayer.addEventListener('click', stationClickHandler);
    mapContainer.addEventListener('click', (e) => {
        if (isMapDragging) { isMapDragging = false; return; }
        resetMapState();
    });
    const stopPropagation = (e) => { e.stopPropagation(); };
    const infoPanel = document.getElementById('info-panel');
    if (infoPanel) {
        infoPanel.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape' || e.defaultPrevented) return;
            e.stopPropagation();
            resetMapState();
        });
        infoPanel.addEventListener('touchstart', stopPropagation, { passive: true });
        infoPanel.addEventListener('touchmove', stopPropagation, { passive: true });
        infoPanel.addEventListener('touchend', stopPropagation, { passive: true });
        infoPanel.addEventListener('wheel', stopPropagation, { passive: true });
    }
    const legendModalEl = document.querySelector('.legend-modal');
    if (legendModalEl) {
        legendModalEl.addEventListener('touchstart', stopPropagation, { passive: true });
        legendModalEl.addEventListener('touchmove', stopPropagation, { passive: true });
        legendModalEl.addEventListener('touchend', stopPropagation, { passive: true });
        legendModalEl.addEventListener('wheel', stopPropagation, { passive: true });
    }
}
function initLegendPin() {
    const pinBtn = document.getElementById('legend-pin-btn');
    const overlay = document.getElementById('legend-overlay');
    if (window.CGoWMAdapter) {
        window.CGoWMAdapter.init?.();
        if (isCgoWmActive()) {
            document.body.classList.remove('legend-pinned');
            document.body.classList.remove('pinned-hidden');
            if (overlay) overlay.style.display = 'none';
            if (!cgoWmPanelsRegistered) {
                cgoWmPanelsRegistered = true;
                const legendModalEl = document.querySelector('#legend-overlay .legend-modal');
                if (legendModalEl) {
                    window.CGoWMAdapter.registerPanel({
                        id: 'legend',
                        title: '搜索与线路',
                        icon: 'search',
                        className: 'openmap-legend-window',
                        content: {
                            kind: 'factory',
                            mount: (contentEl) => {
                                contentEl.appendChild(legendModalEl);
                            }
                        },
                        allowModes: ['float', 'sidebar'],
                        sidebarSide: 'left',
                        mobileMode: 'fullscreen',
                        mobileShowTitleBar: true,
                        defaultWidth: 320,
                        defaultHeight: 560,
                        minWidth: 260,
                        minHeight: 240,
                        resizable: true,
                        autoHeight: false,
                        showMinimize: false,
                        open: window.CGoWMAdapter.shouldAutoOpenLegend(),
                        onOpen: () => {
                            renderLegend();
                            const input = document.getElementById('station-search-input');
                            if (input && window.innerWidth > 640) {
                                setTimeout(() => {
                                    try { input.focus({ preventScroll: true }); } catch (_) { input.focus(); }
                                }, 80);
                            }
                        },
                        onClose: () => {
                            const menuEl = document.getElementById('mz-menu');
                            if (legendModalEl.contains(document.activeElement) && menuEl) {
                                focusElement(menuEl);
                            }
                        },
                        onModeChange: () => {
                            renderLegend();
                        }
                    });
                }

                const stationPanelEl = document.getElementById('info-panel');
                if (stationPanelEl && typeof window.CGoWMAdapter.configureStationManager === 'function') {
                    window.CGoWMAdapter.configureStationManager({
                        element: stationPanelEl,
                        mobileHome: document.body,
                        getHistoryIds: () => (window.STATION_HISTORY || []).filter(sid => processedStations[sid]),
                        getHistoryLimit: getStationHistoryLimit,
                        getStationMeta: (sid) => processedStations[sid] ? buildStationWindowMeta(processedStations[sid]) : null,
                        onSelect: (sid) => {
                            if (sid && processedStations[sid]) {
                                selectStation(sid);
                            }
                        },
                        onDeactivate: (opts) => {
                            resetMapState({ fromCgoWm: true, preserveSidebarStations: true, ...(opts || {}) });
                        },
                        onRemoveHistory: (sid) => {
                            window.STATION_HISTORY = (window.STATION_HISTORY || []).filter(id => id !== sid);
                        }
                    });
                }
            }

            if (pinBtn && pinBtn.dataset.cgowmBound !== 'true') {
                pinBtn.dataset.cgowmBound = 'true';
                pinBtn.addEventListener('click', (e) => {
                    if (window.innerWidth <= 640) return;
                    e.stopPropagation();
                    window.CGoWMAdapter.toggleDock('legend');
                });
            }
            renderLegend();
            return;
        }
    }
    if (!pinBtn || !overlay) return;

    const isLegendPinnedInStorage = () => (localStorage.getItem('cgo_openmap_legend_pinned') || localStorage.getItem('nal_legend_pinned')) === 'true';
    const setLegendPinnedInStorage = (pinned) => {
        try {
            localStorage.setItem('cgo_openmap_legend_pinned', pinned ? 'true' : 'false');
            localStorage.setItem('nal_legend_pinned', pinned ? 'true' : 'false');
        } catch (e) {}
    };

    // Attach listener unconditionally so it works after resize
    pinBtn.addEventListener('click', (e) => {
        if (window.innerWidth <= 640) return;
        e.stopPropagation();
        const currentState = isLegendPinnedInStorage();
        const isPinned = !currentState;
        setLegendPinnedInStorage(isPinned);
        updateBtnUI(isPinned);
        if (isPinned) {
            document.body.classList.add('legend-pinned');
            document.body.classList.remove('pinned-hidden');
            if (overlay) overlay.style.display = 'block';
            renderLegend();
            const container = document.getElementById('legend-content');
            if (container && !document.getElementById('sidebar-dynamic-content')) {
                const dynamicDiv = document.createElement('div');
                dynamicDiv.id = 'sidebar-dynamic-content';
                container.appendChild(dynamicDiv);
            }
            if (typeof lastSelectedStationId !== 'undefined' && lastSelectedStationId && processedStations[lastSelectedStationId]) {
                dockStationPanel(processedStations[lastSelectedStationId]);
            } else {
                const fixedSections = document.querySelectorAll('.panel-section:not(.station-history-section)');
                fixedSections.forEach(sec => sec.classList.remove('collapsed'));
                const infoPanel = document.getElementById('info-panel');
                if (infoPanel && infoPanel.parentElement === document.body) {
                    infoPanel.style.display = 'none';
                }
            }
        } else {
            document.body.classList.remove('legend-pinned');
            document.body.classList.remove('pinned-hidden');
            if (overlay) overlay.style.display = 'none';
            let activeStation = null;
            if (typeof lastSelectedStationId !== 'undefined' && lastSelectedStationId && processedStations[lastSelectedStationId]) {
                activeStation = processedStations[lastSelectedStationId];
            }
            renderLegend();
            if (typeof undockStationPanel === 'function') {
                undockStationPanel(activeStation);
            }
            const dynamicContainer = document.getElementById('sidebar-dynamic-content');
            if (dynamicContainer) {
                dynamicContainer.innerHTML = '';
            }
            if (!activeStation) {
                clearHighlights();
            }
            if (typeof enforceBoundaries === 'function') enforceBoundaries();
            setTimeout(() => {
                if (typeof updateMapTransform === 'function') updateMapTransform();
            }, 300);
        }
    });

    const updateBtnUI = (pinned) => {
        if (pinned) {
            pinBtn.classList.add('active');
            pinBtn.innerHTML = `<cgo-icon name="unpin-angle" size="18"></cgo-icon>`;
            pinBtn.title = "取消固定";
        } else {
            pinBtn.classList.remove('active');
            pinBtn.innerHTML = `<cgo-icon name="pin-angle" size="18"></cgo-icon>`;
            pinBtn.title = "固定面板";
        }
        // 切换按钮：名称固定为「固定面板」，状态由 aria-pressed 表达
        pinBtn.setAttribute('aria-label', '固定面板');
        pinBtn.setAttribute('aria-pressed', pinned ? 'true' : 'false');
    };

    // Initial state setup
    if (window.innerWidth <= 640) {
        document.body.classList.remove('legend-pinned');
        document.body.classList.remove('pinned-hidden');
        pinBtn.style.display = 'none';
        updateBtnUI(isLegendPinnedInStorage());
        return;
    }

    const startPinned = isLegendPinnedInStorage();
    updateBtnUI(startPinned);
    if (startPinned) {
        document.body.classList.add('legend-pinned');
        // Removed automatic pinned-hidden to reduce confusion
        document.body.classList.remove('pinned-hidden');
        if (overlay) overlay.style.display = 'block';
        renderLegend();
    } else {
        document.body.classList.remove('legend-pinned');
        document.body.classList.remove('pinned-hidden');
        if (overlay) overlay.style.display = 'none';
        renderLegend();
    }
}
/**
 * 获取浮动标题栏在地图画布顶部需要的避让留白像素（防止顶栏遮挡最上方的车站与线路）
 */
function getMapTopOffset() {
    const isFloating = document.documentElement.getAttribute('header-mode') === 'floating' ||
        document.body.getAttribute('header-mode') === 'floating' ||
        Boolean(document.querySelector('.tool-header[header-mode="floating"]'));
    if (!isFloating) return 0;
    const header = document.querySelector('.tool-header');
    if (header) {
        const island = header.querySelector('.header-island');
        if (island) {
            const rect = island.getBoundingClientRect();
            return Math.max(76, Math.ceil(rect.bottom + 12));
        }
    }
    return 76;
}

/**
 * 视口内边距：浮在画布边缘的控件（左侧缩放条、打开的面板浮层、移动端底部抽屉）所占的尺寸，
 * 由功能模块通过 `window.CGoViewportInsets = { left, right, bottom }`（px）声明——
 * 引擎只消费不定义，谁开的面板谁报数。缺省或全为 0 时，边界与居中计算与不加内边距时完全一致。
 */
function getViewportInsets() {
    const raw = window.CGoViewportInsets || {};
    const pick = (value) => (typeof value === 'number' && isFinite(value) && value > 0 ? value : 0);
    return { left: pick(raw.left), right: pick(raw.right), bottom: pick(raw.bottom) };
}

/**
 * 当前「可视可用区」的中心：所有把某个车站居中到眼前的动作都以它为落点，
 * 浮层一打开，自动定位的车站就不会被面板压住。
 * 底部取「移动端三档抽屉的 0.6 档」与模块声明的内边距中的较大者——两者占同一块底部区域。
 */
function getViewportCenter() {
    const insets = getViewportInsets();
    const containerW = mapContainer.clientWidth;
    const containerH = mapContainer.clientHeight;
    const isSplitMode = document.body.classList.contains('mobile-split-active');
    const bottomOffset = Math.max(isSplitMode ? containerH * 0.6 : 0, insets.bottom);
    return {
        x: insets.left + Math.max(0, containerW - insets.left - insets.right) / 2,
        y: Math.max(0, containerH - bottomOffset) / 2
    };
}

/**
 * 地图初始居中 (根据城市配置 center 与默认缩放等级重置视口中心，自动避让浮动标题栏)
 */
function centerMap() {
    const city = getActiveCity();
    const containerW = mapContainer.clientWidth;
    const containerH = mapContainer.clientHeight;
    const topOffset = getMapTopOffset();
    const isSplitMode = document.body.classList.contains('mobile-split-active');
    const insets = getViewportInsets();
    const bottomOffset = Math.max(isSplitMode ? containerH * 0.62 : 0, insets.bottom);
    const availableW = Math.max(200, containerW - insets.left - insets.right);
    const availableH = Math.max(200, containerH - topOffset - bottomOffset);

    const targetX = city.center ? city.center.x : 900;
    const targetY = city.center ? city.center.y : 640;
    currentX = insets.left + (availableW / 2) - (targetX * currentScale);
    currentY = topOffset + (availableH / 2) - (targetY * currentScale);
    if (typeof enforceBoundaries === 'function') enforceBoundaries();
    updateMapTransform();
}

/**
 * 按目标缩放与平移直接设置地图视图，供功能模块取景用（如行程规划的「查看全程」）。
 * 引擎的平移 / 缩放是模块私有量，外部没法落位，故留这一个最小的设置口——
 * 取景算法留在调用方，这里只负责落位、夹取边界并同步缩放控件读数。
 * @param {{x?:number, y?:number, scale?:number}} view
 * @returns {boolean} 是否已应用
 */
function setMapView(view) {
    if (!view) return false;
    if (Number.isFinite(view.scale)) currentScale = clampScale(view.scale);
    if (Number.isFinite(view.x)) currentX = view.x;
    if (Number.isFinite(view.y)) currentY = view.y;
    enforceBoundaries();
    updateMapTransform();
    syncZoomControls();
    return true;
}

/**
 * 读取当前地图视图（平移与缩放）。与 setMapView 对称：功能模块要基于"当前在哪"
 * 做相对位移（如浮层打开后把地图让开）时，需要先拿到现状，故留这一个最小的读取口。
 * @returns {{x:number, y:number, scale:number}}
 */
function getMapView() {
    return { x: currentX, y: currentY, scale: currentScale };
}

/**
 * 应用 CSS Transform 将平移和缩放属性同步到 mapContent DOM
 */
function localUpdateMapTransform() {
    mapContent.style.transform = `translate(${currentX}px, ${currentY}px) scale(${currentScale})`;
    markMapMoving();
}

/**
 * 拖动 / 缩放期间把地图提升为独立合成层（will-change: transform），由 GPU 直接平移缩放已栅格化的图层，
 * 避免每一帧重绘全部站名文字；停手片刻后撤销提升，让浏览器按最终缩放比例重新清晰栅格化。
 * （常驻 will-change 会让放大后的文字发糊，所以只在交互期间开启。）
 */
let mapMovingTimer = null;
function markMapMoving() {
    if (!mapContent.classList.contains('is-moving')) mapContent.classList.add('is-moving');
    clearTimeout(mapMovingTimer);
    // 带 CSS 过渡的移动（按钮缩放、飞跃定位、切城滑动）要等过渡结束再撤销
    // 「减少动态效果」下飞跃 / 缩放的 CSS 过渡已被全局样式压掉，画面一步到位，无需等过渡结束
    const settle = prefersReducedMotion() ? 220
        : mapContent.classList.contains('nb-glide') || document.documentElement.classList.contains('nb-fadein') ? 950
        : mapContent.classList.contains('animate-zoom') ? 450 : 220;
    mapMovingTimer = setTimeout(() => mapContent.classList.remove('is-moving'), settle);
}

/**
 * 地图边界限制算法 (防止用户将地图完全拖出可视视口外，并预留浮动标题栏顶部保护留白)
 */
function localEnforceBoundaries() {
    const city = getActiveCity();
    const containerW = mapContainer.clientWidth;
    const containerH = mapContainer.clientHeight;
    const defaultW = city.mapSize ? city.mapSize.width : 1850;
    const defaultH = city.mapSize ? city.mapSize.height : 1300;
    const mapW = defaultW * currentScale;
    const mapH = defaultH * currentScale;

    // 移动端分屏模式下底栏高度偏移补偿 (60% 高度抽屉)
    const isSplitMode = document.body.classList.contains('mobile-split-active');
    const insets = getViewportInsets();
    // 底部遮挡：抽屉与浮层占同一块区域，取较大者
    const bottomOffset = Math.max(isSplitMode ? containerH * 0.62 : 0, insets.bottom);
    const topOffset = getMapTopOffset();
    // 水平可用区扣掉左右内边距；内边距为 0 时下述算式与原来的 [0, containerW] 逐字等价
    const availW = Math.max(0, containerW - insets.left - insets.right);

    if (mapW >= availW) {
        if (currentX > insets.left) currentX = insets.left;
        const minX = insets.left + availW - mapW;
        if (currentX < minX) currentX = minX;
    } else {
        currentX = insets.left + (availW - mapW) / 2;
    }
    if (mapH >= containerH) {
        if (currentY > topOffset) currentY = topOffset;
        const minY = containerH - mapH - bottomOffset;
        if (currentY < minY) currentY = minY;
    } else {
        if (isSplitMode) {
            currentY = (containerH * 0.4 - mapH) / 2;
        } else {
            // 地图比可视区小：整图居中。底部遮挡同样要扣掉 —— 早先只有上面的 clamp 分支
            // 用了 bottomOffset（水平侧也一直按 availW 算），唯独这里漏了，于是浮层一开，
            // 居中的整图下半截就被压在浮层底下，看着像"没避让"。
            // 可用区被遮挡压得比地图还小时，退化成顶边贴住标题栏，别让地图往标题栏里钻。
            const availH = containerH - topOffset - bottomOffset;
            currentY = availH >= mapH
                ? topOffset + (availH - mapH) / 2
                : topOffset;
        }
    }
}

function updateMapTransform() {
    localUpdateMapTransform();
}

function enforceBoundaries() {
    if (window.enforceBoundaries && window.enforceBoundaries !== enforceBoundaries) {
        window.enforceBoundaries();
    } else {
        localEnforceBoundaries();
    }
}

/**
 * 在指定屏幕坐标处悬浮弹出车站详情卡片
 */
function showPanelAt(pageX, pageY) {
    infoPanel.style.opacity = '0';
    infoPanel.style.display = 'flex';
    infoPanel.classList.remove('docked'); // 移除 docked 样式，确保是悬浮卡片
    // 重置可能被 docked 强制覆盖的样式
    infoPanel.style.position = 'fixed';
    infoPanel.style.width = '360px';
    infoPanel.style.height = '';
    infoPanel.style.maxHeight = '80vh';
    infoPanel.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.3)';
    infoPanel.style.borderRadius = '8px';
    const pW = infoPanel.offsetWidth;
    const pH = infoPanel.offsetHeight;
    const viewportW = window.innerWidth;
    const viewportH = window.innerHeight;
    const scrollX = window.pageXOffset;
    const scrollY = window.pageYOffset;
    let left = pageX + 15;
    let top = pageY + 15;
    if (left + pW > viewportW + scrollX) left = pageX - pW - 15;
    if (left < scrollX) left = scrollX + 10;
    if (top + pH > viewportH + scrollY) top = pageY - pH - 15;
    if (top < scrollY) top = scrollY + 10;
    infoPanel.style.left = left + 'px';
    infoPanel.style.top = top + 'px';
    infoPanel.style.opacity = '1';
}

/**
 * 高亮指定线路及其关联同组线路 (Line Highlighting)
 * 作用：克隆线路矢量至 highlight-layer 图层并使其他线路淡化；按「交路」让位局部区段。
 * @param {string} lineId - 线路 ID
 * @param {string} [currentStationId=null] - 当前选中车站 ID
 * @param {boolean} [fromSync=false] - 是否由同组联动发起
 */
function highlightLine(lineId, currentStationId = null, fromSync = false) {
    const el = document.querySelector(`.line-visual-group[data-visual-id="${lineId}"]`);
    if (el) {
        el.classList.add('active');
        const lineData = linesData.find(l => l.id === lineId);
        // 交路方案：点中车站时只保留「经过它的交路」所覆盖的走向段与车站。
        //   · 主干共用区段归属全部交路 ⇒ 点主干车站时经过它的就是全部交路，主线支线一起亮；
        //   · 某条交路独有的区段只归属于它 ⇒ 点支线车站时只亮「支线 + 它贯通的主线」。
        // 段键来自 core/line-routing.js 的 segments()，每段走向只画一次、只亮一次，
        // 主支线或多个 way 重叠在同一区间时也不会被重复点亮/叠加。
        const plan = (lineData && CGoRouting)
            ? CGoRouting.plan(lineData, currentStationId, processedStations)
            : null;
        if (plan && !plan.allLit) {
            el.querySelectorAll('[data-seg-key]:not(.line-interaction)').forEach(p => {
                const key = p.getAttribute('data-seg-key');
                p.style.opacity = plan.litSegKeys.has(key) ? '1' : '0.1';
            });
            // 只在被淡化的交路上停靠的车站也一起淡化，否则会出现「走向已经变浅、
            // 站点与站名却还亮着」的割裂感；若该站还有**会画线的**其它线路经过
            // （那些线路并未淡化），则保持原样。判定收敛在 core/line-routing.js：
            // 只落点的线路（isPointOnly，如北京「中国铁路」）不算「别的线路」，
            // 否则北京 S2 点延庆站时沙城站的站名会一直亮着（分支走向却已淡化）。
            const keepsStationLit = (station) => (CGoRouting
                ? CGoRouting.hasOtherDrawnLine(station, lineId, linesData)
                : (station.relatedLines || []).some(id => id !== lineId));
            plan.dimStationIds.forEach(sid => {
                const s = processedStations[sid];
                if (s && keepsStationLit(s)) return;
                const node = document.getElementById('node_' + sid);
                if (node) node.style.opacity = '0.1';
                // 同址异名站（siblings，如莫斯科型换乘）共用图元但各有独立站名，
                // 只按 label_<id> 淡化会漏掉它们的站名，所以按 data-sid 一起处理；
                // clearHighlights() 清的就是 .label-group 的内联 opacity，能被还原。
                document.querySelectorAll(`.label-group[data-sid="${sid}"]`).forEach(el => {
                    el.style.opacity = '0.1';
                });
            });
        }
        const highlightLayer = document.getElementById('highlight-layer');
        if (highlightLayer) {
            if (!highlightLayer.querySelector(`[data-visual-id="${lineId}"]`)) {
                const clone = el.cloneNode(true);
                // 高亮层只是线路的视觉副本，不能继承 active 状态；否则原线路和副本会分别应用阴影滤镜，
                // 换乘站关联线路越多，Android Edge 上看到的阴影叠加层就越多。
                clone.classList.remove('active');
                const interactPath = clone.querySelectorAll('.line-interaction');
                interactPath.forEach(p => p.remove());
                // 让位（淡化）的区段不再进高亮层：它们本来就只是被压暗的背景，
                // 再叠一层 10% 透明度的副本会让「这条支线到底亮没亮」变得含糊，
                // 也违背「同一区间只高亮一次」的要求。
                if (plan && plan.dimSegKeys.size) {
                    clone.querySelectorAll('[data-seg-key]').forEach(p => {
                        if (plan.dimSegKeys.has(p.getAttribute('data-seg-key'))) p.remove();
                    });
                }
                highlightLayer.appendChild(clone);
            }
        }
        if (!fromSync) {
            const group = LINE_SYNC_GROUPS.find(g => g.includes(lineId));
            if (group) {
                group.forEach(partnerId => {
                    if (partnerId !== lineId) {
                        highlightLine(partnerId, currentStationId, true);
                    }
                });
            }
        }
        return true;
    } else {
        if (!fromSync) {
            console.warn(`未找到线路 ID: ${lineId}`);
        }
        return false;
    }
}

/**
 * 清除全图所有激活高亮状态
 */
function clearHighlights() {
    document.querySelectorAll('.active').forEach(el => el.classList.remove('active'));
    const highlightLayer = document.getElementById('highlight-layer');
    if (highlightLayer) {
        highlightLayer.innerHTML = '';
    }
    const segments = document.querySelectorAll('.line-visual-inner, .line-visual-outer, .line-visual-overlay');
    segments.forEach(el => {
        el.style.opacity = '';
    });
    // 恢复被支线淡化过的车站与站名
    document.querySelectorAll('.station[style*="opacity"], .label-group[style*="opacity"]').forEach(el => {
        el.style.opacity = '';
    });
}

/**
 * 组装虚拟换乘/出站连通与国铁接驳提示 HTML 模块
 * @param {string} stationId - 车站 ID
 * @returns {string} 换乘指引 HTML 字符串
 */
function generateTransferHtml(stationId) {
    let html = '';
    const getSortedLineIcons = (targetSids) => {
        const uniqueLines = new Map();
        targetSids.forEach(tid => {
            const tStation = processedStations[tid];
            if (tStation?.relatedLines) {
                tStation.relatedLines.forEach(lid => {
                    if (uniqueLines.has(lid)) return;
                    const line = linesData.find(l => l.id === lid);
                    if (line) {
                        const meta = getLineSvgMeta(line.id) || LINE_META[line.name] || {};
                        uniqueLines.set(lid, {
                            id: line.id,
                            name: line.name,
                            svg: meta.svg ? getSvgPath(meta.svg) : null,
                            svgclr: meta.svgclr || line.color,
                            svgtext: meta.svgtext || '#ffffff',
                            targetSid: tid
                        });
                    }
                });
            }
        });
        const sortedList = Array.from(uniqueLines.values()).sort((a, b) => {
            return window.getLineSortIndex(a.id) - window.getLineSortIndex(b.id);
        });
        return sortedList.map(item => {
            const styleStr = item.svgclr ? `--svgclr:${item.svgclr}; --svgtext:${item.svgtext};` : '';
            return item.svg ?
                `<span class="svg-icon-placeholder line-badge transfer-link" role="button" tabindex="0" aria-label="前往 ${escapeHtml(item.name)} 换乘车站" data-jump-sid="${escapeHtml(item.targetSid)}" data-src="${item.svg}" style="display:inline-block; margin-left:2px; margin-top:6px; vertical-align:middle; cursor:pointer; ${styleStr}"></span>` :
                `<span class="text-badge" style="display:inline-block; margin-left:2px; margin-top:6px;">${item.name}</span>`;
        }).join('');
    };
    if (typeof VIRTUAL_TRANSFER_MAP !== 'undefined' && VIRTUAL_TRANSFER_MAP[stationId]) {
        const icons = getSortedLineIcons(VIRTUAL_TRANSFER_MAP[stationId]);
        if (icons) html += `<div class="transfer-section"><div class="info-row" style="align-items:center;"><span class="info-label">可接驳或付费换乘至</span><div style="flex:1;text-align:right;">${icons}</div></div></div>`;
    }
    if (typeof VIRTUAL_FREE_TRANSFER_MAP !== 'undefined' && VIRTUAL_FREE_TRANSFER_MAP[stationId]) {
        const icons = getSortedLineIcons(VIRTUAL_FREE_TRANSFER_MAP[stationId]);
        if (icons) html += `<div class="transfer-section"><div class="info-row" style="align-items:center;"><span class="info-label" style="font-size:12px;">电子客票可免费站外换乘</span><div style="flex:1;text-align:right;">${icons}</div></div></div>`;
    }
    return html;
}

/**
 * 渲染车站详情主面板 (Station Detail Modal / Drawer)
 * 包含：
 * 1. 顶部中英文站名、换乘/同台换乘徽章、曾用名气泡；
 * 2. 多线路选项卡切换 (多线换乘站时可查看各线路上一站/下一站/间距及首末班车)；
 * 3. 车站卡片系统 (StaCard) 微缩视窗嵌入（高德地图瓦片/立体车站结构）；
 * 4. 底部外部导航链接（高德地图导航、12306 购票外链、时刻表直达）。
 * @param {Object} station - 车站对象
 * @param {number} [initialTabIndex=0] - 默认激活选项卡索引
 */
function renderUserModePanel(station, initialTabIndex = 0) {
    const city = getActiveCity();
    const CROSS_PLATFORM_STATIONS = city.CROSS_PLATFORM_STATIONS || [];
    const relatedLinesInfo = [];
    const companyList = [];
    const MERGE_STATIONS = city.MERGE_STATIONS || [];
    const isMergeStation = MERGE_STATIONS.includes(station.id);
    const isSuburbanStation = station.relatedLines?.some(isSuburbanService);
    const isRwyStation = station.relatedLines && (station.relatedLines.includes('Rwy') || station.relatedLines.includes('Rwy2'));
    const isNoStation = station.type === 'no';
    const isTsfMode = station.type === 'tsf' && !isSuburbanStation;
    const isCrossPlatformDisplay = isTsfMode && CROSS_PLATFORM_STATIONS.includes(station.id);
    const findScheduleUrl = (lineId, stationId) => {
        if (typeof GLOBAL_SCHEDULE_DATA === 'undefined' || !GLOBAL_SCHEDULE_DATA) return null;
        const lineData = GLOBAL_SCHEDULE_DATA[lineId];
        if (!lineData) return null;
        return resolveScheduleHref(lineData[stationId]);
    };
    const getInfoStr = (sid, dist, fromSid) => {
        const sName = processedStations[sid]?.cn || "未知";
        const strDist = (dist === undefined || dist === null) ? "" : String(dist).trim();
        if (strDist && strDist !== "0" && strDist !== "?" && strDist !== "??") {
            return `${sName} <span style="color:var(--text-light);font-size:10px;">(${strDist}米)</span>`;
        }
        if (fromSid) {
            const estimated = estimateSchematicMeters(fromSid, sid);
            if (estimated != null) {
                return `${sName} <span style="color:var(--text-light);font-size:10px;">(约${estimated}米)</span>`;
            }
        }
        return sName;
    };
    linesData.forEach(line => {
        // 交路模型：车站只要落在任意一条交路上（stationIds-way1 … -way99）就算经停本线
        const stationWays = lineWaysOfStation(line, station.id);
        const isStationOnLine = line.isPointOnly
            ? (line.stationIds || []).includes(station.id)
            : stationWays.length > 0;
        if (isStationOnLine) {
            const lineMeta = getLineSvgMeta(line.id) || {};
            const defaultMeta = {
                svg: line.svg || lineMeta.svg || null,
                svgclr: line.svgclr || lineMeta.svgclr || line.color,
                svgtext: line.svgtext || lineMeta.svgtext || '#ffffff',
                company: line.company || lineMeta.company || (city.LINE_META && city.LINE_META[line.name]?.company) || "未知运营"
            };
            const finalCompany = defaultMeta.company;
            companyList.push(finalCompany);
            let staConfig = null;
            if (window.STA_DATA) {
                staConfig = window.STA_DATA.find(d => d.stationId === station.id && d.lineId === line.id);
            }
            const isRwyLine = line.id === 'Rwy' || line.id === 'Rwy2';
            const hasDistanceData = (line.distances && line.distances.length > 0) ||
                (line.distances2 && line.distances2.length > 0) ||
                lineWays(line).some(w => w.distances && w.distances.length > 0);
            if (line.isPointOnly && !hasDistanceData) {
                relatedLinesInfo.push({
                    name: line.name,
                    id: line.id,
                    svg: defaultMeta.svg ? getSvgPath(defaultMeta.svg) : null,
                    svgclr: defaultMeta.svgclr,
                    svgtext: defaultMeta.svgtext,
                    isPointOnly: true,
                    prev: null,
                    next: null,
                    company: finalCompany,
                    isRwy: isRwyLine,
                    lineColor: line.color,
                    staConfig: staConfig
                });
                return;
            }
            let prevInfo = "无";
            let nextInfo = "无";
            const isLoop = line.isLoop === true;
            const routeWays = lineWays(line);
            if (routeWays.length > 1) {
                // 多交路：逐条交路取前后站，按目标站去重（core/line-routing.js 的 neighbors）。
                // 不同交路在这一站的行车方向可能相反（厦门 BRT 快5路与快2/快7 同段反向，
                // 前埔枢纽站既是快3/快5 的终点又是快6/快9 的起点），只并排列出站名会得到
                // 「上一站 洪文 / 下一站 洪文」这种读不通的行。因此只在**确实需要区分**时
                // 才补注候选所属的交路名（wayNames，缺省按首末站推导）：
                //   · 同一方向出现多个候选（分岔方向不同）；或
                //   · 上一站与下一站是同一座车站（终点/起点同站，靠交路区分来去方向）。
                // 其余情况（如花桥这种只被一条交路经过的端部站、所有交路同向的共用主干站）
                // 仍保持原来的一行干净显示，不添冗余标注。
                const nb = CGoRouting.neighbors(line, station.id);
                const prevIds = new Set(nb.prev.map(p => p.id));
                const showWay = nb.prev.length > 1 || nb.next.length > 1
                    || nb.next.some(n => prevIds.has(n.id));
                const renderSide = (items) => {
                    if (!items.length) return "";
                    const rows = items.map(it => {
                        const html = getInfoStr(it.id, it.distance, station.id);
                        if (!showWay) return html;
                        const labels = it.wayKeys.map(key => lineWayLabel(line, key)).filter(Boolean);
                        return labels.length
                            ? `${html} <span style="color:var(--text-light);font-size:10px;">· ${labels.join("/")}</span>`
                            : html;
                    });
                    // 多候选时每个候选单独一行：值栏很窄，挤在一行会把「· 快5路」折到下一行
                    return rows.join(items.length > 1 ? '<br>' : '　/　');
                };
                const prevList = renderSide(nb.prev);
                const nextList = renderSide(nb.next);
                if (prevList) prevInfo = prevList;
                if (nextList) nextInfo = nextList;
            } else {
                const ids = (routeWays[0] && routeWays[0].ids) || [];
                const dists = (routeWays[0] && routeWays[0].distances) || line.distances || [];
                const distsReverse = line.distances2;
                const idx = ids.indexOf(station.id);
                const len = ids.length;
                if (idx !== -1) {
                    if (isLoop) {
                        const prevIdx = (idx - 1 + len) % len;
                        const nextIdx = (idx + 1) % len;
                        const prevDistVal = (distsReverse && distsReverse[prevIdx] !== undefined)
                            ? distsReverse[prevIdx] : dists[prevIdx];
                        const nextDistVal = dists[idx];
                        prevInfo = getInfoStr(ids[prevIdx], prevDistVal, station.id);
                        nextInfo = getInfoStr(ids[nextIdx], nextDistVal, station.id);
                    } else {
                        if (idx > 0) {
                            const prevDistVal = (distsReverse && distsReverse[idx - 1] !== undefined)
                                ? distsReverse[idx - 1] : dists[idx - 1];
                            prevInfo = getInfoStr(ids[idx - 1], prevDistVal, station.id);
                        }
                        if (idx < len - 1) {
                            nextInfo = getInfoStr(ids[idx + 1], dists[idx], station.id);
                        }
                    }
                }
            }
            const timeUrl = findScheduleUrl(line.id, station.id);
            relatedLinesInfo.push({
                name: line.name,
                id: line.id,
                svg: defaultMeta.svg ? getSvgPath(defaultMeta.svg) : null,
                svgclr: defaultMeta.svgclr,
                svgtext: defaultMeta.svgtext,
                isPointOnly: false,
                prev: prevInfo, next: nextInfo, company: finalCompany,
                lineColor: line.color, staConfig: staConfig, scheduleUrl: timeUrl,
                // 该站经过的交路（branch 线路才有意义；单交路时为空，面板不渲染该行）
                ways: routeWays.length > 1
                    ? Array.from(new Set(stationWays.map(w => lineWayLabel(line, w)).filter(Boolean)))
                    : [],
                // 带线路内交路编号（1～N）的交路列表，供信息板分行展示（如 1、3 对应 way1、way3）
                wayItems: routeWays.length > 1
                    ? (() => {
                        const items = [];
                        const seenKeys = new Set();
                        (stationWays || []).forEach(w => {
                            const wKey = (w && (w.key || w.wayKey)) || (typeof w === 'string' ? w : '');
                            if (!wKey || seenKeys.has(wKey)) return;
                            seenKeys.add(wKey);
                            const pos = routeWays.findIndex(rw => rw && rw.key === wKey);
                            const num = pos >= 0 ? pos + 1 : (parseInt(String(wKey).replace(/^way/, ''), 10) || (items.length + 1));
                            const label = lineWayLabel(line, wKey);
                            if (label) items.push({ num: num, key: wKey, label: label });
                        });
                        items.sort((a, b) => a.num - b.num);
                        return items;
                    })()
                    : [],
                // 交路行的标题文案（缺省「交路」；城市可在 data_lines.js 里用 waySectionLabel 覆盖）
                waySectionLabel: line.waySectionLabel || null
            });
        }
    });
    if (typeof city.handleLineMerge === 'function') {
        city.handleLineMerge(station, relatedLinesInfo);
    }
    relatedLinesInfo.sort((a, b) => {
        const idxA = window.getLineSortIndex(a.id);
        const idxB = window.getLineSortIndex(b.id);
        if (idxA !== idxB) return idxA - idxB;
        if (a.isPointOnly !== b.isPointOnly) {
            return a.isPointOnly ? 1 : -1;
        }
        return 0;
    });
    let companyStr = city.formatCompanyString ? city.formatCompanyString(companyList) : [...new Set(companyList)].join("，");
    const typeMap = { 'dot': '普通站', 'tsf': '换乘站', 'tsfo': '站外换乘站', 'diy': '换乘和接驳站', 'no': '未开通车站', 'rdot': '中国铁路车站' };
    const stationTypeStr = typeMap[station.type] || '普通站';
    const badgesHtml = relatedLinesInfo.map(info => {
        const styleStr = info.svgclr ? `--svgclr:${info.svgclr}; --svgtext:${info.svgtext};` : '';
        return info.svg ? `<span class="svg-icon-placeholder line-badge" data-src="${info.svg}" style="${styleStr}"></span>` : `<span class="text-badge">${info.name}</span>`;
    }).join('');
    const createRow = (label, value) => {
        if (isMergeStation && value === "无") return "";
        return `<div class="info-row"><span class="info-label">${label}</span><span class="info-value" style="line-height:1.4;">${value}</span></div>`;
    };
    const getStaCardAreaHtml = (info, isHoisted = false) => {
        if (typeof city.getStaCardHtml === 'function') {
            return city.getStaCardHtml(station, info, isHoisted);
        }
        return '';
    };
    let commonStaCardHtml = '';
    if (isCrossPlatformDisplay) {
        const mainLine = relatedLinesInfo.find(info => typeof city.hasStaCard === 'function' && city.hasStaCard(station.id, info.id, info)) || relatedLinesInfo[0] || {};
        commonStaCardHtml = getStaCardAreaHtml(mainLine, true);
    }
    let transferHtml = '';
    if (typeof generateTransferHtml === 'function') {
        transferHtml = generateTransferHtml(station.id);
    }
    let tabsNavHtml = '<div class="panel-tabs-nav">';
    let tabsContentHtml = '<div class="panel-tabs-body">';
    const displayLines = relatedLinesInfo.filter(info => !info.isPointOnly || info.id === 'Rwy');
    const infoPanel = document.getElementById('info-panel');
    if (!infoPanel) return;

    // 构建模块化渲染上下文
    const context = {
        station,
        initialTabIndex,
        city,
        CROSS_PLATFORM_STATIONS,
        MERGE_STATIONS,
        isMergeStation,
        isSuburbanStation,
        isRwyStation,
        isNoStation,
        isTsfMode,
        isCrossPlatformDisplay,
        relatedLinesInfo,
        companyList,
        displayLines,
        helpers: {
            findScheduleUrl,
            getInfoStr,
            generateTransferHtml,
            updateStationSectionTitle,
            handleShare,
            updateShareMeta,
            resetMapState,
            toggleMobilePanelSize,
            updateExpandIcon,
            renderStationCardsInPanel,
            selectStation,
            injectInlineSvgs,
            initPanelDrag,
            initMobileSheetDrag,
            adjustPanelPosition
        }
    };

    // 优先调用 StationBoard 模块化渲染引擎
    if (window.StationBoard && typeof window.StationBoard.render === 'function') {
        window.StationBoard.render(infoPanel, context);
        return;
    }
    console.warn('[CGo-OpenMap] StationBoard 模块未就绪，跳过车站面板渲染');
}
function toggleMobilePanelSize(station) {
    // 三档循环：收起 → 半屏 → 全屏 → 半屏
    const isCollapsed = document.body.classList.contains('panel-sheet-collapsed');
    const isExpanded  = document.body.classList.contains('mobile-panel-expanded');

    if (isCollapsed) {
        // 收起 → 半屏
        document.body.classList.remove('panel-sheet-collapsed');
        document.body.classList.remove('mobile-panel-docked-full');
        // mobile-split-active 应已就均存在；如果尚未添加则补上
        if (!document.body.classList.contains('mobile-split-active')) {
            document.body.classList.add('mobile-split-active');
        }
    } else if (!isExpanded) {
        // 半屏 → 全屏
        document.body.classList.add('mobile-panel-expanded');
        document.body.classList.remove('panel-sheet-collapsed');
        // 落定后添加 docked-full（用于触发顶部填色）
        setTimeout(() => {
            if (document.body.classList.contains('mobile-panel-expanded')) {
                document.body.classList.add('mobile-panel-docked-full');
            }
        }, 400);
    } else {
        // 全屏 → 半屏
        document.body.classList.remove('mobile-panel-expanded');
        document.body.classList.remove('mobile-panel-docked-full');
    }
    if (typeof mapContainer !== 'undefined' && typeof currentScale !== 'undefined' && station) {
        const viewportW = mapContainer.clientWidth;
        const viewportH = mapContainer.clientHeight;
        const targetVisualY = viewportH * 0.2;
        const targetVisualX = viewportW / 2;
        currentX = targetVisualX - (station.x * currentScale);
        currentY = targetVisualY - (station.y * currentScale);
        if (typeof enforceBoundaries === 'function') enforceBoundaries();
        if (typeof updateMapTransform === 'function') updateMapTransform();
    }
}
function updateExpandIcon(btn, isExpanded) {
    if (!btn) return;
    if (isExpanded) {
        btn.innerHTML = `<cgo-icon name="expand-more" size="18"></cgo-icon>`;
    } else {
        btn.innerHTML = `<cgo-icon name="expand-less" size="18"></cgo-icon>`;
    }
}
async function renderStationCardsInPanel(panel, targetStation) {
    const infoPanel = panel || document.getElementById('info-panel');
    if (!infoPanel) return;
    const city = getActiveCity();
    if (typeof city.renderStaCards === 'function') {
        try {
            await city.renderStaCards(infoPanel, targetStation);
        } catch (e) {
            console.warn("[StaCard] 渲染车站卡片异常:", e);
        }
    }
    setTimeout(() => {
        if (typeof adjustPanelPosition === 'function') {
            adjustPanelPosition();
        }
    }, 50);
}

function resetMapState(opts = {}) {
    hideLineTooltipNow();
    const infoPanel = document.getElementById('info-panel');
    const dynamicContainer = document.getElementById('sidebar-dynamic-content');
    // 焦点仍在信息板内时，关闭后归还给当初的触发元素；焦点已在别处（如点了地图）则不打扰
    const focusWasInPanel = Boolean(infoPanel && document.activeElement && infoPanel.contains(document.activeElement));
    pendingPanelFocus = false;
    infoPanel?._tabSwipeCleanup?.();
    if (infoPanel) infoPanel._tabSwipeCleanup = null;
    infoPanel?._mobileSheetDragCleanup?.();
    if (infoPanel) infoPanel._mobileSheetDragCleanup = null;
    if (isCgoWmDesktop()) {
        if (!opts?.fromCgoWm) {
            window.CGoWMAdapter.deactivateStation({ clearFloat: true });
        }
        if (infoPanel && !opts?.fromMinimize && !opts?.preserveSidebarStations && !window.CGoWMAdapter.hasStationSidebar?.()) {
            infoPanel.style.display = 'none';
        }
    } else if (infoPanel && (window.innerWidth <= 640 || !document.body.classList.contains('legend-pinned'))) {
        infoPanel.style.display = 'none';
    }
    const selector = document.getElementById('station-selector');
    if (selector) selector.remove();
    document.body.classList.remove('mobile-split-active');
    document.body.classList.remove('mobile-panel-expanded');
    document.body.classList.remove('panel-sheet-collapsed');
    document.body.classList.remove('panel-sheet-dragging');
    document.body.classList.remove('mobile-panel-docked-full');
    clearHighlights();
    lastSelectedStationId = null;
    if (isCgoWmDesktop()) {
        rebuildSidebarHistory();
    } else if (window.innerWidth > 640 && document.body.classList.contains('legend-pinned') && dynamicContainer) {
        const sections = dynamicContainer.querySelectorAll('.station-history-section');
        sections.forEach(sec => sec.classList.add('collapsed'));
    }
    enforceBoundaries();
    mapContent.classList.add('animate-zoom');
    updateMapTransform();
    updateShareMeta(null); // Restore original title/meta
    setTimeout(() => mapContent.classList.remove('animate-zoom'), 300);
    if (focusWasInPanel) restorePanelFocus();
    else panelFocusReturnEl = null;
}


/**
 * 移动端三档抽屉拖拽系统 (Mobile Three-Stage Sheet Drag)
 * 三档：收起(panel-sheet-collapsed) / 半屏(mobile-split-active) / 全屏(mobile-panel-expanded)
 * 技术：Pointer Event，速度估算，临界阻尼弹簧落位动画
 */
function initMobileSheetDrag() {
    if (window.innerWidth > 640) return;
    const panel = document.getElementById('info-panel');
    if (!panel || !window.CGoMobileSheet) return;
    panel._mobileSheetDragCleanup?.();
    panel._tabSwipeCleanup?.();
    panel._tabSwipeCleanup = window.CGoPanelTabSwipe?.attach(panel);
    let mapFollow = null;
    panel._mobileSheetDragCleanup = window.CGoMobileSheet.attach(panel, {
        getStage: () => document.body.classList.contains('panel-sheet-collapsed') ? 'collapsed'
            : document.body.classList.contains('mobile-panel-expanded') ? 'full' : 'half',
        getDetents: ({ footerHeight = 0, fullTop, safeBottom = 0 } = {}) => window.CGoMobileSheet.computeDetents({
            fullTop,
            footerHeight,
            safeBottom,
            headerHeight: Math.ceil(panel.querySelector('.panel-header')?.getBoundingClientRect().height || 80),
        }),
        onStage: stage => {
            document.body.classList.toggle('panel-sheet-collapsed', stage === 'collapsed');
            document.body.classList.toggle('mobile-panel-expanded', stage === 'full');
            document.body.classList.remove('mobile-panel-docked-full');
            document.body.classList.add('mobile-split-active');
        },
        onStart: () => {
            document.body.classList.remove('mobile-panel-docked-full');
            mapContent.classList.remove('animate-zoom');
        },
        onGeometry: ({ top, dragging }) => {
            // 跟手时只平移既有图层，保持当前缩放，不逐帧重算车站或线路。
            if (!mapFollow) mapFollow = { top, y: currentY };
            currentY = mapFollow.y + (top - mapFollow.top) / 2;
            mapContent.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) scale(${currentScale})`;
            if (!dragging) {
                mapFollow = null;
                document.body.classList.toggle('mobile-panel-docked-full', document.body.classList.contains('mobile-panel-expanded'));
                markMapMoving();
            }
        }
    });
}

function handleShare(station, lineId = "") {
    const attr = 'nmlsta';

    if (!lineId && station.relatedLines && station.relatedLines.length > 0) {
        lineId = station.relatedLines[0];
    }

    let tabSuffix = "";
    const infoPanel = document.getElementById('info-panel');
    if (infoPanel) {
        const activeTab = infoPanel.querySelector('.tab-item.active');
        const allTabs = infoPanel.querySelectorAll('.tab-item');
        if (activeTab) {
            const idx = Array.from(allTabs).indexOf(activeTab);
            // 选项卡是 tab1, tab2... (1-based)
            tabSuffix = `tab${idx + 1}`;
        }
    }

    const baseUrl = (typeof window.CGO_PUBLIC_BASE_URL === 'string' && window.CGO_PUBLIC_BASE_URL)
        ? window.CGO_PUBLIC_BASE_URL
        : (window.location.origin + window.location.pathname);
    const activeCid = window.CityDataManager?.getCurrentCityId?.() || getActiveCity()?.id || '';
    const citySuffix = activeCid ? `&city=${encodeURIComponent(activeCid)}` : '';
    const shareUrl = `${baseUrl}?=${attr}&${encodeURIComponent(lineId)}&${encodeURIComponent(station.id)}${tabSuffix}${citySuffix}`;
    const shareTitle = `${formatStationWindowTitle(station)}运营信息`;
    const shareText = shareUrl;

    if (navigator.share) {
        navigator.share({
            title: shareTitle,
            text: shareText === shareUrl ? "" : shareText,
            url: shareUrl,
        }).catch(err => {
            console.warn("Share failed:", err);
            copyToClipboard(shareUrl);
        });
    } else {
        copyToClipboard(shareUrl);
    }
}

function copyToClipboard(text) {
    const el = document.createElement('textarea');
    el.value = text;
    document.body.appendChild(el);
    el.select();
    try {
        document.execCommand('copy');
        showToast("已复制分享链接");
    } catch (err) {
        console.error("Copy failed", err);
    }
    document.body.removeChild(el);
}

function showToast(message, type = 'success') {
    if (typeof CGO !== 'undefined' && CGO.showToast) {
        CGO.showToast(message, type);
        return;
    }
    let toast = document.getElementById('map-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'map-toast';
        toast.style.cssText = `
            position: fixed;
            bottom: 30px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(0, 0, 0, 0.8);
            color: #fff;
            padding: 8px 16px;
            border-radius: 20px;
            font-size: 13px;
            z-index: 110000;
            transition: opacity 0.3s;
            pointer-events: none;
            box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        `;
        document.body.appendChild(toast);
    }
    toast.innerText = message;
    announce(message);
    toast.style.opacity = '1';

    if (window.toastTimer) clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => {
        toast.style.opacity = '0';
    }, 2000);
}

function updateShareMeta(station) {
    const title = station ? `${formatStationWindowTitle(station)}详细信息` : originalTitle;
    const desc = station ? "CGo OpenMap" : originalDesc;
    const logo = new URL('./assets/icons/omicon.png', window.location.href).href;

    document.title = title;

    const metaTags = [
        { property: 'og:title', content: title },
        { property: 'og:description', content: desc },
        { property: 'og:image', content: logo },
        { name: 'description', content: desc }
    ];

    metaTags.forEach(tag => {
        let el = tag.property
            ? document.querySelector(`meta[property="${tag.property}"]`)
            : document.querySelector(`meta[name="${tag.name}"]`);

        if (!el) {
            el = document.createElement('meta');
            if (tag.property) el.setAttribute('property', tag.property);
            if (tag.name) el.setAttribute('name', tag.name);
            document.head.appendChild(el);
        }
        el.setAttribute('content', tag.content);
    });
}

/**
 * 平滑贝塞尔曲线折线倒角算法 (Corner Rounding & Smoothing Algorithm)
 *
 * 实现已抽至 `core/path-geometry.js`，由本引擎与 OpenMap Editor 编辑器共用——
 * 编辑器预览与实际渲染必须是逐字节相同的 path 指令，否则在编辑器里调出来的
 * 走向与圆角上线后会是另一个样子。此处保留同名同签名的薄封装，调用方无需改动。
 *
 * @param {Array<{x: number, y: number, r?: number}>} points - 折线点阵坐标数组
 * @param {boolean|number} [roundingParam=false] - 是否启用严格倒角限制或指定限制比例因子
 * @returns {string} SVG Path 数据指令字符串 (如 "M 10 10 L 20 20 Q 30 20 30 30...")
 */
function generateRoundedPath(points, roundingParam = false) {
    return window.CGoPathGeometry.generateRoundedPath(points, roundingParam);
}

/**
 * 组装连接线 Path 指令
 */
function getConnectorPath(conn) {
    const sFrom = processedStations[conn.from];
    const sTo = processedStations[conn.to];
    if (sFrom && sTo) {
        const nodeOffset = (station, lineId) => {
            if (!lineId || !Array.isArray(station.transferNodes)) return { x: 0, y: 0 };
            const n = station.transferNodes.find(item => item && item.lineId === lineId);
            return n ? { x: Number(n.dx) || 0, y: Number(n.dy) || 0 } : { x: 0, y: 0 };
        };
        const fromOff = nodeOffset(sFrom, conn.fromLine);
        const toOff = nodeOffset(sTo, conn.toLine);
        let x1 = sFrom.x + fromOff.x + (conn.offsetFrom?.x || 0);
        let y1 = sFrom.y + fromOff.y + (conn.offsetFrom?.y || 0);
        let x2 = sTo.x + toOff.x + (conn.offsetTo?.x || 0);
        let y2 = sTo.y + toOff.y + (conn.offsetTo?.y || 0);
        return `M ${x1} ${y1} L ${x2} ${y2}`;
    }
    return null;
}

function createSvgPath(d, color, width) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    path.setAttribute("stroke", color);
    path.setAttribute("stroke-width", width);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke-linecap", "round");
    return path;
}

/**
 * 显示线路悬停徽标提示 (Tooltip)
 */
function handleTooltipShow(lineName) {
    // 城市可用 getTooltipBadge(lineName) 覆盖悬停徽标，例如双色共线段只挂一个蓝绿标
    const city = getActiveCity();
    const override = city && typeof city.getTooltipBadge === 'function'
        ? city.getTooltipBadge(lineName) : null;
    const meta = override || getLineSvgMeta(lineName);
    if (meta && meta.svg) {
        lineTooltip.innerHTML = '';
        const span = document.createElement('span');
        span.className = 'svg-icon-placeholder';
        span.dataset.src = getSvgPath(meta.svg);
        const styleStr = meta.svgclr ? `display:block; height:34px; width:auto; --svgclr:${meta.svgclr}; --svgtext:${meta.svgtext};` : "display:block; height:34px; width:auto;";
        span.style.cssText = styleStr;
        lineTooltip.appendChild(span);
        lineTooltip.style.display = 'block';
        injectInlineSvgs(lineTooltip);
    } else {
        lineTooltip.style.display = 'none';
    }
}

function updateTooltipPos(x, y) {
    lineTooltip.style.left = x + 'px';
    lineTooltip.style.top = y + 'px';
}

function triggerUpdateZoom(newScale) {
    hideLineTooltipNow();
    applyCenteredScale(newScale, { animate: true });
}

function adjustPanelPosition() {
    if (window.innerWidth <= 640 || isCgoWmDesktop()) return;
    const infoPanel = document.getElementById('info-panel');
    if (!infoPanel) return;
    const rect = infoPanel.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const padding = 20;
    if (rect.bottom > viewportHeight - padding) {
        const overflow = rect.bottom - (viewportHeight - padding);
        const currentTop = parseInt(infoPanel.style.top || 0);
        let newTop = currentTop - overflow;
        if (newTop < 15) newTop = 15;
        infoPanel.classList.add('panel-adjust-anim');
        infoPanel.style.top = newTop + 'px';
        setTimeout(() => {
            infoPanel.classList.remove('panel-adjust-anim');
        }, 300);
    }
}

/**
 * 判断指定线路 ID 是否属于市郊铁路/城际通勤线路
 */
function isSuburbanLine(lid) {
    const city = getActiveCity();
    if (typeof city.isSuburbanLine === 'function') {
        return city.isSuburbanLine(lid);
    }
    const suburbanLines = city.SUBURBAN_LINES || ['S1', 'S2', 'S5', 'S6', 'Rwy', 'Rwy2'];
    return suburbanLines.includes(lid);
}

// 国铁落点只追加 12306 入口，不代表该站有市郊客运服务。
function isSuburbanService(id) {
    return isSuburbanLine(id) && !linesData.some(line => line.id === id && line.isPointOnly);
}

// LBS 地理坐标字典与加载状态
let STATION_GEO_MAP = {};
let isGeoLoaded = false;
const GEO_PATCH = {};

/**
 * 初始化 LBS 地理定位系统与车站经纬度数据 (amap_data.json)
 */
async function initGeoSystem() {
    const btn = document.getElementById('locate-btn');
    if (btn) btn.addEventListener('click', findNearestStation);
    const city = getActiveCity();
    const geoDataUrl = (city.dataFiles && city.dataFiles.amapDataUrl) ? city.dataFiles.amapDataUrl : null;
    if (!geoDataUrl) {
        console.log("LBS: 当前城市未配置地理坐标数据文件。");
        if (btn) btn.style.opacity = 0.5;
        return;
    }
    try {
        const response = await fetch(geoDataUrl);
        if (!response.ok) throw new Error("File not found");
        const data = await response.json();
        data.l.forEach(line => {
            line.st.forEach(sta => {
                const coords = sta.sl.split(',').map(Number);
                STATION_GEO_MAP[sta.n] = coords;
            });
        });
        Object.assign(STATION_GEO_MAP, GEO_PATCH);
        isGeoLoaded = true;
        schematicMetersPerPixelCache = undefined;
        console.log(`LBS: Loaded ${Object.keys(STATION_GEO_MAP).length} geo points.`);
    } catch (e) {
        console.warn(`LBS: Failed to load ${geoDataUrl}. Nearest station feature disabled.`);
        if (btn) btn.style.opacity = 0.5;
    }
}

/**
 * 检索距离用户当前地理位置最近的车站 (Find Nearest Station via Geolocation)
 */
let isLocatingNearestStation = false;
function findNearestStation() {
    if (isLocatingNearestStation) return;
    if (!isGeoLoaded) {
        showToast("地图数据加载中，请稍后再试...", "warning");
        return;
    }
    const btn = document.getElementById('locate-btn');
    const originalIcon = `<svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:currentColor;"><path d="M12 8c-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm8.94 3c-.46-4.17-3.77-7.48-7.94-7.94V1h-2v2.06C6.83 3.52 3.52 6.83 3.06 11H1v2h2.06c.46 4.17 3.77 7.48 7.94 7.94V23h2v-2.06c4.17-.46 7.48-3.77 7.94-7.94H23v-2h-2.06zM12 19c-3.87 0-7-3.13-7-7s3.13-7 7-7 7 3.13 7 7-3.13 7-7 7z"/></svg>`;
    if (btn) btn.innerHTML = `<svg viewBox="0 0 24 24" style="width:20px;height:20px;fill:currentColor;animation:spin 1s linear infinite;"><path d="M12 4V2A10 10 0 0 0 2 12h2a8 8 0 0 1 8-8z"/></svg>`;
    if (!navigator.geolocation) {
        showToast("您的浏览器不支持定位功能", "warning");
        if (btn) btn.innerHTML = originalIcon;
        return;
    }
    isLocatingNearestStation = true;
    const geoOptions = {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
    };
    const successCallback = (position) => {
        isLocatingNearestStation = false;
        const wgsLat = position.coords.latitude;
        const wgsLng = position.coords.longitude;
        const [gcjLng, gcjLat] = wgs2gcj(wgsLng, wgsLat);
        let minDist = Infinity;
        let nearestSid = null;
        let nearestName = "";
        for (let sid in processedStations) {
            const s = processedStations[sid];
            let coords = STATION_GEO_MAP[s.cn];
            if (!coords) coords = STATION_GEO_MAP[s.cn + "站"];
            if (!coords) coords = STATION_GEO_MAP[s.cn.replace(/站$/, "")];
            if (coords) {
                const dist = getDistance(gcjLat, gcjLng, coords[1], coords[0]);
                if (dist < minDist) {
                    minDist = dist;
                    nearestSid = sid;
                    nearestName = s.cn;
                }
            }
        }
        if (btn) btn.innerHTML = originalIcon;
        if (nearestSid) {
            let distText = minDist < 1000 ? `${Math.round(minDist)}米` : `${(minDist / 1000).toFixed(1)}公里`;
            showToast(`离您最近的车站是【${nearestName}】(约 ${distText})`, "info");
            selectStation(nearestSid);
        } else {
            showToast("无法定位最近车站 (数据匹配失败)", "warning");
        }
    };
    const errorCallback = (error) => {
        isLocatingNearestStation = false;
        if (btn) btn.innerHTML = originalIcon;
        let msg = "定位失败";
        switch (error.code) {
            case 1: msg = "定位权限被拒绝，请在系统设置中允许浏览器使用位置信息。"; break;
            case 2: msg = "位置不可用 (请检查 GPS 或网络)"; break;
            case 3: msg = "定位请求超时 (请在开阔地带重试)"; break;
        }
        showToast(msg, "warning");
    };
    navigator.geolocation.getCurrentPosition(successCallback, errorCallback, geoOptions);
}

/**
 * WGS-84 地球坐标系 转 GCJ-02 火星加密坐标系算法
 * @param {number} wgsLon - WGS84 经度
 * @param {number} wgsLat - WGS84 纬度
 * @returns {[number, number]} [gcjLon, gcjLat]
 */
function wgs2gcj(wgsLon, wgsLat) {
    if (outOfChina(wgsLon, wgsLat)) {
        return [wgsLon, wgsLat];
    }
    const PI = 3.14159265358979324;
    const a = 6378245.0;
    const ee = 0.00669342162296594323;
    let dLat = transformLat(wgsLon - 105.0, wgsLat - 35.0);
    let dLon = transformLon(wgsLon - 105.0, wgsLat - 35.0);
    const radLat = wgsLat / 180.0 * PI;
    let magic = Math.sin(radLat);
    magic = 1 - ee * magic * magic;
    const sqrtMagic = Math.sqrt(magic);
    dLat = (dLat * 180.0) / ((a * (1 - ee)) / (magic * sqrtMagic) * PI);
    dLon = (dLon * 180.0) / (a / sqrtMagic * Math.cos(radLat) * PI);
    const mgLat = wgsLat + dLat;
    const mgLon = wgsLon + dLon;
    return [mgLon, mgLat];
}

function transformLat(x, y) {
    const PI = 3.14159265358979324;
    let ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
    ret += (20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0 / 3.0;
    ret += (20.0 * Math.sin(y * PI) + 40.0 * Math.sin(y / 3.0 * PI)) * 2.0 / 3.0;
    ret += (160.0 * Math.sin(y / 12.0 * PI) + 320 * Math.sin(y * PI / 30.0)) * 2.0 / 3.0;
    return ret;
}

function transformLon(x, y) {
    const PI = 3.14159265358979324;
    let ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
    ret += (20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0 / 3.0;
    ret += (20.0 * Math.sin(x * PI) + 40.0 * Math.sin(x / 3.0 * PI)) * 2.0 / 3.0;
    ret += (150.0 * Math.sin(x / 12.0 * PI) + 300.0 * Math.sin(x / 30.0 * PI)) * 2.0 / 3.0;
    return ret;
}

function outOfChina(lon, lat) {
    if (lon < 72.004 || lon > 137.8347) return true;
    if (lat < 0.8293 || lat > 55.8271) return true;
    return false;
}

let schematicMetersPerPixelCache = undefined;

function lookupStationLngLat(cn) {
    if (!cn || !STATION_GEO_MAP) return null;
    return STATION_GEO_MAP[cn] || STATION_GEO_MAP[cn + "站"] || STATION_GEO_MAP[String(cn).replace(/站$/, "")] || null;
}

/**
 * 示意图像素 → 米的比例。优先用城市配置 schematicMetersPerPixel；
 * 否则用已加载的高德点对「球面距离 / 示意图站距」取中位数标定。
 */
function getSchematicMetersPerPixel() {
    if (schematicMetersPerPixelCache !== undefined) return schematicMetersPerPixelCache;
    const city = typeof getActiveCity === "function" ? getActiveCity() : null;
    const configured = Number(city && city.schematicMetersPerPixel);
    if (Number.isFinite(configured) && configured > 0) {
        schematicMetersPerPixelCache = configured;
        return configured;
    }
    const ratios = [];
    if (typeof linesData !== "undefined" && linesData && processedStations) {
        const waysOf = (line) => lineWays(line).map(w => w.ids);
        linesData.forEach((line) => {
            waysOf(line).forEach((ids) => {
                if (!ids) return;
                for (let i = 0; i < ids.length - 1; i++) {
                    const a = processedStations[ids[i]];
                    const b = processedStations[ids[i + 1]];
                    if (!a || !b) continue;
                    const px = Math.hypot(a.x - b.x, a.y - b.y);
                    if (px < 1) continue;
                    const geoA = lookupStationLngLat(a.cn);
                    const geoB = lookupStationLngLat(b.cn);
                    if (!geoA || !geoB) continue;
                    const meters = getDistance(geoA[1], geoA[0], geoB[1], geoB[0]);
                    if (meters > 80) ratios.push(meters / px);
                }
            });
        });
    }
    if (!ratios.length) {
        schematicMetersPerPixelCache = null;
        return null;
    }
    ratios.sort((a, b) => a - b);
    schematicMetersPerPixelCache = ratios[Math.floor(ratios.length / 2)];
    return schematicMetersPerPixelCache;
}

/** 无官方 distances 时，用两站示意图 (x,y) 折算估算米数（取整到 10 米）。 */
function estimateSchematicMeters(fromId, toId) {
    const a = processedStations[fromId];
    const b = processedStations[toId];
    if (!a || !b) return null;
    const px = Math.hypot(a.x - b.x, a.y - b.y);
    if (px < 1) return null;
    const mpp = getSchematicMetersPerPixel();
    if (!mpp) return null;
    return Math.max(10, Math.round((px * mpp) / 10) * 10);
}

/** 根据大圆航线 Haversine 公式计算两个经纬度坐标之间的球面距离 (单位: 米) */
function getDistance(lat1, lng1, lat2, lng2) {
    const radLat1 = lat1 * Math.PI / 180.0;
    const radLat2 = lat2 * Math.PI / 180.0;
    const a = radLat1 - radLat2;
    const b = (lng1 * Math.PI / 180.0) - (lng2 * Math.PI / 180.0);
    let s = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin(a / 2), 2) +
        Math.cos(radLat1) * Math.cos(radLat2) * Math.pow(Math.sin(b / 2), 2)));
    s = s * 6378137;
    return Math.round(s);
}
function initTheme() {
    // Map 3 同源宿主模式下主题完全由父窗口桥接控制，禁止旧 localStorage 键覆盖
    if (document.documentElement.classList.contains('cgo-host-map3')) return;
    let tooltip = document.getElementById('theme-tooltip');
    if (!tooltip) {
        tooltip = document.createElement('div');
        tooltip.id = 'theme-tooltip';
        document.body.appendChild(tooltip);
    }
    let tooltipTimer = null;
    const showTooltip = (text) => {
        tooltip.innerText = text;
        announce(text);
        tooltip.classList.add('show');
        if (tooltipTimer) clearTimeout(tooltipTimer);
        tooltipTimer = setTimeout(() => {
            tooltip.classList.remove('show');
        }, 2000);
    };
    const systemDarkQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const getThemeKey = () => (typeof CGO !== 'undefined' && CGO.getThemeColorStorageKey) ? 'app-theme' : (localStorage.getItem('app-theme') !== null ? 'app-theme' : 'scmap_app-theme');
    const getPreferredTheme = () => {
        const savedTheme = localStorage.getItem('app-theme') || localStorage.getItem('scmap_app-theme');
        if (savedTheme) return savedTheme;
        return systemDarkQuery.matches ? 'dark' : 'light';
    };
    applyTheme(getPreferredTheme());
    systemDarkQuery.addEventListener('change', (e) => {
        if (!localStorage.getItem('app-theme') && !localStorage.getItem('scmap_app-theme')) {
            applyTheme(e.matches ? 'dark' : 'light');
        }
    });

    const btn = document.getElementById('theme-btn');
    if (!btn) return;

    let pressTimer = null;
    let isLongPress = false;
    const performReset = () => {
        isLongPress = true;
        localStorage.removeItem('app-theme');
        localStorage.removeItem('scmap_app-theme');
        const sysTheme = systemDarkQuery.matches ? 'dark' : 'light';
        applyTheme(sysTheme);
        showTooltip("已恢复系统明暗模式");
    };
    btn.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        isLongPress = false;
        if (pressTimer) clearTimeout(pressTimer);
        pressTimer = setTimeout(performReset, 800);
    });
    const cancelPress = () => {
        if (pressTimer) {
            clearTimeout(pressTimer);
            pressTimer = null;
        }
    };
    btn.addEventListener('pointerup', cancelPress);
    btn.addEventListener('pointerleave', cancelPress);
    btn.addEventListener('pointercancel', cancelPress);
    btn.addEventListener('click', (e) => {
        if (isLongPress) {
            isLongPress = false;
            e.stopPropagation();
            e.preventDefault();
            return;
        }
        const current = document.documentElement.getAttribute('data-theme');
        const next = (current === 'dark') ? 'light' : 'dark';
        localStorage.setItem(getThemeKey(), next);
        applyTheme(next);
        showTooltip("长按按钮恢复跟随系统");
    });
    btn.oncontextmenu = function (e) {
        e.preventDefault();
        e.stopPropagation();
        return false;
    };
}
function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const icon = document.querySelector('#theme-btn svg');
    if (icon) {
        if (theme === 'dark') {
            icon.innerHTML = '<path d="M12 7c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zM2 13h2c.55 0 1-.45 1-1s-.45-1-1-1H2c-.55 0-1 .45-1 1s.45 1 1 1zm18 0h2c.55 0 1-.45 1-1s-.45-1-1-1h-2c-.55 0-1 .45-1 1s.45 1 1 1zM11 2v2c0 .55.45 1 1 1s1-.45 1-1V2c0-.55-.45-1-1-1s-1 .45-1 1zm0 18v2c0 .55.45 1 1 1s1-.45 1-1v-2c0-.55-.45-1-1-1s-1 .45-1 1zM5.99 4.58c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0s.39-1.03 0-1.41L5.99 4.58zm12.37 12.37c-.39-.39-1.03-.39-1.41 0-.39.39-.39 1.03 0 1.41l1.06 1.06c.39.39 1.03.39 1.41 0 .39-.39.39-1.03 0-1.41l-1.06-1.06zm1.06-10.96c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06zM7.05 18.36c.39-.39.39-1.03 0-1.41-.39-.39-1.03-.39-1.41 0l-1.06 1.06c-.39.39-.39 1.03 0 1.41s1.03.39 1.41 0l1.06-1.06z"/>';
        } else {
            icon.innerHTML = '<path d="M12 3c-4.97 0-9 4.03-9 9s4.03 9 9 9 9-4.03 9-9c0-.46-.04-.92-.1-1.36-.98 1.37-2.58 2.26-4.4 2.26-2.98 0-5.4-2.42-5.4-5.4 0-1.81.89-3.42 2.26-4.4-.44-.06-.9-.1-1.36-.1z"/>';
        }
    }
}
/**
 * 初始化全局右键/长按快捷操作菜单 (Context Menu)
 * 作用：
 * 1. 空白处右键：快速重置缩放、回到地图中心、刷新地图；
 * 2. 车站处右键/长按：弹出该站的中英文名、经停路线信息、高德地图导航外链、12306 购票查询与市郊时刻表直达。
 */
function initContextMenu() {
    window.addEventListener('contextmenu', (e) => {
        if (e.target.closest('#theme-btn, .theme-btn')) return;
        if (e.target.closest('.cgowm-window, .cgowm-sidebar, .cgowm-modal-overlay, .cgowm-overlay')
            && !e.target.closest('[data-ctx-longpress]')) {
            return;
        }
        e.preventDefault();
        e.stopPropagation();
        showMenu(e.clientX, e.clientY, e.target);
        return false;
    }, { capture: true });
    let menu = null;
    let longPressTimer = null;
    let isDrag = false;
    let touchStartX = 0;
    let touchStartY = 0;
    const LONG_PRESS_DURATION = 600;
    const getMenuElement = () => {
        let el = document.getElementById('custom-context-menu');
        if (!el) {
            el = document.createElement('div');
            el.id = 'custom-context-menu';
            el.className = 'map-context-menu';
            document.body.appendChild(el);
        }
        return el;
    };
    const closeMenu = () => {
        menu = getMenuElement();
        if (menu && menu.style.display === 'flex') {
            menu.style.display = 'none';
        }
    };
    window.addEventListener('pointerdown', (e) => {
        menu = getMenuElement();
        if (menu && menu.style.display === 'flex' && !menu.contains(e.target)) {
            closeMenu();
        }
    });
    document.addEventListener('click', (e) => {
        if (e.target.closest('#custom-context-menu a, #custom-context-menu button')) {
            closeMenu();
        }
    });
    window.addEventListener('wheel', closeMenu);
    document.addEventListener('touchstart', (e) => {
        menu = getMenuElement();
        if (menu && menu.style.display === 'flex' && !menu.contains(e.target)) {
            closeMenu();
        }
    }, { passive: true });
    const showMenu = (x, y, target) => {
        if (target.closest('#theme-btn, .theme-btn')) return;
        menu = getMenuElement();
        const stationEl = target.closest('.station, .label-group, [data-sid]');
        let htmlContent = '';
        if (stationEl) {
            const sid = stationEl.dataset.sid;
            const station = processedStations[sid];
            if (!station) return;
            htmlContent = generateMergedMenuHtml(station);
        } else {
            const defScale = clampScale(getActiveCity().defaultScale || 1.1);
            htmlContent = `
                <div class="ctx-header">地图操作</div>
                <button type="button" class="ctx-menu-btn" onclick="triggerUpdateZoom(${defScale})">
                    <cgo-icon name="fullscn-exit" size="16"></cgo-icon> 恢复默认缩放
                </button>
                <button type="button" class="ctx-menu-btn" onclick="centerMap()">
                    <cgo-icon name="addone" size="16"></cgo-icon> 回到地图中点
                </button>
                <div class="ctx-divider"></div>
                <button type="button" class="ctx-menu-btn" onclick="location.reload()">
                    <cgo-icon name="refresh" size="16"></cgo-icon> 重新加载地图
                </button>
            `;
        }
        if (htmlContent) {
            menu.innerHTML = htmlContent;
            menu.style.display = 'flex';
            const menuW = 180;
            const menuH = 260;
            const winW = window.innerWidth;
            const winH = window.innerHeight;
            let finalX = x;
            let finalY = y;
            if (finalX + menuW > winW) finalX = winW - menuW - 10;
            if (finalY + menuH > winH) finalY = winH - menuH - 10;
            if (finalX < 10) finalX = 10;
            if (finalY < 10) finalY = 10;
            menu.style.left = finalX + 'px';
            menu.style.top = finalY + 'px';

            requestAnimationFrame(() => {
                const rect = menu.getBoundingClientRect();
                let adjustX = finalX;
                let adjustY = finalY;
                if (adjustX + rect.width > winW - 10) {
                    adjustX = Math.max(10, winW - rect.width - 10);
                }
                if (adjustY + rect.height > winH - 10) {
                    adjustY = Math.max(10, winH - rect.height - 10);
                }
                if (adjustX < 10) adjustX = 10;
                if (adjustY < 10) adjustY = 10;
                if (adjustX !== finalX || adjustY !== finalY) {
                    menu.style.left = adjustX + 'px';
                    menu.style.top = adjustY + 'px';
                }
            });
        }
    };
    const generateMergedMenuHtml = (currentStation) => {
        const city = getActiveCity();
        const name = currentStation.cn;
        const EXCLUDED_MERGE = ['雁栖湖', '怀柔北', '苹果园', '望京西', '广渠门外'];
        let allStations = [currentStation];
        if (!EXCLUDED_MERGE.includes(name)) {
            for (let sid in processedStations) {
                const s = processedStations[sid];
                if (s.cn === name && s.id !== currentStation.id) {
                    allStations.push(s);
                }
            }
        }
        if (allStations.length === 1) {
            return renderSingleStationMenu(allStations[0]);
        }
        const RAIL_LINES = city.SUBURBAN_LINES || ['S1', 'S2', 'S5', 'S6', 'Rwy', 'Rwy2', '中国铁路', '城市副中心线', '通密线', '怀柔-密云线'];
        const subwayGroup = [];
        const railGroup = [];
        allStations.forEach(s => {
            let isRail = false;
            if (s.relatedLines) {
                isRail = s.relatedLines.some(lid => {
                    if (RAIL_LINES.includes(lid)) return true;
                    const lineInfo = linesData.find(l => l.id === lid);
                    return lineInfo && (RAIL_LINES.includes(lineInfo.name) || lineInfo.name.includes('铁路'));
                });
            }
            if (isRail) railGroup.push(s);
            else subwayGroup.push(s);
        });
        let html = `<div class="ctx-header">${name}</div>`;
        if (subwayGroup.length > 0) {
            html += `<div class="ctx-divider">地铁</div>`;
            html += getStationButtons(subwayGroup[0], 'subway');
        }
        if (railGroup.length > 0) {
            html += `<div class="ctx-divider">市郊铁路与中国铁路</div>`;
            html += getStationButtons(railGroup[0], 'rail', railGroup);
        }
        const navStation = subwayGroup.length > 0 ? subwayGroup[0] : railGroup[0];
        if (navStation && navStation.type !== 'no') {
            const isRail = railGroup.length > 0 && subwayGroup.length === 0;
            // 第三参传 station 供城市侧判断站型（如区分有轨电车站 / 火车站），
            // 「有轨」属城市私有知识，core 只负责把事实数据交出去
            const mapUrl = city.getNavigationUrl ? city.getNavigationUrl(name, isRail, { station: navStation }) : `https://uri.amap.com/search?keyword=${encodeURIComponent(name)}`;
            html += `<div class="ctx-divider">导航</div>`;
            html += `<a href="${mapUrl}" target="_blank" rel="noopener noreferrer" class="ctx-menu-btn"><cgo-icon name="map" size="16"></cgo-icon> 高德导航</a>`;
        }
        return html;
    };
    const renderSingleStationMenu = (station) => {
        const city = getActiveCity();
        let html = `<div class="ctx-header">${station.cn}</div>`;
        if (station.type === 'no') {
            return html + `<div class="ctx-menu-btn" style="color:#999;cursor:default;">暂未开通</div>`;
        }
        const RAIL_LINES = city.SUBURBAN_LINES || ['S1', 'S2', 'S5', 'S6', 'Rwy', 'Rwy2'];
        let type = 'subway';
        if (station.relatedLines && station.relatedLines.some(id => RAIL_LINES.includes(id))) {
            type = 'rail';
        }
        html += getStationButtons(station, type);
        const mapUrl = city.getNavigationUrl ? city.getNavigationUrl(station.cn, type === 'rail', { station }) : `https://uri.amap.com/search?keyword=${encodeURIComponent(station.cn)}`;
        html += `<a href="${mapUrl}" target="_blank" rel="noopener noreferrer" class="ctx-menu-btn"><cgo-icon name="map" size="16"></cgo-icon> 高德导航</a>`;
        return html;
    };
    const getStationButtons = (station, type, groupArray = []) => {
        if (station.type === 'no') return `<div class="ctx-menu-btn" style="color:#999;cursor:default;">暂未开通</div>`;
        const city = getActiveCity();
        let btns = '';
        const url12306 = city.getRailway12306Url ? city.getRailway12306Url(station.cn) : `https://kyfw.12306.cn/otn/leftTicket/init?linktypeid=dc&fs=${encodeURIComponent(station.cn.replace(/站$/, ''))}`;
        let hasSuburban = false;
        if (type === 'rail') {
            const checkList = groupArray.length > 0 ? groupArray : [station];
            checkList.forEach(s => {
                if (s.relatedLines) {
                    if (s.relatedLines.some(isSuburbanService)) hasSuburban = true;
                }
            });
        }
        if (type === 'rail' && (hasSuburban || !station.relatedLines?.includes('Rwy2'))) {
            if (hasSuburban) {
                const suburbanLinks = (typeof city.getSuburbanLinks === 'function') ? city.getSuburbanLinks() : null;
                if (suburbanLinks) {
                    if (suburbanLinks.timetableUrl) btns += `<a href="${suburbanLinks.timetableUrl}" target="_blank" rel="noopener noreferrer" class="ctx-menu-btn"><cgo-icon name="calendar" size="16"></cgo-icon> 市郊时刻表</a>`;
                    if (suburbanLinks.ticketUrl) btns += `<a href="${suburbanLinks.ticketUrl}" target="_blank" rel="noopener noreferrer" class="ctx-menu-btn"><cgo-icon name="ticket" size="16"></cgo-icon> 市郊票务</a>`;
                }
            }
            btns += `<a href="${url12306}" target="_blank" rel="noopener noreferrer" class="ctx-menu-btn ctx-btn-primary"><cgo-icon name="search" size="16"></cgo-icon> 12306查询</a>`;
        } else {
            let staScheduleUrl = null;
            if (station.relatedLines && typeof GLOBAL_SCHEDULE_DATA !== 'undefined' && GLOBAL_SCHEDULE_DATA) {
                for (const lid of station.relatedLines) {
                    if (GLOBAL_SCHEDULE_DATA[lid] && GLOBAL_SCHEDULE_DATA[lid][station.id]) {
                        staScheduleUrl = resolveScheduleHref(GLOBAL_SCHEDULE_DATA[lid][station.id]);
                        if (staScheduleUrl) break;
                    }
                }
            }
            if (staScheduleUrl) {
                btns += `<a href="${staScheduleUrl}" target="_blank" rel="noopener noreferrer" class="ctx-menu-btn ctx-btn-primary"><cgo-icon name="time" size="16"></cgo-icon> 官网查询</a>`;
            }
            if (station.relatedLines && station.relatedLines.includes('Rwy2')) {
                btns += `<a href="${url12306}" target="_blank" rel="noopener noreferrer" class="ctx-menu-btn"><cgo-icon name="search" size="16"></cgo-icon> 12306查询</a>`;
            }
        }
        return btns;
    };
    document.addEventListener('touchstart', (e) => {
        if (e.touches.length > 1) return;
        const touch = e.touches[0];
        touchStartX = touch.clientX;
        touchStartY = touch.clientY;
        isDrag = false;
        longPressTimer = setTimeout(() => {
            if (!isDrag) {
                // 图例里由 div 改成 button 的条目带 data-ctx-longpress，长按菜单行为与改造前保持一致
                if (e.target.closest('#theme-btn, .theme-btn, button:not([data-ctx-longpress]), input, select')) return;
                if (navigator.vibrate) {
                    try { navigator.vibrate(50); } catch (_) {}
                }
                showMenu(touchStartX, touchStartY, e.target);
            }
        }, LONG_PRESS_DURATION);
    }, { passive: false });
    document.addEventListener('touchmove', (e) => {
        const touch = e.touches[0];
        if (Math.abs(touch.clientX - touchStartX) > 10 || Math.abs(touch.clientY - touchStartY) > 10) {
            isDrag = true;
            if (longPressTimer) clearTimeout(longPressTimer);
        }
    }, { passive: true });
    document.addEventListener('touchend', () => {
        if (longPressTimer) {
            clearTimeout(longPressTimer);
        }
    }, { passive: true });
}

// 缓存内嵌的 SVG 文本内容与标准化颜色
const INLINE_SVG_CACHE = new Map();
const NORMALIZED_COLOR_CACHE = new Map();

function getNormalizedColor(colorStr) {
    if (!colorStr || colorStr === 'none' || colorStr === 'transparent') return '';
    if (NORMALIZED_COLOR_CACHE.has(colorStr)) return NORMALIZED_COLOR_CACHE.get(colorStr);
    const div = document.createElement('div');
    div.style.color = colorStr;
    document.body.appendChild(div);
    const rgb = window.getComputedStyle(div).color;
    document.body.removeChild(div);
    NORMALIZED_COLOR_CACHE.set(colorStr, rgb);
    return rgb;
}

/**
 * 根据城市注册表与当前城市线路数据文件，解析指定 SVG、线路ID 或线路名称对应的元数据与外观颜色
 * @param {string} identifier - svg文件名/路径、线路ID或线路名称
 * @returns {object|null} - 包含 svg, svgclr, svgtext, color, name, id 等属性的对象
 */
function getLineSvgMeta(identifier) {
    if (!identifier) return null;
    const cleanName = typeof identifier === 'string' ? identifier.split('/').pop().split('?')[0] : '';
    const city = getActiveCity();
    const currentLinesData = (typeof linesData !== 'undefined' && Array.isArray(linesData)) ? linesData : (city.linesData || []);
    const currentLineMeta = (typeof window !== 'undefined' && window.LINE_META) ? window.LINE_META : (city.LINE_META || {});

    // 1. 根据 svg 文件名或路径查找
    let lineInfo = currentLinesData.find(l => l.svg === identifier || l.svg === cleanName || (typeof l.svg === 'string' && l.svg.split('/').pop() === cleanName));

    // 2. 根据 line.id 查找
    if (!lineInfo) {
        lineInfo = currentLinesData.find(l => l.id === identifier);
    }

    // 3. 根据 line.name 查找
    if (!lineInfo) {
        lineInfo = currentLinesData.find(l => l.name === identifier);
    }

    // 4. 从 LINE_META 字典中按键或属性查找
    if (!lineInfo && currentLineMeta) {
        if (currentLineMeta[identifier]) {
            const m = currentLineMeta[identifier];
            return {
                name: identifier,
                id: m.id || '',
                svg: m.svg || '',
                svgclr: m.svgclr || m.color || '#00263b',
                svgtext: m.svgtext || '#ffffff',
                color: m.color || m.svgclr,
                company: m.company || ''
            };
        }
        for (const key in currentLineMeta) {
            const m = currentLineMeta[key];
            if (m && (m.svg === cleanName || m.svg === identifier)) {
                return {
                    name: key,
                    id: m.id || '',
                    svg: m.svg || '',
                    svgclr: m.svgclr || m.color || '#00263b',
                    svgtext: m.svgtext || '#ffffff',
                    color: m.color || m.svgclr,
                    company: m.company || ''
                };
            }
        }
    }

    if (lineInfo) {
        return {
            name: lineInfo.name,
            id: lineInfo.id,
            svg: lineInfo.svg || '',
            svgclr: lineInfo.svgclr || lineInfo.color || '#00263b',
            svgtext: lineInfo.svgtext || '#ffffff',
            color: lineInfo.color,
            company: lineInfo.company || ''
        };
    }
    return null;
}
window.getLineSvgMeta = getLineSvgMeta;

function getLineColorBySvgName(svgFileName) {
    const meta = getLineSvgMeta(svgFileName);
    return meta ? (meta.color || meta.svgclr) : null;
}

const LIGHT_BG_HEXES = ['#fac671', '#abcd03', '#f9e700', '#d5a799', '#d5abce', '#ee87b4', '#a29bbb', '#eebec2'];
const LIGHT_BG_RGBS = LIGHT_BG_HEXES.map(hex => getNormalizedColor(hex));
const TARGET_GREY_RGB = getNormalizedColor('#78848b');

/**
 * 动态加载并内嵌 SVG 图标，自动注入 CSS 颜色变量并执行背景对比度修正
 * @param {HTMLElement} container - 待处理的父容器 DOM 元素
 */
async function injectInlineSvgs(container) {
    const placeholders = Array.from(container.querySelectorAll('.svg-icon-placeholder'));
    const missingUrls = new Set();
    for (const el of placeholders) {
        const src = el.dataset.src;
        if (src && !INLINE_SVG_CACHE.has(src)) missingUrls.add(src);
    }
    if (missingUrls.size > 0) {
        await Promise.all(Array.from(missingUrls).map(async (src) => {
            try {
                const fetchSrc = /^(data:|blob:)/.test(src)
                    ? src
                    : src + (src.indexOf('?') === -1 ? '?' : '&') + 'rev=' + encodeURIComponent(APP_VERSION);
                const resp = await fetch(fetchSrc);
                if (resp.ok) {
                    INLINE_SVG_CACHE.set(src, await resp.text());
                }
            } catch (e) { console.warn('Icon load failed:', src); }
        }));
    }
    for (const el of placeholders) {
        const src = el.dataset.src;
        if (!src) continue;

        // 根据城市线路数据记录读取 svgclr 和 svgtext 并赋予外观
        const lineMeta = getLineSvgMeta(src);
        if (lineMeta) {
            const clr = el.dataset.svgclr || lineMeta.svgclr;
            const txt = el.dataset.svgtext || lineMeta.svgtext;
            if (clr) el.style.setProperty('--svgclr', clr);
            if (txt) el.style.setProperty('--svgtext', txt);
            if (lineMeta.color) el.style.setProperty('--data3', lineMeta.color);
        }

        const svgContent = INLINE_SVG_CACHE.get(src);
        if (svgContent) {
            el.innerHTML = svgContent;
            el.classList.remove('svg-icon-placeholder');
            el.classList.add('svg-icon-inlined');
            const svg = el.querySelector('svg');
            if (!svg) continue;

            if (lineMeta) {
                const clr = el.dataset.svgclr || lineMeta.svgclr;
                const txt = el.dataset.svgtext || lineMeta.svgtext;
                if (clr) svg.style.setProperty('--svgclr', clr);
                if (txt) svg.style.setProperty('--svgtext', txt);
            }

            const isLegend = el.closest('.legend-item') || el.closest('.legend-section-title');
            if (isLegend) {
                continue;
            }
            const header = el.closest('.panel-header');
            if (header) {
                const headerBgRaw = header.style.backgroundColor || window.getComputedStyle(header).backgroundColor;

                if (headerBgRaw && headerBgRaw !== 'rgba(0, 0, 0, 0)' && headerBgRaw !== 'transparent') {
                    const bgRgb = getNormalizedColor(headerBgRaw);

                    if (bgRgb) {
                        const isLightBg = LIGHT_BG_RGBS.includes(bgRgb);
                        const replacementColor = isLightBg ? '#00263b' : 'rgba(255, 255, 255, 0.9)';
                        const lineColor = lineMeta ? lineMeta.color : null;

                        const shapes = svg.querySelectorAll('path, rect, circle, polygon, ellipse, g');
                        shapes.forEach(shape => {
                            const fillRaw = shape.style.fill || shape.getAttribute('fill');

                            if (!fillRaw || fillRaw === 'none') return;
                            if (fillRaw.indexOf('var(') !== -1) {
                                if (fillRaw.indexOf('--data3') !== -1 && lineColor) {
                                    const lineRgb = getNormalizedColor(lineColor);
                                    if (lineRgb === bgRgb) {
                                        shape.style.fill = replacementColor;
                                    }
                                    return;
                                }
                                if (isLightBg && fillRaw.indexOf('--data2') !== -1) {
                                    shape.style.fill = '#00263b';
                                    return;
                                }
                                return;
                            }
                            const shapeRgb = getNormalizedColor(fillRaw);
                            if (shapeRgb === TARGET_GREY_RGB || shapeRgb === bgRgb) {
                                shape.style.fill = replacementColor;
                            }
                        });
                    }
                }
            }
        }
    }
}
/**
 * 弹出同名/重叠车站选择器气泡 (Station Disambiguation Popover)
 * 当多个站台点位或不同线路的同名车站物理坐标重叠时，弹出徽标列表供用户选择
 * @param {HTMLElement} targetElement - 被点击的站点或标签 DOM 元素
 * @param {Array<Object>} candidates - 候选车站对象数组
 */
function showStationSelector(targetElement, candidates) {
    const oldSelector = document.getElementById('station-selector');
    if (oldSelector) oldSelector.remove();
    const selector = document.createElement('div');
    selector.id = 'station-selector';
    selector.setAttribute('role', 'group');
    selector.setAttribute('aria-label', '选择同名车站');
    const labelLeft = parseFloat(targetElement.style.left);
    const labelTop = parseFloat(targetElement.style.top);
    selector.style.left = labelLeft + 'px';
    selector.style.top = (labelTop + 8) + 'px';
    let html = '';
    candidates.sort((a, b) => {
        const getSortKey = (s) => {
            if (s.relatedLines && s.relatedLines.length > 0) return window.getLineSortIndex(s.relatedLines[0]);
            return 9999;
        };
        return getSortKey(a) - getSortKey(b);
    });
    candidates.forEach(s => {
        let iconHtml = '';
        let lineNames = [];
        if (s.relatedLines && s.relatedLines.length > 0) {
            let validLines = s.relatedLines
                .map(lid => linesData.find(l => l.id === lid))
                .filter(l => l && (l.svg || (LINE_META[l.name] && LINE_META[l.name].svg)));
            validLines.sort((a, b) => {
                return window.getLineSortIndex(a.id) - window.getLineSortIndex(b.id);
            });
            const hasChinaRail = validLines.some(l => l.name === '中国铁路');
            const hasOthers = validLines.some(l => l.name !== '中国铁路');
            if (hasChinaRail && hasOthers) {
                validLines = validLines.filter(l => l.name !== '中国铁路');
            }
            lineNames = validLines.map(l => l.name);
            validLines.forEach(line => {
                const svgFile = line.svg || (LINE_META[line.name] && LINE_META[line.name].svg);
                const meta = getLineSvgMeta(svgFile || line.id || line.name);
                const styleStr = meta ? `--svgclr:${meta.svgclr}; --svgtext:${meta.svgtext};` : '';
                iconHtml += `<span class="svg-icon-placeholder" data-src="${getSvgPath(svgFile)}" style="${styleStr}"></span>`;
            });
        }
        if (!iconHtml) {
            iconHtml = `<span class="selector-text-badge">${escapeHtml(s.id)}</span>`;
        }
        const itemName = plainName(s.cn);
        const itemLabel = lineNames.length ? `${itemName}（${lineNames.join('、')}）` : `${itemName}（${s.id}）`;
        html += `<button type="button" class="selector-item" data-sid="${escapeHtml(s.id)}" title="${escapeHtml(itemName)} (${escapeHtml(s.id)})" aria-label="${escapeHtml(itemLabel)}" data-ctx-longpress>${iconHtml}</button>`;
    });
    selector.innerHTML = html;
    selector.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
    });
    selector.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = e.target.closest('.selector-item');
        if (item) {
            const sid = item.dataset.sid;
            selectStation(sid);
            selector.remove();
        }
    });
    let layer = document.getElementById('selector-layer');
    if (!layer) {
        layer = document.createElement('div');
        layer.id = 'selector-layer';
        document.getElementById('map-content').appendChild(layer);
    }
    layer.appendChild(selector);
    injectInlineSvgs(selector);
}

/**
 * 初始化桌面端详情面板拖拽移动与左侧吸附停靠功能 (Panel Drag & Docking)
 */
function initPanelDrag() {
    const panel = document.getElementById('info-panel');
    if (!panel) return;
    // 信息板每次渲染都会重新调用本函数：先清掉上一轮挂在 document 上的监听，避免越积越多
    if (panel._panelDragCleanup) {
        panel._panelDragCleanup();
        panel._panelDragCleanup = null;
    }
    if (isCgoWmDesktop()) return;
    const header = panel.querySelector('.panel-header');
    const ghost = document.getElementById('drag-ghost');
    if (!header) return;
    let isDragging = false;
    let startX, startY, initialLeft, initialTop;
    const canDrag = () => window.innerWidth > 640 && !document.body.classList.contains('legend-pinned');
    const onMouseDown = (e) => {
        if (!canDrag()) return;
        if (e.target.closest('button') || e.target.closest('a')) return;
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        const rect = panel.getBoundingClientRect();
        initialLeft = rect.left;
        initialTop = rect.top;
        panel.classList.remove('panel-adjust-anim');
        document.body.style.cursor = 'move';
        e.preventDefault();
    };
    const onMouseMove = (e) => {
        if (!isDragging) return;
        const deltaX = e.clientX - startX;
        const deltaY = e.clientY - startY;
        let newLeft = initialLeft + deltaX;
        let newTop = initialTop + deltaY;
        const viewportW = window.innerWidth;
        const viewportH = window.innerHeight;
        const panelW = panel.offsetWidth;
        const panelH = panel.offsetHeight;
        if (newLeft < 0) newLeft = 0;
        if (newLeft + panelW > viewportW) newLeft = viewportW - panelW;
        if (newTop < 0) newTop = 0;
        if (newTop + panelH > viewportH) newTop = viewportH - panelH;
        panel.style.left = newLeft + 'px';
        panel.style.top = newTop + 'px';
        if (!ghost) return;
        if (e.clientX < 100) {
            ghost.classList.add('active');
        } else {
            ghost.classList.remove('active');
        }
    };
    const stopDrag = (e) => {
        if (isDragging) {
            isDragging = false;
            document.body.style.cursor = '';
            if (ghost && ghost.classList.contains('active')) {
                ghost.classList.remove('active');
                if (typeof lastSelectedStationId !== 'undefined' && processedStations[lastSelectedStationId]) {
                    dockStationPanel(processedStations[lastSelectedStationId], true);
                } else {
                    dockStationPanel(null, true);
                }
            }
        }
    };
    header.addEventListener('mousedown', onMouseDown);
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('mouseup', stopDrag);
    // 注册清理函数（做法同 initMobileSheetDrag）
    panel._panelDragCleanup = () => {
        header.removeEventListener('mousedown', onMouseDown);
        document.removeEventListener('mousemove', onMouseMove);
        document.removeEventListener('mouseup', stopDrag);
        if (isDragging) {
            isDragging = false;
            document.body.style.cursor = '';
        }
    };
}

/**
 * 将车站详情面板吸附至常驻左侧边栏 (Dock Station to Sidebar)
 * @param {Object} station - 车站对象
 * @param {boolean} [forcePin=false] - 是否强制固定侧边栏
 */
function dockStationPanel(station, forcePin = false) {
    if (!station && typeof lastSelectedStationId !== 'undefined') {
        station = processedStations[lastSelectedStationId];
    }
    const isDesktop = window.innerWidth > 640;
    const isPinnedNow = document.body.classList.contains('legend-pinned');
    if (isDesktop && forcePin && !isPinnedNow) {
        document.body.classList.add('legend-pinned');
        document.body.classList.remove('pinned-hidden');
        try {
            localStorage.setItem('cgo_openmap_legend_pinned', 'true');
            localStorage.setItem('nal_legend_pinned', 'true');
        } catch (e) {}
        const pinBtn = document.getElementById('legend-pin-btn');
        if (pinBtn) {
            pinBtn.classList.add('active');
            pinBtn.innerHTML = `<cgo-icon name="unpin-angle" size="18"></cgo-icon>`;
            pinBtn.title = "取消固定";
            pinBtn.setAttribute('aria-pressed', 'true');
        }
        const overlay = document.getElementById('legend-overlay');
        if (overlay) overlay.style.display = 'block';
        renderLegend();
    }
    const panel = document.getElementById('info-panel');
    const dynamicContainer = document.getElementById('sidebar-dynamic-content');
    if (!panel || !dynamicContainer || !station) return;
    const savedLimit = localStorage.getItem('cgo_openmap_history_limit') || localStorage.getItem('nal_sidebar_history_limit');
    const MAX_HISTORY_LIMIT = savedLimit ? parseInt(savedLimit, 10) : 5;
    let delayTime = 0;
    if (!window.STATION_HISTORY.includes(station.id) && window.STATION_HISTORY.length >= MAX_HISTORY_LIMIT) {
        const oldestSid = window.STATION_HISTORY[0];
        const oldSection = document.getElementById(`station-section-${oldestSid}`);
        if (oldSection) {
            oldSection.classList.add('history-item-out');
            delayTime = 300;
        }
    }
    setTimeout(() => {
        window.STATION_HISTORY = window.STATION_HISTORY.filter(id => id !== station.id);
        window.STATION_HISTORY.push(station.id);
        while (window.STATION_HISTORY.length > MAX_HISTORY_LIMIT) {
            window.STATION_HISTORY.shift();
        }
        rebuildSidebarHistory();
        const newSectionId = `station-section-${station.id}`;
        const newSectionDom = document.getElementById(newSectionId);
        if (newSectionDom) {
            newSectionDom.classList.add('history-item-anim');
        }
        const currentPinnedMode = document.body.classList.contains('legend-pinned');
        if (isDesktop && (currentPinnedMode || forcePin)) {
            if (panel.parentElement !== document.body) {
                document.body.appendChild(panel);
            }
            if (newSectionDom) {
                newSectionDom.classList.remove('collapsed');
                const bodyEl = newSectionDom.querySelector('.section-body');
                if (bodyEl) {
                    bodyEl.innerHTML = '';
                    bodyEl.appendChild(panel);
                    panel.classList.add('docked'); // 添加 docked 类
                    panel.style.display = 'flex'; // 确保是 flex
                }
            }
            const allSections = dynamicContainer.querySelectorAll('.station-history-section');
            allSections.forEach(sec => {
                if (sec.id !== newSectionId) sec.classList.add('collapsed');
            });
            const legendTreeSection = document.getElementById('section-legend-tree');
            if (legendTreeSection) legendTreeSection.classList.add('collapsed');
            const cnNameEl = panel.querySelector('.panel-cn-name');
            if (cnNameEl) updateStationSectionTitle(cnNameEl.innerText);
            if (typeof enforceBoundaries === 'function') setTimeout(enforceBoundaries, 300);
        } else {
            if (newSectionDom) {
                newSectionDom.classList.add('collapsed');
            }
        }
        // 面板已挪进历史分区并显示，此时才能把焦点交给标题
        if (pendingPanelFocus) focusPanelTitle();
    }, delayTime);
}

function updateStationSectionTitle(name) {
    const section = document.getElementById('section-station');
    if (section) {
        const titleEl = section.querySelector('.section-header span');
        if (titleEl) titleEl.innerText = name;
    }
}

/**
 * 将车站详情面板脱离侧边栏恢复为独立浮动窗口
 */
function undockStationPanel(activeStation = null) {
    const panel = document.getElementById('info-panel');
    const section = document.getElementById('section-station');
    if (panel) {
        document.body.appendChild(panel);
        panel.classList.remove('docked'); // 移除 docked 类
        if (activeStation) {
            const rect = mapContainer.getBoundingClientRect();
            const viewportW = window.innerWidth;
            const viewportH = window.innerHeight;
            showPanelAt(viewportW / 2 - 180, viewportH / 2 - 150);
        } else {
            panel.style.display = 'none';
        }
    }
    if (section) {
        section.style.display = 'none';
    }
}

/**
 * 漫游输入交互系统 (Input Controls Engine)
 * 包含：
 * 1. 触控板平移 / 滚轮缩放 / 智能兼容模式 (`smart`, `zoom`, `pan`)；
 * 2. 鼠标左键拖拽平移；
 * 3. 移动端双指捏合缩放 (Pinch-to-zoom) 与单指平移；
 * 4. 键盘方向键 (WASD / 箭头) 平移与快捷键 (+ / - / [ / ]) 逐级缩放。
 */
function initInputControls() {
    const slider = document.getElementById('map-container');
    if (!slider) return;
    const zoomToPoint = (targetScale, clientX, clientY) => {
        targetScale = clampScale(targetScale);
        if (Math.abs(targetScale - currentScale) < 1e-6) {
            syncZoomControls();
            return;
        }
        const rect = slider.getBoundingClientRect();
        const centerX = (clientX !== undefined) ? (clientX - rect.left) : (rect.width / 2);
        const centerY = (clientY !== undefined) ? (clientY - rect.top) : (rect.height / 2);
        const mapX = (centerX - currentX) / currentScale;
        const mapY = (centerY - currentY) / currentScale;
        currentScale = targetScale;
        currentX = centerX - (mapX * currentScale);
        currentY = centerY - (mapY * currentScale);
        if (typeof enforceBoundaries === 'function') enforceBoundaries();
        if (typeof updateMapTransform === 'function') updateMapTransform();
        syncZoomControls();
    };
    const panMap = (deltaX, deltaY) => {
        currentX += deltaX;
        currentY += deltaY;
        if (typeof enforceBoundaries === 'function') enforceBoundaries();
        if (typeof updateMapTransform === 'function') updateMapTransform();
    };
    let cachedWheelMode = null;
    const readWheelMode = () => {
        try {
            return localStorage.getItem('cgo_openmap_wheel_mode') || localStorage.getItem('nal_pref_wheel_mode') || 'smart';
        } catch (_) {
            return 'smart';
        }
    };
    window.addEventListener('storage', (ev) => {
        if (!ev.key || ev.key === 'cgo_openmap_wheel_mode' || ev.key === 'nal_pref_wheel_mode') {
            cachedWheelMode = readWheelMode();
        }
    });
    window.addEventListener('cgo:wheel-mode-change', (ev) => {
        cachedWheelMode = (ev && ev.detail) || readWheelMode();
    });
    slider.addEventListener('wheel', (e) => {
        e.preventDefault();
        if (e.ctrlKey) {
            const zoomStep = -e.deltaY * 0.01;
            zoomToPoint(currentScale + zoomStep, e.clientX, e.clientY);
            return;
        }
        const wheelMode = cachedWheelMode || (cachedWheelMode = readWheelMode());
        const doPan = () => {
            panMap(-e.deltaX * 1.5, -e.deltaY * 1.5);
        };
        const doZoom = () => {
            const zoomStep = -e.deltaY * 0.001 * 1.2;
            const safeStep = Math.max(Math.min(zoomStep, 0.25), -0.25);
            zoomToPoint(currentScale + safeStep, e.clientX, e.clientY);
        };
        if (wheelMode === 'zoom') {
            doZoom();
            return;
        }
        if (wheelMode === 'pan') {
            doPan();
            return;
        }
        if (wheelMode === 'smart') {
            const isTouchpad = (() => {
                if (Math.abs(e.deltaX) > 0) return true;
                if (e.deltaMode === 1) return false;
                if (e.wheelDelta !== undefined) {
                    if (Math.abs(e.wheelDelta) % 120 === 0) return false;
                    if (Math.abs(e.wheelDelta) < 100) return true;
                }
                return Math.abs(e.deltaY) < 40;
            })();

            if (isTouchpad) {
                doPan();
            } else {
                doZoom();
            }
        }
    }, { passive: false });
    let isDragging = false;
    let startDragX, startDragY;
    let startMapX, startMapY;
    slider.addEventListener('mousedown', (e) => {
        if (e.button !== 0) return;
        if (typeof hideLineTooltipNow === 'function') hideLineTooltipNow();
        mapContent.classList.remove('animate-zoom');
        isDragging = true;
        isMapDragging = false;
        startDragX = e.clientX;
        startDragY = e.clientY;
        startMapX = currentX;
        startMapY = currentY;
        slider.style.cursor = 'grabbing';
    });
    window.addEventListener('mousemove', (e) => {
        if (!isDragging) return;
        e.preventDefault();
        const deltaX = e.clientX - startDragX;
        const deltaY = e.clientY - startDragY;
        if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
            isMapDragging = true;
        }
        currentX = startMapX + deltaX;
        currentY = startMapY + deltaY;
        if (typeof enforceBoundaries === 'function') enforceBoundaries();
        if (typeof updateMapTransform === 'function') updateMapTransform();
    });
    window.addEventListener('mouseup', () => {
        if (isDragging) {
            isDragging = false;
            slider.style.cursor = 'grab';
            setTimeout(() => { isMapDragging = false; }, 50);
        }
    });
    let initialPinchDist = 0;
    let initialScale = 1;
    let isPinching = false;
    slider.addEventListener('touchstart', (e) => {
        if (typeof hideLineTooltipNow === 'function') hideLineTooltipNow();
        mapContent.classList.remove('animate-zoom');
        if (e.touches.length === 2) {
            isPinching = true;
            isDragging = false;
            const t1 = e.touches[0];
            const t2 = e.touches[1];
            const dx = t1.clientX - t2.clientX;
            const dy = t1.clientY - t2.clientY;
            initialPinchDist = Math.hypot(dx, dy);
            initialScale = currentScale;
        }
        else if (e.touches.length === 1) {
            isPinching = false;
            isDragging = true;
            isMapDragging = false;
            startDragX = e.touches[0].clientX;
            startDragY = e.touches[0].clientY;
            startMapX = currentX;
            startMapY = currentY;
        }
    }, { passive: false });
    slider.addEventListener('touchmove', (e) => {
        e.preventDefault();
        if (isPinching && e.touches.length === 2) {
            const t1 = e.touches[0];
            const t2 = e.touches[1];
            const dx = t1.clientX - t2.clientX;
            const dy = t1.clientY - t2.clientY;
            const dist = Math.hypot(dx, dy);
            if (initialPinchDist > 0) {
                const scaleFactor = dist / initialPinchDist;
                const newScale = initialScale * scaleFactor;
                const centerX = (t1.clientX + t2.clientX) / 2;
                const centerY = (t1.clientY + t2.clientY) / 2;
                zoomToPoint(newScale, centerX, centerY);
            }
        }
        else if (isDragging && e.touches.length === 1) {
            const deltaX = e.touches[0].clientX - startDragX;
            const deltaY = e.touches[0].clientY - startDragY;
            if (Math.abs(deltaX) > 5 || Math.abs(deltaY) > 5) {
                isMapDragging = true;
            }
            currentX = startMapX + deltaX;
            currentY = startMapY + deltaY;
            if (typeof enforceBoundaries === 'function') enforceBoundaries();
            if (typeof updateMapTransform === 'function') updateMapTransform();
        }
    }, { passive: false });
    slider.addEventListener('touchend', (e) => {
        if (isPinching && e.touches.length < 2) {
            isPinching = false;
        }
        if (e.touches.length === 0) {
            isDragging = false;
            setTimeout(() => { isMapDragging = false; }, 50);
        }
    });
    document.addEventListener('keydown', (e) => {
        if (e.defaultPrevented) return;
        // 带修饰键的组合属于浏览器 / 系统快捷键（如 Ctrl+S、Cmd+[、Alt+D），不接管
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        // 仅当焦点在页面本身或地图容器内时生效，避免与面板、表单控件、滑块自身的键盘操作冲突
        const target = e.target;
        if (!target || typeof target.closest !== 'function') return;
        const focusOnPage = target === document.body || target === document.documentElement;
        if (!focusOnPage && !slider.contains(target)) return;
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable
            || target.closest('[role="slider"], [contenteditable="true"]')) return;
        const panStep = 50;
        const zoomStep = 0.2;
        switch (e.key) {
            case 'ArrowUp': case 'w': case 'W': panMap(0, panStep); break;
            case 'ArrowDown': case 's': case 'S': panMap(0, -panStep); break;
            case 'ArrowLeft': case 'a': case 'A': panMap(panStep, 0); break;
            case 'ArrowRight': case 'd': case 'D': panMap(-panStep, 0); break;
            // 放大
            case '+': case '=': case ']': case '】':
                zoomToPoint(currentScale + zoomStep);
                break;
            // 缩小
            case '-': case '_': case '[': case '【':
                zoomToPoint(currentScale - zoomStep);
                break;
        }
    });
}

initContextMenu();

// 开通时刻的应用要早于渲染，也要早于 DOMContentLoaded（notice.js 在后者推送新开通通知）
applyOpeningSchedule();

// 站名更名的定时回退同样要早于渲染：更名日之前显示旧名，到点刷新后显示新名
applyRenameSchedule();

init();

/**
 * 屏幕断点与响应式布局适配调度器 (Responsive Layout Adapter)
 * 作用：在移动端 (<=640px) 与桌面端 (>640px) 之间自动迁移与同步选中的车站面板状态
 */
(function () {
    let lastWidth = window.innerWidth;
    let resizeTimer = null;
    const BREAKPOINT = 640;
    function handleResponsiveSwitch() {
        const currentWidth = window.innerWidth;
        const wasMobile = lastWidth <= BREAKPOINT;
        const isMobile = currentWidth <= BREAKPOINT;

        if (wasMobile === isMobile) {
            if (typeof enforceBoundaries === 'function') enforceBoundaries();
            if (typeof updateMapTransform === 'function') updateMapTransform();
            lastWidth = currentWidth;
            return;
        }

        const activeStationId = (typeof lastSelectedStationId !== 'undefined') ? lastSelectedStationId : null;
        const domNode = activeStationId ? document.getElementById('node_' + activeStationId) : null;
        const isActuallyActive = activeStationId && domNode && domNode.classList.contains('active');
        const activeStation = isActuallyActive && processedStations ? processedStations[activeStationId] : null;

        if (isCgoWmActive()) {
            const infoPanelEl = document.getElementById('info-panel');
            document.body.classList.remove('legend-pinned', 'pinned-hidden');
            document.body.classList.remove('mobile-panel-expanded', 'panel-sheet-collapsed', 'panel-sheet-dragging', 'mobile-panel-docked-full');
            window.CGoWMAdapter.syncViewport();
            renderLegend();
            if (isMobile) {
                if (activeStation) {
                    renderUserModePanel(activeStation);
                    if (infoPanelEl) infoPanelEl.style.display = 'flex';
                    document.body.classList.add('mobile-split-active');
                    setTimeout(() => {
                        const viewportH = window.innerHeight;
                        const targetVisualY = viewportH * 0.2;
                        const targetVisualX = window.innerWidth / 2;
                        if (typeof currentScale !== 'undefined') {
                            currentX = targetVisualX - (activeStation.x * currentScale);
                            currentY = targetVisualY - (activeStation.y * currentScale);
                            if (typeof updateMapTransform === 'function') updateMapTransform();
                        }
                    }, 50);
                } else {
                    document.body.classList.remove('mobile-split-active');
                    if (infoPanelEl) infoPanelEl.style.display = 'none';
                }
            } else {
                document.body.classList.remove('mobile-split-active');
                if (activeStation) {
                    renderUserModePanel(activeStation);
                    window.CGoWMAdapter.openStation(activeStation.id, buildStationWindowMeta(activeStation));
                    const focus = getViewportCenter();
                    currentX = focus.x - (activeStation.x * currentScale);
                    currentY = focus.y - (activeStation.y * currentScale);
                    if (typeof updateMapTransform === 'function') updateMapTransform();
                } else {
                    window.CGoWMAdapter.deactivateStation({ clearFloat: true });
                    window.CGoWMAdapter.syncStationSidebarHistory?.();
                    if (infoPanelEl && !window.CGoWMAdapter.hasStationSidebar?.()) infoPanelEl.style.display = 'none';
                }
            }
            document.body.style.overflow = '';
            if (typeof enforceBoundaries === 'function') enforceBoundaries();
            lastWidth = currentWidth;
            return;
        }

        const userWantsPin = (localStorage.getItem('cgo_openmap_legend_pinned') || localStorage.getItem('nal_legend_pinned')) === 'true';
        const overlay = document.getElementById('legend-overlay');
        const infoPanel = document.getElementById('info-panel');
        const pinBtn = document.getElementById('legend-pin-btn');

        if (isMobile) {
            document.body.classList.remove('legend-pinned');
            document.body.classList.remove('pinned-hidden');
            document.body.classList.remove('mobile-panel-expanded');
            document.body.classList.remove('panel-sheet-collapsed');
            document.body.classList.remove('panel-sheet-dragging');
            document.body.classList.remove('mobile-panel-docked-full');
            if (overlay) overlay.style.display = 'none';
            if (pinBtn) pinBtn.style.display = 'none';
            renderLegend(); // Correctly calls renderDefaultLegend via renderLegend check

            if (infoPanel && infoPanel.parentElement !== document.body) {
                document.body.appendChild(infoPanel);
            }
            if (activeStation) {
                renderUserModePanel(activeStation);
                infoPanel.style.display = 'flex';
                document.body.classList.add('mobile-split-active');
                setTimeout(() => {
                    const viewportH = window.innerHeight;
                    const targetVisualY = viewportH * 0.2; // Updated to match our 40/60 split preference
                    const targetVisualX = window.innerWidth / 2;
                    if (typeof currentScale !== 'undefined') {
                        currentX = targetVisualX - (activeStation.x * currentScale);
                        currentY = targetVisualY - (activeStation.y * currentScale);
                        if (typeof updateMapTransform === 'function') updateMapTransform();
                    }
                }, 50);
            } else {
                if (infoPanel) infoPanel.style.display = 'none';
            }
        } else {
            document.body.classList.remove('mobile-split-active');
            document.body.classList.remove('mobile-panel-expanded');
            document.body.classList.remove('panel-sheet-collapsed');
            document.body.classList.remove('panel-sheet-dragging');
            document.body.classList.remove('mobile-panel-docked-full');
            if (pinBtn) pinBtn.style.display = '';

            if (userWantsPin) {
                document.body.classList.add('legend-pinned');
                document.body.classList.remove('pinned-hidden'); // No auto-hide
                if (overlay) overlay.style.display = 'block';
                renderLegend(); // Correctly calls renderPinModeTree

                const container = document.getElementById('legend-content');
                if (container && !document.getElementById('sidebar-dynamic-content')) {
                    const dynamicDiv = document.createElement('div');
                    dynamicDiv.id = 'sidebar-dynamic-content';
                    container.appendChild(dynamicDiv);
                }

                if (activeStation) {
                    renderUserModePanel(activeStation);
                    if (typeof dockStationPanel === 'function') dockStationPanel(activeStation);
                } else {
                    const fixedSections = document.querySelectorAll('.panel-section:not(.station-history-section)');
                    fixedSections.forEach(sec => sec.classList.remove('collapsed'));
                    if (infoPanel && infoPanel.parentElement === document.body) {
                        infoPanel.style.display = 'none';
                    }
                }
            } else {
                document.body.classList.remove('legend-pinned');
                document.body.classList.remove('pinned-hidden');
                if (overlay) overlay.style.display = 'none';
                renderLegend();

                if (activeStation) {
                    renderUserModePanel(activeStation);
                    if (infoPanel) {
                        if (infoPanel.parentElement !== document.body) document.body.appendChild(infoPanel);
                        infoPanel.style.display = 'flex';
                        infoPanel.style.opacity = '1';
                        const pW = 360;
                        const pH = infoPanel.offsetHeight || 400;
                        infoPanel.style.left = Math.max(20, (currentWidth / 2 - pW / 2)) + 'px';
                        infoPanel.style.top = Math.max(20, (window.innerHeight / 2 - pH / 2)) + 'px';
                        currentX = (currentWidth / 2) - (activeStation.x * currentScale);
                        currentY = (window.innerHeight / 2) - (activeStation.y * currentScale);
                        if (typeof updateMapTransform === 'function') updateMapTransform();
                    }
                } else {
                    if (infoPanel) infoPanel.style.display = 'none';
                }
            }
        }
        document.body.style.overflow = '';
        if (typeof enforceBoundaries === 'function') enforceBoundaries();
        lastWidth = currentWidth;
    }
    function scheduleResponsiveSwitch() {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(handleResponsiveSwitch, 150);
    }
    window.addEventListener('resize', scheduleResponsiveSwitch);
    window.addEventListener('orientationchange', scheduleResponsiveSwitch);
    window.addEventListener('cgo:viewport-settled', scheduleResponsiveSwitch);

    // CGoUI 升级：将模块化后的核心函数与变量挂载到全局 window 作用域，确保行内 HTML onclick 事件和跨文件交互正常
    window.selectStation = selectStation;
    window.resetMapState = resetMapState;
    window.triggerUpdateZoom = triggerUpdateZoom;
    window.centerMap = centerMap;
    window.highlightLine = highlightLine;
    window.clearHighlights = clearHighlights;
    window.hideLineTooltipNow = hideLineTooltipNow;
    window.applyTheme = applyTheme;
    window.processedStations = processedStations;
    window.linesData = linesData;
    window.enforceBoundaries = enforceBoundaries;
    window.updateMapTransform = updateMapTransform;
    window.getScaleLimits = getScaleLimits;
    window.clampScale = clampScale;
    window.syncZoomControls = syncZoomControls;
    window.setScaleLimitsOverride = setScaleLimitsOverride;
    window.clearScaleLimitsOverride = clearScaleLimitsOverride;
    window.setMapView = setMapView;
    window.getMapView = getMapView;
    // 供城市或扩展模块在自定义边界规则中复用引擎自带的边界限制
    window.localEnforceBoundaries = localEnforceBoundaries;
    window.stationsData = typeof stationsData !== 'undefined' ? stationsData : undefined;

    // 共享 DOM 常量挂载
    window.mapContainer = mapContainer;
    window.mapContent = mapContent;
    window.svgLayer = svgLayer;
    window.stationsLayer = stationsLayer;
    window.labelsLayer = labelsLayer;
    window.infoPanel = infoPanel;
    window.lineTooltip = lineTooltip;
    window.lineTooltipImg = lineTooltipImg;

    // 共享动态缩放位移变量的双向绑定
    Object.defineProperty(window, 'currentScale', {
        get() { return currentScale; },
        set(val) {
            const n = Number(val);
            if (!Number.isFinite(n)) return;
            const clamped = clampScale(n);
            const changed = Math.abs(clamped - currentScale) >= 1e-6;
            currentScale = clamped;
            if (changed) syncZoomControls();
        },
        configurable: true
    });
    Object.defineProperty(window, 'currentX', {
        get() { return currentX; },
        set(val) { currentX = val; },
        configurable: true
    });
    Object.defineProperty(window, 'currentY', {
        get() { return currentY; },
        set(val) { currentY = val; },
        configurable: true
    });
    Object.defineProperty(window, 'isMapDragging', {
        get() { return isMapDragging; },
        set(val) { isMapDragging = val; },
        configurable: true
    });
    Object.defineProperty(window, 'tooltipTimer', {
        get() { return tooltipTimer; },
        set(val) { tooltipTimer = val; },
        configurable: true
    });
})();

