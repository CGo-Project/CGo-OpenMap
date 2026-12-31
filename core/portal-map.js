/**
 * CGo OpenMap - 门户首页墨卡托投影矢量世界地图视图 (Portal Map)
 * 纯原生 ES6，无第三方依赖。
 * 依赖：
 *   - window.PORTAL_WORLD_MAP（core/portal-map-data.js，预投影 Natural Earth 1:110m 矢量路径）
 *   - window.PortalData.CITY_GEO_COORDS（城市经纬度）
 *   - window.enterCity（进入城市线路图）
 */
(function () {
    'use strict';

    const MAX_ZOOM = 32;
    const CLUSTER_RADIUS = 24;       // 屏幕像素：低于该距离的城市聚合为簇
    const LABEL_HEIGHT = 20;         // 标签碰撞估算高度（px）
    const INITIAL_CENTER = { lng: 105, lat: 35 }; // 默认视角中心：中国
    const MOBILE_INITIAL_CENTER = { lng: 117.5, lat: 31.5 }; // 移动端默认视角中心：中国东部
    const INITIAL_ZOOM = 2.6;        // 相对整张世界地图宽度的初始放大倍率
    const MOBILE_INITIAL_ZOOM = 10.0; // 移动端竖屏默认聚焦中国东部的放大倍率（与定位后视图同一尺度）
    const ADMIN1_MIN_ZOOM = 1.8;     // 省/州界线显示与懒加载阈值
    const FULLSCREEN_MAP_QUERY = '(max-width: 640px), (hover: none) and (pointer: coarse), (max-height: 560px)';

    const state = {
        initialized: false,
        active: false,
        hasInitialView: false,
        map: null,
        cities: [],
        points: [],
        pointById: new Map(),
        query: '',
        view: { x: 0, y: 0, w: 1000, h: 586 },
        lastSw: 0,
        lastSh: 0,
        overlayVars: { headline: '', toolbar: '', searchLeft: '', searchRight: '', searchSize: '' },
        clusters: [],
        markerItems: [],
        visiblePoints: [],
        edgeGroups: [],
        edgeSignature: '',
        adminLayer: null,
        adminLoaded: false,
        adminLoading: false,
        container: null,
        stage: null,
        svg: null,
        safeProbe: null,
        markersLayer: null,
        edgeLayer: null,
        userMarker: null,
        geoCard: null,
        geoBody: null,
        locateBtn: null,
        tooltip: null,
        tooltipAnchor: null,
        tooltipHideTimer: 0,
        longPress: null,
        longPressSuppressUntil: 0,
        longPressSuppressCityId: '',
        toolbar: null,
        statusEl: null,
        searchToggle: null,
        searchClose: null,
        searchInput: null,
        searchClear: null,
        searchOpen: false,
        rafId: 0,
        panRafId: 0,
        markerSignature: '',
        resizeObserver: null,
        pointers: new Map(),
        drag: null,
        pinch: null,
        geoLoading: false,
        geoRequestId: 0,
        autoLocateChecked: false,
        userLocation: null,
        nearestCity: null,
        nearestCityId: ''
    };

    function clamp(v, min, max) {
        return Math.max(min, Math.min(max, v));
    }

    function escHtml(val) {
        return String(val == null ? '' : val)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function safeCssColor(val) {
        const s = String(val || '').trim();
        return /^(#[0-9a-fA-F]{3,8}|(?:rgb|hsl)a?\([\d\s.,%+-]+\)|var\(--[a-zA-Z0-9_-]+\))$/.test(s) ? s : '';
    }

    // ---------------------------------------------------------------
    // Web Mercator 投影（与 core/portal-map-data.js 生成脚本保持一致）
    // ---------------------------------------------------------------
    function mercY(lat) {
        const rad = clamp(lat, -85.05112878, 85.05112878) * Math.PI / 180;
        return Math.log(Math.tan(Math.PI / 4 + rad / 2));
    }

    function projectPoint(lng, lat, map) {
        const yTop = mercY(map.maxLat);
        const yBottom = mercY(map.minLat);
        const cutLng = Number.isFinite(map.cutLng) ? map.cutLng : -180;
        const wrappedLng = ((lng - cutLng) % 360 + 360) % 360;
        return {
            x: wrappedLng / 360 * map.width,
            y: (yTop - mercY(lat)) / (yTop - yBottom) * map.height
        };
    }

    function getStatusMeta(city) {
        const status = city && city.status;
        const isRecruiting = status === 'recruiting' ||
            (city && Array.isArray(city.maintainers) && city.maintainers.some(m => m && m.isRecruiting));
        if (status === 'demo') return { cls: 'badge-primary', icon: 'sparkle', text: '核心范例' };
        if (status === 'updating') return { cls: 'badge-warning', icon: 'refresh', text: '更新中' };
        if (isRecruiting) return { cls: 'badge-warning', icon: 'sparkle', text: '招募主理人' };
        return { cls: 'badge-success', icon: 'check-circle', text: '已上线' };
    }

    function buildPoints(cities) {
        const dataTool = window.PortalData || {};
        const coords = dataTool.CITY_GEO_COORDS || {};
        const getMeta = typeof dataTool.getCityMeta === 'function'
            ? dataTool.getCityMeta
            : (city) => ({ pinyin: city.id || '', pyInitials: '' });
        const getStationCount = typeof dataTool.getCityStationCount === 'function'
            ? (city) => dataTool.getCityStationCount(city)
            : (city) => (typeof city.stationCount === 'number' ? city.stationCount : 0);

        return (cities || []).map(city => {
            if (!city || !state.map) return null;
            const geo = coords[city.id];
            if (!geo || !Number.isFinite(geo.lat) || !Number.isFinite(geo.lng)) return null;
            const meta = getMeta(city) || {};
            const pos = projectPoint(geo.lng, geo.lat, state.map);
            const stationCount = getStationCount(city);
            const status = city.status || 'active';
            const priority = (status === 'demo' ? 100000 : 0) + (Number(stationCount) || 0);
            return {
                city,
                meta,
                x: pos.x,
                y: pos.y,
                lat: geo.lat,
                lng: geo.lng,
                color: safeCssColor(city.themeColor),
                stationCount,
                priority,
                statusMeta: getStatusMeta(city),
                searchKeys: `${city.name || ''} ${city.id || ''} ${meta.pinyin || ''} ${meta.pyInitials || ''} ${city.nameEn || ''}`.toLowerCase()
            };
        }).filter(Boolean);
    }

    // ---------------------------------------------------------------
    // 视图布局与坐标换算
    // ---------------------------------------------------------------
    function getStageSize() {
        return {
            sw: state.stage ? state.stage.clientWidth : 0,
            sh: state.stage ? state.stage.clientHeight : 0
        };
    }

    function computeLayout(view) {
        const v = view || state.view;
        const { sw, sh } = getStageSize();
        const scale = (v.w > 0 ? sw / v.w : 1) || 1;
        return { sw, sh, view: v, scale, offX: 0, offY: 0 };
    }

    function mapToStage(px, py, layout) {
        return {
            x: (px - layout.view.x) * layout.scale,
            y: (py - layout.view.y) * layout.scale
        };
    }

    function stageToMap(sx, sy, layout) {
        return {
            x: layout.view.x + sx / layout.scale,
            y: layout.view.y + sy / layout.scale
        };
    }

    function isFullScreenMapMode() {
        return document.documentElement.classList.contains('portal-map-view') &&
            typeof window.matchMedia === 'function' &&
            window.matchMedia(FULLSCREEN_MAP_QUERY).matches;
    }

    function getSafeAreaInsets() {
        if (!isFullScreenMapMode() || !state.safeProbe) {
            return { top: 0, right: 0, bottom: 0, left: 0 };
        }
        const cs = window.getComputedStyle(state.safeProbe);
        return {
            top: parseFloat(cs.paddingTop) || 0,
            right: parseFloat(cs.paddingRight) || 0,
            bottom: parseFloat(cs.paddingBottom) || 0,
            left: parseFloat(cs.paddingLeft) || 0
        };
    }

    function clearOverlayVars() {
        const rootStyle = document.documentElement.style;
        rootStyle.removeProperty('--map-headline-top');
        rootStyle.removeProperty('--map-toolbar-top');
        rootStyle.removeProperty('--map-geo-top');
        rootStyle.removeProperty('--map-search-left');
        rootStyle.removeProperty('--map-search-right');
        rootStyle.removeProperty('--map-search-size');
        state.overlayVars = { headline: '', toolbar: '', searchLeft: '', searchRight: '', searchSize: '' };
    }

    function setOverlayVar(key, cssVar, value) {
        const val = `${Math.round(value)}px`;
        if (state.overlayVars[key] === val) return;
        state.overlayVars[key] = val;
        document.documentElement.style.setProperty(cssVar, val);
    }

    function removeOverlayVar(key, cssVar) {
        if (!state.overlayVars[key]) return;
        state.overlayVars[key] = '';
        document.documentElement.style.removeProperty(cssVar);
    }

    function syncOverlayPositions() {
        if (!isFullScreenMapMode() || !state.stage) {
            if (state.searchOpen) {
                state.searchOpen = false;
                document.documentElement.classList.remove('portal-map-search-open');
                if (state.searchToggle) state.searchToggle.setAttribute('aria-expanded', 'false');
            }
            clearOverlayVars();
            return;
        }
        const safe = getSafeAreaInsets();
        const stageRect = state.stage.getBoundingClientRect();
        const header = document.getElementById('portal-tool-header');
        const isClassicHeader = document.documentElement.getAttribute('header-mode') === 'classic';
        const isCompactHeader = typeof window.matchMedia === 'function' && window.matchMedia('(max-width: 640px)').matches;
        const minHeaderBottom = safe.top + (isClassicHeader ? 60 : (isCompactHeader ? 64 : 72));
        let headerBottom = minHeaderBottom;
        if (header) {
            const hRect = header.getBoundingClientRect();
            if (hRect.height > 0 && hRect.bottom > 0) {
                headerBottom = Math.max(headerBottom, hRect.bottom);
            } else {
                header.querySelectorAll('.header-island').forEach(island => {
                    const iRect = island.getBoundingClientRect();
                    if (iRect.width > 0 && iRect.height > 0 && iRect.bottom > 0) {
                        headerBottom = Math.max(headerBottom, iRect.bottom);
                    }
                });
            }
        }
        const headlineTop = headerBottom + 8;
        setOverlayVar('headline', '--map-headline-top', headlineTop);

        const toolbarStageTop = Math.max(0, headlineTop - stageRect.top);
        setOverlayVar('toolbar', '--map-toolbar-top', toolbarStageTop);

        const headlineEl = document.querySelector('.section-headline');
        const pillEl = headlineEl ? headlineEl.querySelector('.tab-pill-group') : null;
        const pillRect = pillEl ? pillEl.getBoundingClientRect() : null;
        const btnSize = Math.max(36, Math.round((pillRect && pillRect.height) || 38));
        setOverlayVar('searchSize', '--map-search-size', btnSize);

        if (!isCompactHeader && !state.searchOpen && pillRect && pillRect.width > 0) {
            const maxLeft = Math.max(safe.left + 10, stageRect.width - safe.right - 10 - btnSize);
            const searchLeft = Math.min(maxLeft, Math.max(safe.left + 10, pillRect.right - stageRect.left + 8));
            setOverlayVar('searchLeft', '--map-search-left', searchLeft);
            if (state.overlayVars.searchRight !== 'auto') {
                state.overlayVars.searchRight = 'auto';
                document.documentElement.style.setProperty('--map-search-right', 'auto');
            }
        } else {
            removeOverlayVar('searchLeft', '--map-search-left');
            removeOverlayVar('searchRight', '--map-search-right');
        }
    }

    function getViewLimits(sw, sh) {
        const map = state.map;
        const aspect = sw / sh || map.width / map.height;
        const minWidth = map.width / MAX_ZOOM;
        const maxWidth = Math.max(minWidth, Math.min(map.width, map.height * aspect));
        return {
            aspect,
            minWidth,
            maxWidth
        };
    }

    function clampView(view, sw, sh) {
        const map = state.map;
        if (!map) return view;
        const width = sw || (state.stage ? state.stage.clientWidth : 0);
        const height = sh || (state.stage ? state.stage.clientHeight : 0);
        if (!width || !height) return view;
        const aspect = width / height;
        const limits = getViewLimits(width, height);
        const w = clamp(view.w, limits.minWidth, limits.maxWidth);
        const h = w / aspect;
        const x = w <= map.width
            ? clamp(view.x, 0, map.width - w)
            : clamp(view.x, map.width - w, 0);
        const y = h <= map.height
            ? clamp(view.y, 0, map.height - h)
            : clamp(view.y, map.height - h, 0);
        return { x, y, w, h };
    }

    function createInitialView() {
        const map = state.map;
        const { sw, sh } = getStageSize();
        const aspect = sw && sh ? sw / sh : map.width / map.height;
        const limits = getViewLimits(sw || 1, sh || 1);
        const isFullScreen = isFullScreenMapMode();
        const coverZoom = map.width / limits.maxWidth;
        const initialZoom = isFullScreen && aspect < 1
            ? Math.max(MOBILE_INITIAL_ZOOM, coverZoom)
            : Math.max(INITIAL_ZOOM, coverZoom);
        const w = clamp(map.width / initialZoom, limits.minWidth, limits.maxWidth);
        const h = w / aspect;
        const centerSpec = isFullScreen && aspect < 1 ? MOBILE_INITIAL_CENTER : INITIAL_CENTER;
        const center = projectPoint(centerSpec.lng, centerSpec.lat, map);
        return clampView({ x: center.x - w / 2, y: center.y - h / 2, w, h }, sw, sh);
    }

    function ensureViewAspect() {
        const { sw, sh } = getStageSize();
        if (!sw || !sh || !state.map) return;
        const resized = state.lastSw > 0 && state.lastSh > 0 && (state.lastSw !== sw || state.lastSh !== sh);
        if (resized) {
            const cx = state.view.x + state.view.w / 2;
            const cy = state.view.y + state.view.h / 2;
            const oldScale = state.view.w > 0 ? state.lastSw / state.view.w : 1;
            const targetW = oldScale > 0 ? sw / oldScale : state.view.w;
            const targetH = targetW * sh / sw;
            state.view = clampView({
                x: cx - targetW / 2,
                y: cy - targetH / 2,
                w: targetW,
                h: targetH
            }, sw, sh);
            state.lastSw = sw;
            state.lastSh = sh;
            applyViewToSvg();
            return;
        }
        state.lastSw = sw;
        state.lastSh = sh;
        const targetH = state.view.w * sh / sw;
        if (Math.abs(targetH - state.view.h) < 0.01) return;
        const centerY = state.view.y + state.view.h / 2;
        state.view = clampView({
            x: state.view.x,
            y: centerY - targetH / 2,
            w: state.view.w,
            h: targetH
        }, sw, sh);
        applyViewToSvg();
    }

    function applyViewToSvg() {
        if (!state.svg) return;
        const v = state.view;
        state.svg.setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`);
    }

    function setView(view, opts) {
        const { sw, sh } = getStageSize();
        state.view = clampView(view, sw, sh);
        if (sw && sh) {
            state.lastSw = sw;
            state.lastSh = sh;
        }
        applyViewToSvg();
        if (!state.active) return;
        if (opts && opts.recluster === false) {
            positionMarkers();
            refreshPanMarkers();
        } else {
            rebuildMarkers();
        }
    }

    function zoomAt(factor, stageX, stageY) {
        if (!state.active || !state.map) return;
        const layout = computeLayout();
        if (!layout.sw || !layout.sh) return;
        const mapPt = stageToMap(stageX, stageY, layout);
        const limits = getViewLimits(layout.sw, layout.sh);
        const newW = clamp(state.view.w / factor, limits.minWidth, limits.maxWidth);
        if (Math.abs(newW - state.view.w) < 0.0005) return;
        const newH = newW / limits.aspect;
        const scale = layout.sw / newW || 1;
        const view = {
            x: mapPt.x - stageX / scale,
            y: mapPt.y - stageY / scale,
            w: newW,
            h: newH
        };
        hideTooltip();
        setView(view, { recluster: true });
    }

    function resetView() {
        if (!state.map) return;
        hideTooltip();
        setView(createInitialView(), { recluster: true });
    }

    // ---------------------------------------------------------------
    // 一级行政区（省/州）界线：按缩放级别懒加载并显示
    // ---------------------------------------------------------------
    function applyAdminData(data) {
        const el = state.adminLayer;
        if (!el || typeof data !== 'string') return;
        el.setAttribute('d', data);
        state.adminLoaded = true;
        updateAdminVisibility();
    }

    function ensureAdminLevel() {
        if (!state.map || state.adminLoaded || state.adminLoading) return;
        if (typeof window.PORTAL_MAP_ADMIN1 === 'string') {
            applyAdminData(window.PORTAL_MAP_ADMIN1);
            return;
        }
        state.adminLoading = true;
        const script = document.createElement('script');
        const version = window.CGO_ASSET_VERSION ? `?v=${encodeURIComponent(window.CGO_ASSET_VERSION)}` : '';
        script.src = `./core/portal-map-admin1-data.js${version}`;
        script.async = true;
        script.onload = () => {
            state.adminLoading = false;
            if (typeof window.PORTAL_MAP_ADMIN1 === 'string') {
                applyAdminData(window.PORTAL_MAP_ADMIN1);
            } else {
                state.adminLoaded = false;
            }
        };
        script.onerror = () => {
            state.adminLoading = false;
        };
        document.head.appendChild(script);
    }

    function updateAdminVisibility() {
        if (!state.map) return;
        const zoom = state.map.width / state.view.w;
        const show = zoom >= ADMIN1_MIN_ZOOM;
        if (state.adminLayer) state.adminLayer.style.display = show ? '' : 'none';
        if (show) ensureAdminLevel();
    }

    // ---------------------------------------------------------------
    // 标记与聚合渲染
    // ---------------------------------------------------------------
    function estimateLabelWidth(text) {
        let w = 0;
        for (const ch of String(text || '')) {
            w += /[\u2e80-\u9fff\uf900-\ufaff\uff00-\uffef]/.test(ch) ? 11.5 : 6.5;
        }
        return Math.ceil(w) + 16;
    }

    function rectsOverlap(a, b) {
        return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
    }

    function updateStatus(visibleCount) {
        if (state.toolbar) {
            state.toolbar.classList.toggle('has-query', Boolean(state.query));
        }
        if (!state.statusEl) return;
        const total = state.points.length;
        if (state.query) {
            if (isFullScreenMapMode()) {
                state.statusEl.textContent = visibleCount > 0
                    ? `找到 ${visibleCount} 座城市`
                    : '未找到匹配的城市';
            } else {
                state.statusEl.textContent = visibleCount > 0
                    ? `找到 ${visibleCount} 座城市 · 按回车定位或点击标记进入`
                    : '未找到匹配的城市';
            }
        } else {
            state.statusEl.textContent = `地图展示 ${total} 座已收录城市 · 滚轮缩放 / 拖拽平移`;
        }
    }

    function positionMarkers() {
        const layout = computeLayout();
        if (!layout.sw || !layout.sh) return;
        state.markerItems.forEach(item => {
            const sp = mapToStage(item.cx, item.cy, layout);
            item.el.style.transform = `translate(${sp.x}px, ${sp.y}px) translate(-50%, -50%)`;
            item.el._sx = sp.x;
            item.el._sy = sp.y;
        });
        positionUserMarker();
    }

    function getVisibleBounds(layout, reserved) {
        const safe = getSafeAreaInsets();
        const topInset = getTopUiInset(layout.sw, layout.sh, reserved);
        return {
            left: safe.left,
            right: Math.max(safe.left + 40, layout.sw - safe.right),
            top: Math.max(safe.top, topInset),
            bottom: Math.max(Math.max(safe.top, topInset) + 40, layout.sh - safe.bottom)
        };
    }

    function onscreenSignature(layout, bounds) {
        const ids = [];
        const b = bounds || { left: 0, right: layout.sw, top: 0, bottom: layout.sh };
        (state.visiblePoints || []).forEach(point => {
            const sp = mapToStage(point.x, point.y, layout);
            if (sp.x >= b.left && sp.x <= b.right && sp.y >= b.top && sp.y <= b.bottom) {
                ids.push(point.city.id);
            }
        });
        return ids.join('|');
    }

    // 平移时只要视野内城市集合不变，就只移动已有标记，不重复重建 DOM；
    // 有城市进入/离开视野时才重建标记与聚合，保证拖动跟手且城市及时出现。
    function refreshPanMarkers() {
        const layout = computeLayout();
        if (!layout.sw || !layout.sh) return;
        const reserved = getEdgeReservedRects();
        const bounds = getVisibleBounds(layout, reserved);
        if (onscreenSignature(layout, bounds) !== state.markerSignature) {
            rebuildMarkers();
            return;
        }
        updateEdgeIndicators(reserved, bounds);
    }

    function applyLabelLayout(layout, reserved, bounds) {
        if (!layout.sw || !layout.sh) return;
        const b = bounds || getVisibleBounds(layout, reserved);
        const occupied = (reserved || []).slice();
        const cityMarkers = [];
        state.markerItems.forEach(item => {
            const sp = mapToStage(item.cx, item.cy, layout);
            const isCluster = item.kind === 'cluster';
            const half = isCluster ? 16 : 9;
            occupied.push({ x: sp.x - half, y: sp.y - half, w: half * 2, h: half * 2 });
            if (!isCluster) cityMarkers.push({ el: item.el, sp, point: item.point });
        });

        cityMarkers.sort((a, b) => b.point.priority - a.point.priority);
        const pad = 4;
        cityMarkers.forEach(({ el, sp, point }) => {
            const labelW = estimateLabelWidth(point.city.name);
            const candidates = [
                { cls: 'label-right', x: sp.x + 9, y: sp.y - LABEL_HEIGHT / 2, w: labelW, h: LABEL_HEIGHT },
                { cls: 'label-left', x: sp.x - 9 - labelW, y: sp.y - LABEL_HEIGHT / 2, w: labelW, h: LABEL_HEIGHT },
                { cls: 'label-top', x: sp.x - labelW / 2, y: sp.y - 9 - LABEL_HEIGHT, w: labelW, h: LABEL_HEIGHT },
                { cls: 'label-bottom', x: sp.x - labelW / 2, y: sp.y + 9, w: labelW, h: LABEL_HEIGHT }
            ];
            let chosen = null;
            for (const c of candidates) {
                if (c.x < b.left + pad || c.y < b.top + pad || c.x + c.w > b.right - pad || c.y + c.h > b.bottom - pad) continue;
                if (occupied.some(r => rectsOverlap(r, c))) continue;
                chosen = c;
                break;
            }
            if (chosen) {
                el.classList.add('with-label', chosen.cls);
                occupied.push(chosen);
            }
        });
    }

    // ---------------------------------------------------------------
    // 视野外城市：贴边方向指示器
    // ---------------------------------------------------------------
    function pushRectIfIntersecting(rects, el, stageRect) {
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        if (rect.right <= stageRect.left || rect.left >= stageRect.right ||
            rect.bottom <= stageRect.top || rect.top >= stageRect.bottom) return;
        rects.push({
            x: rect.left - stageRect.left - 3,
            y: rect.top - stageRect.top - 3,
            w: rect.width + 6,
            h: rect.height + 6
        });
    }

    function getEdgeReservedRects() {
        const rects = [];
        const stage = state.stage;
        if (!stage) return rects;
        const stageRect = stage.getBoundingClientRect();
        ['.portal-map-controls', '.portal-map-hint', '.portal-map-geo-card'].forEach(selector => {
            pushRectIfIntersecting(rects, stage.querySelector(selector), stageRect);
        });
        if (!state.searchOpen) {
            pushRectIfIntersecting(rects, document.querySelector('.section-headline .tab-pill-group'), stageRect);
        }
        const toolbarEl = state.toolbar || (state.container
            ? state.container.querySelector('.portal-map-toolbar')
            : document.querySelector('.portal-map-toolbar'));
        if (toolbarEl) {
            if (isFullScreenMapMode()) {
                if (state.searchOpen) {
                    pushRectIfIntersecting(rects, toolbarEl.querySelector('.portal-map-search-row'), stageRect);
                    pushRectIfIntersecting(rects, toolbarEl.querySelector('.portal-map-info'), stageRect);
                } else {
                    pushRectIfIntersecting(rects, toolbarEl.querySelector('.portal-map-search-toggle'), stageRect);
                }
            } else {
                pushRectIfIntersecting(rects, toolbarEl, stageRect);
            }
        }
        const header = document.getElementById('portal-tool-header');
        if (header) {
            const hRect = header.getBoundingClientRect();
            if (hRect.height > 0) {
                pushRectIfIntersecting(rects, header, stageRect);
            } else {
                header.querySelectorAll('.header-island').forEach(island => {
                    pushRectIfIntersecting(rects, island, stageRect);
                });
            }
        }
        return rects;
    }

    function getTopUiInset(sw, sh) {
        if (!sw || !sh || !isFullScreenMapMode() || !state.stage) return 0;
        const stageRect = state.stage.getBoundingClientRect();
        let topBarBottom = 0;
        const includeBottom = (el) => {
            if (!el) return;
            const rect = el.getBoundingClientRect();
            if (!rect.width || !rect.height) return;
            const relTop = rect.top - stageRect.top;
            const relBottom = rect.bottom - stageRect.top;
            if (relTop < sh * 0.5 && relBottom > 0) {
                topBarBottom = Math.max(topBarBottom, relBottom);
            }
        };
        const header = document.getElementById('portal-tool-header');
        if (header) {
            const hRect = header.getBoundingClientRect();
            if (hRect.height > 0) {
                includeBottom(header);
            } else {
                header.querySelectorAll('.header-island').forEach(includeBottom);
            }
        }
        if (state.searchOpen) {
            const toolbarEl = state.toolbar || (state.container
                ? state.container.querySelector('.portal-map-toolbar')
                : document.querySelector('.portal-map-toolbar'));
            includeBottom(toolbarEl);
        } else {
            includeBottom(document.querySelector('.section-headline .tab-pill-group'));
        }
        return topBarBottom > 5 ? topBarBottom + 4 : 0;
    }

    function edgePointFor(screenX, screenY, bounds) {
        const cx = (bounds.left + bounds.right) / 2;
        const cy = (bounds.top + bounds.bottom) / 2;
        const dx = screenX - cx;
        const dy = screenY - cy;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        const halfW = Math.max(20, (bounds.right - bounds.left) / 2 - 46);
        const tx = Math.abs(ux) > 1e-6 ? halfW / Math.abs(ux) : Infinity;
        const top = Math.min(cy - 16, bounds.top + 16);
        const bottom = Math.max(cy + 16, bounds.bottom - 20);
        const ty = Math.abs(uy) > 1e-6
            ? (uy < 0 ? (cy - top) / Math.abs(uy) : (bottom - cy) / Math.abs(uy))
            : Infinity;
        const t = Math.min(tx, ty);
        return {
            x: cx + ux * t,
            y: cy + uy * t,
            angle: Math.atan2(uy, ux) * 180 / Math.PI + 90,
            side: tx < ty ? (ux > 0 ? 'right' : 'left') : (uy > 0 ? 'bottom' : 'top')
        };
    }

    function updateEdgeIndicators(reservedArg, boundsArg) {
        const layer = state.edgeLayer;
        if (!layer || !state.active) return;
        const layout = computeLayout();
        if (!layout.sw || !layout.sh) return;
        const { sw, sh } = layout;
        const reserved = reservedArg || getEdgeReservedRects();
        const bounds = boundsArg || getVisibleBounds(layout, reserved);
        const points = state.visiblePoints || [];
        const candidates = [];
        points.forEach(point => {
            const sp = mapToStage(point.x, point.y, layout);
            // 城市标记中心在有效可视区域外（含顶部悬浮 UI 与四向安全区）即视为视野外，贴边显示方向
            if (sp.x >= bounds.left && sp.x <= bounds.right && sp.y >= bounds.top && sp.y <= bounds.bottom) return;
            const edge = edgePointFor(sp.x, sp.y, bounds);
            candidates.push({
                point,
                sx: sp.x,
                sy: sp.y,
                ex: edge.x,
                ey: edge.y,
                side: edge.side
            });
        });
        if (!candidates.length) {
            if (state.edgeGroups.length || state.edgeSignature) {
                state.edgeGroups = [];
                state.edgeSignature = '';
                layer.innerHTML = '';
            }
            return;
        }

        candidates.sort((a, b) => b.point.priority - a.point.priority);
        const gap = sw < 500 ? 58 : 76;
        const groups = [];
        candidates.forEach(c => {
            let target = null;
            for (const group of groups) {
                if (group.side !== c.side) continue;
                const alongEdge = (c.side === 'top' || c.side === 'bottom') ? 'ex' : 'ey';
                if (Math.abs(c[alongEdge] - group[alongEdge]) <= gap) {
                    target = group;
                    break;
                }
            }
            if (!target) {
                target = { side: c.side, members: [], ex: 0, ey: 0, sx: 0, sy: 0, priority: c.point.priority };
                groups.push(target);
            }
            target.members.push(c);
            target.ex = target.members.reduce((sum, m) => sum + m.ex, 0) / target.members.length;
            target.ey = target.members.reduce((sum, m) => sum + m.ey, 0) / target.members.length;
            target.sx = target.members.reduce((sum, m) => sum + m.sx, 0) / target.members.length;
            target.sy = target.members.reduce((sum, m) => sum + m.sy, 0) / target.members.length;
            target.priority = Math.max(target.priority, c.point.priority);
        });
        groups.sort((a, b) => b.priority - a.priority);
        state.edgeGroups = groups;
        const centerX = (bounds.left + bounds.right) / 2;
        const centerY = (bounds.top + bounds.bottom) / 2;
        const angleFor = (group) => Math.atan2(group.sy - centerY, group.sx - centerX) * 180 / Math.PI + 90;
        const signature = groups.map(group => `${group.side}:${group.members.map(m => m.point.city.id).join(',')}`).join(';');
        // 平移过程中只要贴边分组成员不变，就复用现有 DOM 并只更新位置与箭头角度，
        // 避免每拖一点就重建箭头导致的“重新指向正上方”与闪烁。
        if (signature !== state.edgeSignature || layer.children.length !== groups.length) {
            layer.innerHTML = groups.map((group, idx) => {
                const angle = angleFor(group);
                if (group.members.length === 1) {
                    const p = group.members[0].point;
                    const styleColor = p.color ? ` style="--edge-color:${p.color}"` : '';
                    return `<button type="button" class="map-edge-chip" data-city-id="${escHtml(p.city.id)}" aria-label="视野外城市 ${escHtml(p.city.name)}，点击进入线路图"${styleColor}><span class="map-edge-dot"></span><span class="map-edge-name">${escHtml(p.city.name)}</span><cgo-icon name="arrow-up" size="11" class="map-edge-arrow" style="transform:rotate(${angle}deg)"></cgo-icon></button>`;
                }
                const first = group.members[0].point;
                const names = group.members.map(m => m.point.city.name);
                const aria = names.length > 6 ? `${names.slice(0, 6).join('、')} 等 ${names.length} 座视野外城市` : names.join('、');
                return `<button type="button" class="map-edge-chip map-edge-chip-group" data-edge-group="${idx}" aria-label="视野外城市：${escHtml(aria)}，点击定位查看" style="--edge-color:var(--map-cluster-bg)"><span class="map-edge-count">${group.members.length}</span><span class="map-edge-name">${escHtml(first.city.name)} +${group.members.length - 1}</span><cgo-icon name="arrow-up" size="11" class="map-edge-arrow" style="transform:rotate(${angle}deg)"></cgo-icon></button>`;
            }).join('');
            state.edgeSignature = signature;
        }

        const chips = layer.querySelectorAll('.map-edge-chip');
        const occupied = reserved.slice();
        groups.forEach((group, i) => {
            const el = chips[i];
            const arrow = el.querySelector('.map-edge-arrow');
            if (arrow) {
                arrow.style.transform = `rotate(${angleFor(group)}deg)`;
            }
            const chipW = el.offsetWidth || 80;
            const chipH = el.offsetHeight || 22;
            const clampX = (x) => clamp(x, bounds.left + chipW / 2 + 6, bounds.right - chipW / 2 - 6);
            const clampY = (y) => clamp(y, bounds.top + chipH / 2 + 6, bounds.bottom - chipH / 2 - 6);
            const base = { x: clampX(group.ex), y: clampY(group.ey) };
            const rectFor = (pos) => ({
                x: pos.x - chipW / 2 - 3,
                y: pos.y - chipH / 2 - 3,
                w: chipW + 6,
                h: chipH + 6
            });
            const collides = (pos) => {
                const rect = rectFor(pos);
                return occupied.some(r => rectsOverlap(rect, r));
            };
            let placed = base;
            if (collides(base)) {
                const alongX = group.side === 'top' || group.side === 'bottom';
                for (let k = 1; k <= 8; k++) {
                    const step = k * 24;
                    const tries = alongX
                        ? [{ x: base.x + step, y: base.y }, { x: base.x - step, y: base.y }]
                        : [{ x: base.x, y: base.y + step }, { x: base.x, y: base.y - step }];
                    let found = null;
                    for (const trial of tries) {
                        const cand = { x: clampX(trial.x), y: clampY(trial.y) };
                        if (cand.x === base.x && cand.y === base.y) continue;
                        if (!collides(cand)) {
                            found = cand;
                            break;
                        }
                    }
                    if (found) {
                        placed = found;
                        break;
                    }
                }
            }
            el.style.left = `${placed.x}px`;
            el.style.top = `${placed.y}px`;
            el._sx = placed.x;
            el._sy = placed.y;
            occupied.push(rectFor(placed));
        });
    }

    function rebuildMarkers() {
        if (!state.active || !state.markersLayer) return;
        const all = state.points || [];
        const query = state.query;
        const visible = query ? all.filter(p => p.searchKeys.includes(query)) : all.slice();
        state.visiblePoints = visible;
        updateStatus(visible.length);

        syncOverlayPositions();
        ensureViewAspect();
        updateAdminVisibility();
        const layout = computeLayout();
        if (!layout.sw || !layout.sh) return;
        hideTooltip();

        // 有效可视区域 = 舞台减去顶部悬浮 UI 与四向安全区后的区域；
        // 城市标记中心进入遮挡区即按视野外处理，显示贴边标签
        const reserved = getEdgeReservedRects();
        const bounds = getVisibleBounds(layout, reserved);
        const onScreen = visible.filter(point => {
            const sp = mapToStage(point.x, point.y, layout);
            return sp.x >= bounds.left && sp.x <= bounds.right && sp.y >= bounds.top && sp.y <= bounds.bottom;
        });
        state.markerSignature = onScreen.map(point => point.city.id).join('|');

        let domItems = [];
        const clusterList = [];

        if (query) {
            domItems = onScreen.map(point => ({ kind: 'city', point }));
        } else {
            // 先画重要城市，再有选择地并入附近城市的屏幕坐标点
            const ordered = onScreen.slice().sort((a, b) => (b.priority - a.priority) || String(a.city.name).localeCompare(String(b.city.name)));
            const clusters = [];
            ordered.forEach(point => {
                const sp = mapToStage(point.x, point.y, layout);
                let target = null;
                for (const cluster of clusters) {
                    const cs = mapToStage(cluster.cx, cluster.cy, layout);
                    if (Math.hypot(sp.x - cs.x, sp.y - cs.y) <= CLUSTER_RADIUS) {
                        target = cluster;
                        break;
                    }
                }
                if (!target) {
                    target = { members: [], sumX: 0, sumY: 0, cx: 0, cy: 0 };
                    clusters.push(target);
                }
                target.members.push(point);
                target.sumX += point.x;
                target.sumY += point.y;
                target.cx = target.sumX / target.members.length;
                target.cy = target.sumY / target.members.length;
            });
            clusters.forEach(cluster => {
                if (cluster.members.length === 1) {
                    domItems.push({ kind: 'city', point: cluster.members[0] });
                } else {
                    const clusterIdx = clusterList.length;
                    clusterList.push(cluster);
                    domItems.push({ kind: 'cluster', cluster, clusterIdx });
                }
            });
        }
        state.clusters = clusterList;
        const nearestId = state.nearestCityId || '';

        state.markersLayer.innerHTML = domItems.map(item => {
            if (item.kind === 'cluster') {
                const cluster = item.cluster;
                const names = cluster.members.slice()
                    .sort((a, b) => b.priority - a.priority)
                    .map(p => p.city.name);
                const label = names.length > 6
                    ? `${names.slice(0, 6).join('、')} 等 ${names.length} 座城市`
                    : names.join('、');
                const hasNearest = nearestId && cluster.members.some(p => p.city.id === nearestId);
                return `<button type="button" class="map-marker map-cluster-marker${hasNearest ? ' is-nearest' : ''}" data-cluster-idx="${item.clusterIdx}" aria-label="放大查看 ${cluster.members.length} 座城市：${escHtml(label)}"><span class="map-cluster-count">${cluster.members.length}</span></button>`;
            }
            const p = item.point;
            const styleColor = p.color ? ` style="--marker-color:${p.color}"` : '';
            const isNearest = nearestId && p.city.id === nearestId;
            return `<button type="button" class="map-marker map-city-marker${isNearest ? ' is-nearest' : ''}" data-city-id="${escHtml(p.city.id)}" aria-label="进入 ${escHtml(p.city.name)} 线路图"${styleColor}><span class="map-marker-dot"></span><span class="map-marker-label">${escHtml(p.city.name)}</span></button>`;
        }).join('');

        const buttons = state.markersLayer.querySelectorAll('.map-marker');
        state.markerItems = domItems.map((item, i) => ({
            kind: item.kind,
            el: buttons[i],
            cx: item.kind === 'cluster' ? item.cluster.cx : item.point.x,
            cy: item.kind === 'cluster' ? item.cluster.cy : item.point.y,
            point: item.kind === 'city' ? item.point : null
        }));

        positionMarkers();
        applyLabelLayout(layout, reserved, bounds);
        updateEdgeIndicators(reserved, bounds);
    }

    // ---------------------------------------------------------------
    // 提示卡片
    // ---------------------------------------------------------------
    function clearTooltipTimer() {
        if (state.tooltipHideTimer) {
            clearTimeout(state.tooltipHideTimer);
            state.tooltipHideTimer = 0;
        }
    }

    function cancelLongPress() {
        if (state.longPress && state.longPress.timer) clearTimeout(state.longPress.timer);
        state.longPress = null;
    }

    function hideTooltip() {
        clearTooltipTimer();
        state.tooltipAnchor = null;
        if (state.tooltip) {
            state.tooltip.hidden = true;
            state.tooltip.classList.remove('has-linked-tip');
        }
    }

    function scheduleHideTooltip() {
        clearTooltipTimer();
        state.tooltipHideTimer = setTimeout(() => {
            state.tooltipHideTimer = 0;
            hideTooltip();
        }, 220);
    }

    function enterCityById(cityId) {
        if (!cityId) return;
        if (typeof window.enterCity === 'function') {
            window.enterCity(cityId);
        } else {
            window.location.href = './main.html?city=' + encodeURIComponent(cityId);
        }
    }

    function getLinkedCities(point) {
        if (!point || !point.city) return [];
        const ids = [];
        const pushId = (id) => { if (id && id !== point.city.id && !ids.includes(id)) ids.push(id); };
        if (Array.isArray(point.city.mapLinked)) point.city.mapLinked.forEach(pushId);
        (state.cities || []).forEach(c => {
            if (c && Array.isArray(c.mapLinked) && c.mapLinked.includes(point.city.id)) pushId(c.id);
        });
        const dataTool = window.PortalData || {};
        const getStationCount = typeof dataTool.getCityStationCount === 'function'
            ? (city) => dataTool.getCityStationCount(city)
            : (city) => (typeof city.stationCount === 'number' ? city.stationCount : 0);
        return ids.map(id => {
            if (state.pointById && state.pointById.get(id)) return state.pointById.get(id);
            const city = (state.cities || []).find(c => c && c.id === id);
            if (!city) return null;
            return {
                city,
                color: safeCssColor(city.themeColor),
                stationCount: getStationCount(city),
                statusMeta: getStatusMeta(city)
            };
        }).filter(Boolean);
    }

    function startLongPress(pointerId, clientX, clientY, targetCityId, suppressClickCityId) {
        cancelLongPress();
        const lp = {
            pointerId,
            startX: clientX,
            startY: clientY,
            targetCityId,
            timer: 0
        };
        lp.timer = setTimeout(() => {
            if (state.longPress !== lp) return;
            state.longPress = null;
            state.longPressSuppressUntil = Date.now() + 600;
            state.longPressSuppressCityId = suppressClickCityId || '';
            hideTooltip();
            enterCityById(lp.targetCityId);
        }, 550);
        state.longPress = lp;
    }

    function positionTooltip(x, y) {
        const tip = state.tooltip;
        if (!tip || tip.hidden) return;
        const layout = computeLayout();
        const bounds = getVisibleBounds(layout);
        const tw = tip.offsetWidth;
        const th = tip.offsetHeight;
        const pad = 8;
        let left = x - tw / 2;
        let top = y - th - 16;
        if (top < bounds.top + pad) top = y + 18;
        if (top + th > bounds.bottom - pad) top = Math.max(bounds.top + pad, bounds.bottom - pad - th);
        left = clamp(left, bounds.left + pad, Math.max(bounds.left + pad, bounds.right - pad - tw));
        tip.style.left = `${left}px`;
        tip.style.top = `${top}px`;
    }

    function cityTooltipHtml(p) {
        const status = p.statusMeta;
        const dotStyle = p.color ? ` style="background:${p.color}"` : '';
        return `
            <div class="portal-map-tip-head">
                <span class="portal-map-tip-dot"${dotStyle}></span>
                <span class="portal-map-tip-name">${escHtml(p.city.name)}</span>
                <span class="portal-map-tip-code">${escHtml(String(p.city.id || '').toUpperCase())}</span>
            </div>
            <div class="portal-map-tip-meta">
                <span class="badge ${status.cls}"><cgo-icon name="${status.icon}" size="11"></cgo-icon><span>${status.text}</span></span>
                <span class="portal-map-tip-stations"><cgo-icon name="train" size="11"></cgo-icon><span>${p.stationCount ? `${escHtml(p.stationCount)} 站` : '站数待更新'}</span></span>
            </div>
            ${p.city.description ? `<div class="portal-map-tip-desc">${escHtml(p.city.description)}</div>` : ''}
            <div class="portal-map-tip-hint"><cgo-icon name="arrow-right" size="11"></cgo-icon><span>点击进入线路图</span></div>
        `;
    }

    function linkedCityTooltipHtml(p) {
        const inner = cityTooltipHtml(p).replace('点击进入线路图', '长按进入线路图');
        return `<div class="portal-map-tip-linked" data-tip-longpress="${escHtml(p.city.id)}">${inner}</div>`;
    }

    function showTooltipForMarker(el) {
        if (!el || !state.tooltip) return;
        clearTooltipTimer();
        const cityId = el.dataset ? el.dataset.cityId : '';
        if (cityId) {
            const p = state.pointById.get(cityId);
            if (!p) return;
            const linked = getLinkedCities(p);
            state.tooltip.classList.toggle('has-linked-tip', linked.length > 0);
            state.tooltip.innerHTML = cityTooltipHtml(p) + linked.map(linkedCityTooltipHtml).join('');
            state.tooltip.hidden = false;
            state.tooltipAnchor = el;
            positionTooltip(el._sx || 0, el._sy || 0);
            return;
        }
        state.tooltip.classList.remove('has-linked-tip');
        state.tooltipAnchor = el;
        const clusterIdx = Number(el.dataset ? el.dataset.clusterIdx : NaN);
        const cluster = Number.isInteger(clusterIdx) ? state.clusters[clusterIdx] : null;
        if (!cluster) return;
        const names = cluster.members.slice()
            .sort((a, b) => b.priority - a.priority)
            .map(p => p.city.name);
        const label = names.length > 6
            ? `${names.slice(0, 6).join('、')} 等 ${names.length} 座城市`
            : names.join('、');
        state.tooltip.innerHTML = `
            <div class="portal-map-tip-head"><span class="portal-map-tip-name">${escHtml(label)}</span></div>
            <div class="portal-map-tip-hint"><cgo-icon name="add" size="11"></cgo-icon><span>点击放大查看</span></div>
        `;
        state.tooltip.hidden = false;
        positionTooltip(el._sx || 0, el._sy || 0);
    }

    function showTooltipForEdge(el) {
        if (!el || !state.tooltip) return;
        state.tooltip.classList.remove('has-linked-tip');
        state.tooltipAnchor = el;
        const cityId = el.dataset ? el.dataset.cityId : '';
        if (cityId) {
            const p = state.pointById.get(cityId);
            if (!p) return;
            state.tooltip.innerHTML = cityTooltipHtml(p);
            state.tooltip.hidden = false;
            positionTooltip(el._sx || 0, el._sy || 0);
            return;
        }
        const groupIdx = Number(el.dataset ? el.dataset.edgeGroup : NaN);
        const group = Number.isInteger(groupIdx) ? state.edgeGroups[groupIdx] : null;
        if (!group) return;
        const names = group.members.slice()
            .sort((a, b) => b.point.priority - a.point.priority)
            .map(m => m.point.city.name);
        const label = names.length > 8
            ? `${names.slice(0, 8).join('、')} 等 ${names.length} 座城市`
            : names.join('、');
        state.tooltip.innerHTML = `
            <div class="portal-map-tip-head"><span class="portal-map-tip-name">${escHtml(label)}</span></div>
            <div class="portal-map-tip-hint"><cgo-icon name="location" size="11"></cgo-icon><span>视野外城市 · 点击定位查看</span></div>
        `;
        state.tooltip.hidden = false;
        positionTooltip(el._sx || 0, el._sy || 0);
    }

    // ---------------------------------------------------------------
    // 搜索与定位
    // ---------------------------------------------------------------
    function fitToPoints(points, minWidth = 140) {
        if (!points || !points.length || !state.map) return;
        const { sw, sh } = getStageSize();
        if (!sw || !sh) return;
        const aspect = sw / sh;
        let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
        points.forEach(p => {
            minX = Math.min(minX, p.x);
            maxX = Math.max(maxX, p.x);
            minY = Math.min(minY, p.y);
            maxY = Math.max(maxY, p.y);
        });
        const spanW = Math.max(maxX - minX, 12);
        const spanH = Math.max(maxY - minY, 12);
        const limits = getViewLimits(sw, sh);
        let targetW = Math.max(spanW * 2.2, spanH * 2.2 * aspect, minWidth);
        targetW = clamp(targetW, limits.minWidth, limits.maxWidth);
        const targetH = targetW / aspect;
        const cx = (minX + maxX) / 2;
        const cy = (minY + maxY) / 2;
        hideTooltip();
        setView({ x: cx - targetW / 2, y: cy - targetH / 2, w: targetW, h: targetH }, { recluster: true });
    }

    function locateMatches() {
        const matches = state.points.filter(p => !state.query || p.searchKeys.includes(state.query));
        fitToPoints(matches);
    }

    // ---------------------------------------------------------------
    // 地图定位：显示本人位置与最近城市
    // ---------------------------------------------------------------
    function positionUserMarker() {
        const marker = state.userMarker;
        if (!marker) return;
        if (!state.userLocation) {
            marker.hidden = true;
            return;
        }
        const layout = computeLayout();
        if (!layout.sw || !layout.sh) return;
        const sp = mapToStage(state.userLocation.x, state.userLocation.y, layout);
        marker.hidden = false;
        marker.style.transform = `translate(${sp.x}px, ${sp.y}px)`;
    }

    function showToast(message, type = 'info', duration = 2800) {
        if (window.CGO && typeof window.CGO.showToast === 'function') {
            window.CGO.showToast(message, type, duration);
        } else {
            console.log(`[CGoUI Toast (${type})]:`, message);
        }
    }

    function formatLat(lat) {
        return `${lat >= 0 ? '北纬' : '南纬'} ${Math.abs(lat).toFixed(4)}°`;
    }

    function formatLng(lng) {
        return `${lng >= 0 ? '东经' : '西经'} ${Math.abs(lng).toFixed(4)}°`;
    }

    function distanceKm(lat1, lng1, lat2, lng2) {
        const dataTool = window.PortalData || {};
        if (typeof dataTool.calculateDistanceKm === 'function') {
            return dataTool.calculateDistanceKm(lat1, lng1, lat2, lng2);
        }
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lng2 - lng1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    function findNearestCity(lat, lng) {
        let best = null;
        (state.points || []).forEach(point => {
            if (!Number.isFinite(point.lat) || !Number.isFinite(point.lng)) return;
            const km = distanceKm(lat, lng, point.lat, point.lng);
            if (!Number.isFinite(km)) return;
            if (!best || km < best.distanceKm) best = { point, distanceKm: km };
        });
        return best;
    }

    function formatGeoDistance(km) {
        const dataTool = window.PortalData || {};
        if (typeof dataTool.formatDistance === 'function') return dataTool.formatDistance(km);
        if (!Number.isFinite(km)) return '距离未知';
        return km < 1 ? `${Math.round(km * 1000)} m` : `${Math.round(km)} km`;
    }

    function updateLocateButtonState() {
        const btn = state.locateBtn;
        if (!btn) return;
        btn.disabled = !!state.geoLoading;
        btn.classList.toggle('is-loading', !!state.geoLoading);
        btn.setAttribute('aria-busy', state.geoLoading ? 'true' : 'false');
    }

    function setGeoCardBody(html) {
        if (state.geoBody) state.geoBody.innerHTML = html;
        if (state.geoCard) state.geoCard.hidden = false;
    }

    function renderGeoCardLoading() {
        setGeoCardBody(`<div class="portal-map-geo-loading"><cgo-icon name="loading" size="13"></cgo-icon><span>正在获取当前位置...</span></div>`);
    }

    function renderGeoCardError(message) {
        setGeoCardBody(`<div class="portal-map-geo-error"><cgo-icon name="warning" size="13"></cgo-icon><span>${escHtml(message)}</span></div>`);
    }

    function renderGeoCardSuccess() {
        const loc = state.userLocation;
        const nearest = state.nearestCity;
        if (!loc) return;
        const nearestHtml = nearest
            ? `<div class="portal-map-geo-nearest">
                    <span>最近城市</span>
                    <button type="button" class="portal-map-geo-city" data-geo-city="${escHtml(nearest.point.city.id)}" title="进入 ${escHtml(nearest.point.city.name)} 线路图">${escHtml(nearest.point.city.name)}</button>
                    <span class="portal-map-geo-dist">约 ${escHtml(formatGeoDistance(nearest.distanceKm))}</span>
                </div>`
            : `<div class="portal-map-geo-nearest"><span>附近暂无已收录城市</span></div>`;
        setGeoCardBody(`
            <div class="portal-map-geo-coords">${escHtml(formatLat(loc.lat))} · ${escHtml(formatLng(loc.lng))}</div>
            ${nearestHtml}
        `);
    }

    function clearLocation() {
        state.geoRequestId++;
        state.geoLoading = false;
        updateLocateButtonState();
        state.userLocation = null;
        state.nearestCity = null;
        state.nearestCityId = '';
        if (state.userMarker) state.userMarker.hidden = true;
        if (state.geoCard) state.geoCard.hidden = true;
        if (state.active) rebuildMarkers();
    }

    function locateUser(options) {
        const auto = !!(options && options.auto);
        if (state.geoLoading) return;
        if (!navigator.geolocation) {
            if (auto) return;
            const msg = '您的浏览器不支持地理位置定位服务。';
            renderGeoCardError(msg);
            showToast(msg, 'warning');
            return;
        }
        state.geoLoading = true;
        const token = ++state.geoRequestId;
        updateLocateButtonState();
        if (!auto) renderGeoCardLoading();
        navigator.geolocation.getCurrentPosition(
            (pos) => {
                if (token !== state.geoRequestId) return;
                state.geoLoading = false;
                updateLocateButtonState();
                const lat = pos.coords.latitude;
                const lng = pos.coords.longitude;
                const projected = projectPoint(lng, lat, state.map);
                state.userLocation = { lat, lng, x: projected.x, y: projected.y };
                state.nearestCity = findNearestCity(lat, lng);
                state.nearestCityId = state.nearestCity ? state.nearestCity.point.city.id : '';
                // 定位后清除搜索过滤，确保最近城市与定位点同屏可见
                if (state.query) {
                    state.query = '';
                    if (state.searchInput) state.searchInput.value = '';
                    if (state.searchClear) state.searchClear.style.display = 'none';
                    if (state.toolbar) state.toolbar.classList.remove('has-query');
                }
                renderGeoCardSuccess();
                positionUserMarker();
                if (state.nearestCity) {
                    fitToPoints([
                        { x: projected.x, y: projected.y },
                        state.nearestCity.point
                    ], 100);
                } else {
                    const { sw, sh } = getStageSize();
                    if (sw && sh) {
                        const limits = getViewLimits(sw, sh);
                        const w = clamp(state.map.width / 8, limits.minWidth, limits.maxWidth);
                        const h = w / limits.aspect;
                        hideTooltip();
                        setView({ x: projected.x - w / 2, y: projected.y - h / 2, w, h }, { recluster: true });
                    }
                }
            },
            (err) => {
                if (token !== state.geoRequestId) return;
                state.geoLoading = false;
                updateLocateButtonState();
                if (auto) return;
                let msg = '无法获取当前位置，请检查浏览器的位置权限设置。';
                if (err && err.code === 1) msg = '您已拒绝位置权限。请在浏览器设置中允许位置访问后重试。';
                else if (err && err.code === 2) msg = '网络定位失败，暂时无法确定当前位置信息。';
                else if (err && err.code === 3) msg = '获取位置超时，请检查网络连接后重试。';
                renderGeoCardError(msg);
                showToast(msg, 'warning');
            },
            { timeout: 10000, enableHighAccuracy: false, maximumAge: 300000 }
        );
    }

    function maybeAutoLocate() {
        if (state.autoLocateChecked || state.userLocation || state.geoLoading) return;
        if (!navigator.geolocation) {
            state.autoLocateChecked = true;
            return;
        }
        const permissions = navigator.permissions;
        if (!permissions || typeof permissions.query !== 'function') {
            state.autoLocateChecked = true;
            return;
        }
        state.autoLocateChecked = true;
        permissions.query({ name: 'geolocation' }).then(result => {
            if (result && result.state === 'granted' && !state.userLocation && !state.geoLoading) {
                locateUser({ auto: true });
            }
        }).catch(() => {
            /* 不支持 Permissions API 或查询失败时保持默认视图，等待用户手动点击定位 */
        });
    }

    function setQuery(rawValue) {
        const q = String(rawValue || '').trim().toLowerCase();
        state.query = q;
        if (state.searchClear) state.searchClear.style.display = q ? 'flex' : 'none';
        rebuildMarkers();
    }

    function setSearchOpen(open, options) {
        const next = Boolean(open);
        const changed = state.searchOpen !== next;
        state.searchOpen = next;
        document.documentElement.classList.toggle('portal-map-search-open', next);
        if (state.searchToggle) {
            state.searchToggle.setAttribute('aria-expanded', next ? 'true' : 'false');
        }
        if (state.active) {
            syncOverlayPositions();
            if (changed) scheduleRebuild();
        }
        if (next && options && options.focus && state.searchInput) {
            requestAnimationFrame(() => {
                if (state.searchOpen && state.searchInput) state.searchInput.focus();
            });
        } else if (!next && options && options.returnFocus && state.searchToggle) {
            requestAnimationFrame(() => {
                if (!state.searchOpen && state.searchToggle) state.searchToggle.focus();
            });
        }
    }

    function clearSearch(options) {
        if (state.searchInput) state.searchInput.value = '';
        setQuery('');
        const keepFocus = !options || options.focus !== false;
        if (keepFocus && state.searchInput) state.searchInput.focus();
    }

    // ---------------------------------------------------------------
    // 指针 / 触控 / 键盘交互
    // ---------------------------------------------------------------
    function startPinch() {
        const pts = [...state.pointers.values()];
        if (pts.length < 2) return;
        const rect = state.stage.getBoundingClientRect();
        const midSx = (pts[0].x + pts[1].x) / 2 - rect.left;
        const midSy = (pts[0].y + pts[1].y) / 2 - rect.top;
        const layout = computeLayout();
        const mapPt = stageToMap(midSx, midSy, layout);
        state.pinch = {
            startDist: Math.max(1, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y)),
            startW: state.view.w,
            mapPt
        };
        hideTooltip();
    }

    function onPointerDown(e) {
        if (!state.active) return;
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        if (e.target.closest && e.target.closest('.map-marker, .map-edge-chip, .portal-map-controls, .portal-map-tooltip, .portal-map-geo-card')) return;
        state.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        try { state.stage.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        if (state.pointers.size === 1) {
            state.drag = { id: e.pointerId, lastX: e.clientX, lastY: e.clientY };
            state.pinch = null;
            state.stage.classList.add('dragging');
            hideTooltip();
        } else if (state.pointers.size === 2) {
            state.drag = null;
            startPinch();
        }
    }

    function applyPointerFrame() {
        if (!state.active) return;
        if (state.pointers.size >= 2 && state.pinch) {
            const pts = [...state.pointers.values()];
            const rect = state.stage.getBoundingClientRect();
            const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
            const midSx = (pts[0].x + pts[1].x) / 2 - rect.left;
            const midSy = (pts[0].y + pts[1].y) / 2 - rect.top;
            const factor = dist / state.pinch.startDist;
            const sw = state.stage.clientWidth;
            const sh = state.stage.clientHeight;
            const limits = getViewLimits(sw, sh);
            const newW = clamp(state.pinch.startW / factor, limits.minWidth, limits.maxWidth);
            const newH = newW / limits.aspect;
            const scale = sw / newW || 1;
            const view = {
                x: state.pinch.mapPt.x - midSx / scale,
                y: state.pinch.mapPt.y - midSy / scale,
                w: newW,
                h: newH
            };
            setView(view, { recluster: true });
            return;
        }
        if (state.drag) {
            const pointer = state.pointers.get(state.drag.id);
            if (!pointer) return;
            const dx = pointer.x - state.drag.lastX;
            const dy = pointer.y - state.drag.lastY;
            if (!dx && !dy) return;
            state.drag.lastX = pointer.x;
            state.drag.lastY = pointer.y;
            const layout = computeLayout();
            if (!layout.scale) return;
            const cur = state.view;
            setView({
                x: cur.x - dx / layout.scale,
                y: cur.y - dy / layout.scale,
                w: cur.w,
                h: cur.h
            }, { recluster: false });
        }
    }

    function schedulePointerFrame() {
        if (state.panRafId) return;
        state.panRafId = requestAnimationFrame(() => {
            state.panRafId = 0;
            applyPointerFrame();
        });
    }

    function onPointerMove(e) {
        if (!state.pointers.has(e.pointerId)) return;
        state.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (state.pointers.size >= 2 && state.pinch) {
            schedulePointerFrame();
            return;
        }
        if (state.drag && state.drag.id === e.pointerId) {
            schedulePointerFrame();
        }
    }

    function onPointerUp(e) {
        if (!state.pointers.has(e.pointerId)) return;
        state.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (state.panRafId) {
            cancelAnimationFrame(state.panRafId);
            state.panRafId = 0;
        }
        applyPointerFrame();
        state.pointers.delete(e.pointerId);
        try { state.stage.releasePointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        if (state.pointers.size === 0) {
            state.drag = null;
            state.pinch = null;
            state.stage.classList.remove('dragging');
            if (state.rafId) {
                cancelAnimationFrame(state.rafId);
                state.rafId = 0;
            }
            rebuildMarkers();
        } else if (state.pointers.size === 1) {
            state.pinch = null;
            const entry = [...state.pointers.entries()][0];
            state.drag = { id: entry[0], lastX: entry[1].x, lastY: entry[1].y };
        }
    }

    function onStageKeyDown(e) {
        if (!state.active) return;
        const layout = computeLayout();
        if (!layout.sw || !layout.sh) return;
        if (e.key === '+' || e.key === '=') {
            e.preventDefault();
            zoomAt(1.6, layout.sw / 2, layout.sh / 2);
        } else if (e.key === '-' || e.key === '_') {
            e.preventDefault();
            zoomAt(1 / 1.6, layout.sw / 2, layout.sh / 2);
        } else if (e.key === '0') {
            e.preventDefault();
            resetView();
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            const step = 60 / (layout.scale || 1);
            const cur = state.view;
            const dx = e.key === 'ArrowLeft' ? -step : e.key === 'ArrowRight' ? step : 0;
            const dy = e.key === 'ArrowUp' ? -step : e.key === 'ArrowDown' ? step : 0;
            setView({ x: cur.x + dx, y: cur.y + dy, w: cur.w, h: cur.h }, { recluster: false });
        }
    }

    function scheduleRebuild() {
        if (!state.active || state.rafId) return;
        state.rafId = requestAnimationFrame(() => {
            state.rafId = 0;
            if (state.active && state.stage && state.stage.clientWidth > 0) {
                syncOverlayPositions();
                ensureViewAspect();
                rebuildMarkers();
            }
        });
    }

    // ---------------------------------------------------------------
    // DOM 构建与事件绑定
    // ---------------------------------------------------------------
    function buildGraticule(map) {
        const parts = [];
        const cutLng = Number.isFinite(map.cutLng) ? map.cutLng : -180;
        for (let lng = -180; lng < 180; lng += 30) {
            const wrapped = ((lng - cutLng) % 360 + 360) % 360;
            const x = wrapped / 360 * map.width;
            if (x <= 0.5 || x >= map.width - 0.5) continue;
            parts.push(`M${x.toFixed(1)} 0V${map.height}`);
        }
        const yTop = mercY(map.maxLat);
        const yBottom = mercY(map.minLat);
        [60, 30, 0, -30].forEach(lat => {
            const y = (yTop - mercY(lat)) / (yTop - yBottom) * map.height;
            if (y > 0 && y < map.height) parts.push(`M0 ${y.toFixed(1)}H${map.width}`);
        });
        return `<path d="${parts.join('')}"></path>`;
    }

    function bindEvents() {
        const stage = state.stage;
        const container = state.container;

        container.querySelectorAll('[data-map-action]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                const action = btn.dataset.mapAction;
                if (action === 'reset') {
                    resetView();
                } else if (action === 'zoom-in') {
                    zoomAt(1.6, stage.clientWidth / 2, stage.clientHeight / 2);
                } else if (action === 'zoom-out') {
                    zoomAt(1 / 1.6, stage.clientWidth / 2, stage.clientHeight / 2);
                } else if (action === 'locate') {
                    locateUser();
                }
            });
        });

        if (state.searchToggle) {
            state.searchToggle.addEventListener('click', (e) => {
                e.preventDefault();
                setSearchOpen(true, { focus: true });
            });
        }
        if (state.searchClose) {
            state.searchClose.addEventListener('click', (e) => {
                e.preventDefault();
                if (state.query) clearSearch({ focus: false });
                setSearchOpen(false, { returnFocus: true });
            });
        }
        if (state.searchInput) {
            state.searchInput.addEventListener('input', () => setQuery(state.searchInput.value));
            state.searchInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    locateMatches();
                    if (isFullScreenMapMode()) state.searchInput.blur();
                } else if (e.key === 'Escape') {
                    e.preventDefault();
                    if (state.query) {
                        clearSearch();
                    } else if (isFullScreenMapMode() && state.searchOpen) {
                        setSearchOpen(false, { returnFocus: true });
                    }
                }
            });
        }
        if (state.searchClear) {
            state.searchClear.addEventListener('click', () => {
                clearSearch();
            });
        }
        if (state.geoCard) {
            state.geoCard.addEventListener('click', (e) => {
                const closeBtn = e.target.closest ? e.target.closest('[data-geo-close]') : null;
                if (closeBtn) {
                    e.preventDefault();
                    clearLocation();
                    return;
                }
                const cityBtn = e.target.closest ? e.target.closest('[data-geo-city]') : null;
                if (cityBtn) {
                    e.preventDefault();
                    const cityId = cityBtn.dataset.geoCity;
                    if (!cityId) return;
                    if (typeof window.enterCity === 'function') {
                        window.enterCity(cityId);
                    } else {
                        window.location.href = './main.html?city=' + encodeURIComponent(cityId);
                    }
                }
            });
        }

        const layer = state.markersLayer;
        layer.addEventListener('pointerdown', (e) => {
            if (e.pointerType === 'mouse' && e.button !== 0) return;
            const el = e.target.closest ? e.target.closest('.map-marker') : null;
            if (!el || !el.dataset.cityId) return;
            const p = state.pointById ? state.pointById.get(el.dataset.cityId) : null;
            const linked = getLinkedCities(p);
            if (!linked.length) return;
            startLongPress(e.pointerId, e.clientX, e.clientY, linked[0].city.id, el.dataset.cityId);
        });
        window.addEventListener('pointermove', (e) => {
            const lp = state.longPress;
            if (!lp || lp.pointerId !== e.pointerId) return;
            if (Math.hypot(e.clientX - lp.startX, e.clientY - lp.startY) > 10) cancelLongPress();
        });
        window.addEventListener('pointerup', cancelLongPress);
        window.addEventListener('pointercancel', cancelLongPress);

        layer.addEventListener('contextmenu', (e) => {
            const el = e.target.closest ? e.target.closest('.map-marker') : null;
            if (!el || !el.dataset.cityId) return;
            const p = state.pointById ? state.pointById.get(el.dataset.cityId) : null;
            if (getLinkedCities(p).length) e.preventDefault();
        });

        layer.addEventListener('click', (e) => {
            const el = e.target.closest ? e.target.closest('.map-marker') : null;
            if (!el) return;
            e.preventDefault();
            const cityId = el.dataset.cityId;
            if (cityId) {
                if (Date.now() < state.longPressSuppressUntil && state.longPressSuppressCityId === cityId) {
                    state.longPressSuppressUntil = 0;
                    state.longPressSuppressCityId = '';
                    return;
                }
                enterCityById(cityId);
                return;
            }
            const clusterIdx = Number(el.dataset.clusterIdx);
            const cluster = Number.isInteger(clusterIdx) ? state.clusters[clusterIdx] : null;
            if (cluster) {
                const layout = computeLayout();
                const sp = mapToStage(cluster.cx, cluster.cy, layout);
                zoomAt(2.4, sp.x, sp.y);
            }
        });

        const onHover = (e) => {
            const el = e.target.closest ? e.target.closest('.map-marker') : null;
            if (el) showTooltipForMarker(el);
        };
        layer.addEventListener('pointerover', onHover);
        layer.addEventListener('pointerout', (e) => {
            const el = e.target.closest ? e.target.closest('.map-marker') : null;
            if (!el) return;
            if (e.relatedTarget && (el.contains(e.relatedTarget) || (state.tooltip && state.tooltip.contains(e.relatedTarget)))) return;
            if (state.tooltip && state.tooltip.classList.contains('has-linked-tip')) scheduleHideTooltip();
            else hideTooltip();
        });

        if (state.tooltip) {
            state.tooltip.addEventListener('pointerenter', clearTooltipTimer);
            state.tooltip.addEventListener('pointerleave', (e) => {
                if (state.tooltipAnchor && e.relatedTarget && state.tooltipAnchor.contains(e.relatedTarget)) return;
                scheduleHideTooltip();
            });
            state.tooltip.addEventListener('contextmenu', (e) => {
                if (e.target.closest && e.target.closest('[data-tip-longpress]')) e.preventDefault();
            });
            state.tooltip.addEventListener('pointerdown', (e) => {
                if (e.pointerType === 'mouse' && e.button !== 0) return;
                const block = e.target.closest ? e.target.closest('[data-tip-longpress]') : null;
                if (!block) return;
                e.preventDefault();
                startLongPress(e.pointerId, e.clientX, e.clientY, block.dataset.tipLongpress, '');
            });
        }
        layer.addEventListener('focusin', onHover);
        layer.addEventListener('focusout', (e) => {
            const el = e.target.closest ? e.target.closest('.map-marker') : null;
            if (!el) return;
            if (e.relatedTarget && el.contains(e.relatedTarget)) return;
            hideTooltip();
        });

        const edgeLayer = state.edgeLayer;
        if (edgeLayer) {
            edgeLayer.addEventListener('click', (e) => {
                const el = e.target.closest ? e.target.closest('.map-edge-chip') : null;
                if (!el) return;
                e.preventDefault();
                const cityId = el.dataset.cityId;
                if (cityId) {
                    if (typeof window.enterCity === 'function') {
                        window.enterCity(cityId);
                    } else {
                        window.location.href = './main.html?city=' + encodeURIComponent(cityId);
                    }
                    return;
                }
                const groupIdx = Number(el.dataset.edgeGroup);
                const group = Number.isInteger(groupIdx) ? state.edgeGroups[groupIdx] : null;
                if (group) {
                    fitToPoints(group.members.map(m => m.point));
                }
            });
            const onEdgeHover = (e) => {
                const el = e.target.closest ? e.target.closest('.map-edge-chip') : null;
                if (el) showTooltipForEdge(el);
            };
            edgeLayer.addEventListener('pointerover', onEdgeHover);
            edgeLayer.addEventListener('pointerout', (e) => {
                const el = e.target.closest ? e.target.closest('.map-edge-chip') : null;
                if (!el) return;
                if (e.relatedTarget && el.contains(e.relatedTarget)) return;
                hideTooltip();
            });
            edgeLayer.addEventListener('focusin', onEdgeHover);
            edgeLayer.addEventListener('focusout', (e) => {
                const el = e.target.closest ? e.target.closest('.map-edge-chip') : null;
                if (!el) return;
                if (e.relatedTarget && el.contains(e.relatedTarget)) return;
                hideTooltip();
            });
        }

        stage.addEventListener('wheel', (e) => {
            e.preventDefault();
            const rect = stage.getBoundingClientRect();
            const sx = e.clientX - rect.left;
            const sy = e.clientY - rect.top;
            const delta = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
            const factor = Math.exp(-clamp(delta, -240, 240) * 0.0018);
            zoomAt(factor, sx, sy);
        }, { passive: false });

        stage.addEventListener('pointerdown', onPointerDown);
        stage.addEventListener('pointermove', onPointerMove);
        stage.addEventListener('pointerup', onPointerUp);
        stage.addEventListener('pointercancel', onPointerUp);

        stage.addEventListener('dblclick', (e) => {
            if (e.target.closest && e.target.closest('.map-marker, .map-edge-chip, .portal-map-controls, .portal-map-geo-card')) return;
            const rect = stage.getBoundingClientRect();
            zoomAt(1.8, e.clientX - rect.left, e.clientY - rect.top);
        });

        stage.addEventListener('keydown', onStageKeyDown);

        window.addEventListener('resize', scheduleRebuild);
        window.addEventListener('orientationchange', scheduleRebuild);
        window.addEventListener('cgo:viewport-settled', scheduleRebuild);
        if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
            window.visualViewport.addEventListener('resize', scheduleRebuild);
        }
        if (typeof ResizeObserver === 'function') {
            state.resizeObserver = new ResizeObserver(scheduleRebuild);
            state.resizeObserver.observe(stage);
            const pillEl = document.querySelector('.section-headline .tab-pill-group');
            if (pillEl) state.resizeObserver.observe(pillEl);
        }
        if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
            document.fonts.ready.then(() => { if (state.active) syncOverlayPositions(); }).catch(() => {});
        }
    }

    function buildDom(container) {
        const map = state.map;
        container.innerHTML = `
            <div class="portal-map-shell">
                <div class="portal-map-toolbar" id="portal-map-toolbar">
                    <div class="portal-map-info">
                        <cgo-icon name="world" size="15"></cgo-icon>
                        <span id="portal-map-status">地图展示已收录城市</span>
                    </div>
                    <div class="portal-map-search-row">
                        <button type="button" class="portal-map-search-toggle" id="portal-map-search-toggle" title="查找城市" aria-label="查找城市" aria-expanded="false" aria-controls="portal-map-search-input">
                            <cgo-icon name="search" size="16"></cgo-icon>
                        </button>
                        <div class="search-input-wrapper alpha-search-box portal-map-search">
                            <span class="search-icon"><cgo-icon name="search" size="14"></cgo-icon></span>
                            <input type="text" id="portal-map-search-input" class="form-control" placeholder="查找城市 / 拼音" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-label="在世界地图中查找城市">
                            <button type="button" class="search-clear-btn" id="portal-map-search-clear" title="清空搜索" style="display: none;" aria-label="清空搜索">
                                <cgo-icon name="close" size="14"></cgo-icon>
                            </button>
                        </div>
                        <button type="button" class="portal-map-search-close" id="portal-map-search-close" title="关闭搜索" aria-label="关闭搜索">
                            <cgo-icon name="close" size="15"></cgo-icon>
                        </button>
                    </div>
                </div>
                <div class="portal-map-stage" id="portal-map-stage" tabindex="0" role="application" aria-label="墨卡托投影世界地图，展示已收录城市；方向键平移，加减号缩放">
                    <div class="portal-map-safe-probe" id="portal-map-safe-probe" aria-hidden="true"></div>
                    <svg class="portal-map-svg" id="portal-map-svg" viewBox="0 0 ${map.width} ${map.height}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">
                        <defs>
                            <clipPath id="portal-map-clip"><rect x="0" y="0" width="${map.width}" height="${map.height}"></rect></clipPath>
                            <clipPath id="portal-map-land-clip"><path d="${map.land}" clip-rule="evenodd"></path></clipPath>
                        </defs>
                        <g clip-path="url(#portal-map-clip)">
                            <g class="map-graticule" id="portal-map-graticule">${buildGraticule(map)}</g>
                            <path class="map-land" d="${map.land}" fill-rule="evenodd"></path>
                            <path class="map-borders" d="${map.borders}"></path>
                            <path class="map-admin map-admin1" id="portal-map-admin1" d="" clip-path="url(#portal-map-land-clip)" style="display: none;"></path>
                        </g>
                    </svg>
                    <div class="portal-map-markers" id="portal-map-markers"></div>
                    <div class="portal-map-edges" id="portal-map-edges"></div>
                    <div class="portal-map-user" id="portal-map-user" hidden aria-hidden="true">
                        <span class="portal-map-user-pulse"></span>
                        <span class="portal-map-user-dot"></span>
                        <span class="portal-map-user-label">我的位置</span>
                    </div>
                    <div class="portal-map-geo-card" id="portal-map-geo-card" hidden>
                        <div class="portal-map-geo-head">
                            <cgo-icon name="location" size="14"></cgo-icon>
                            <span class="portal-map-geo-title">我的位置</span>
                            <button type="button" class="portal-map-geo-close" data-geo-close title="清除定位结果" aria-label="清除定位结果">
                                <cgo-icon name="close" size="12"></cgo-icon>
                            </button>
                        </div>
                        <div class="portal-map-geo-body" id="portal-map-geo-body"></div>
                    </div>
                    <div class="portal-map-tooltip" id="portal-map-tooltip" role="tooltip" hidden></div>
                    <div class="portal-map-controls" role="group" aria-label="地图定位与缩放控制">
                        <button type="button" class="portal-map-ctrl" data-map-action="zoom-in" title="放大" aria-label="放大地图"><cgo-icon name="add" size="16"></cgo-icon></button>
                        <button type="button" class="portal-map-ctrl" data-map-action="zoom-out" title="缩小" aria-label="缩小地图"><cgo-icon name="zoom-out" size="16"></cgo-icon></button>
                        <button type="button" class="portal-map-ctrl" data-map-action="reset" title="回到中国中心视图" aria-label="回到中国中心视图"><cgo-icon name="refresh" size="15"></cgo-icon></button>
                        <button type="button" class="portal-map-ctrl" data-map-action="locate" title="定位我的位置" aria-label="定位我的位置"><cgo-icon name="location" size="15"></cgo-icon></button>
                    </div>
                    <div class="portal-map-hint"><cgo-icon name="info" size="12"></cgo-icon><span>滚轮缩放 · 拖拽平移 · 放大显示省/州界线</span></div>
                </div>
            </div>
        `;

        state.stage = container.querySelector('#portal-map-stage');
        state.svg = container.querySelector('#portal-map-svg');
        state.safeProbe = container.querySelector('#portal-map-safe-probe');
        state.markersLayer = container.querySelector('#portal-map-markers');
        state.edgeLayer = container.querySelector('#portal-map-edges');
        state.adminLayer = container.querySelector('#portal-map-admin1');
        state.userMarker = container.querySelector('#portal-map-user');
        state.geoCard = container.querySelector('#portal-map-geo-card');
        state.geoBody = container.querySelector('#portal-map-geo-body');
        state.locateBtn = container.querySelector('[data-map-action="locate"]');
        state.tooltip = container.querySelector('#portal-map-tooltip');
        state.toolbar = container.querySelector('#portal-map-toolbar');
        state.statusEl = container.querySelector('#portal-map-status');
        state.searchToggle = container.querySelector('#portal-map-search-toggle');
        state.searchClose = container.querySelector('#portal-map-search-close');
        state.searchInput = container.querySelector('#portal-map-search-input');
        state.searchClear = container.querySelector('#portal-map-search-clear');
    }

    // ---------------------------------------------------------------
    // 对外接口
    // ---------------------------------------------------------------
    function show(cities) {
        const container = document.getElementById('city-map-container');
        if (!container) return;
        if (!window.PORTAL_WORLD_MAP) {
            container.innerHTML = `
                <div class="alpha-empty-state glass-card">
                    <cgo-icon name="warning" size="32"></cgo-icon>
                    <p>世界地图矢量数据尚未加载，请刷新页面重试。</p>
                </div>
            `;
            return;
        }

        state.container = container;
        if (!state.initialized) {
            state.map = window.PORTAL_WORLD_MAP;
            state.view = { x: 0, y: 0, w: state.map.width, h: state.map.height };
            buildDom(container);
            bindEvents();
            state.initialized = true;
        }
        state.map = window.PORTAL_WORLD_MAP;
        state.cities = cities || state.cities;
        state.points = buildPoints(state.cities);
        state.pointById = new Map(state.points.map(p => [p.city.id, p]));
        state.active = true;
        syncOverlayPositions();
        if (!state.hasInitialView) {
            state.view = createInitialView();
            const { sw, sh } = getStageSize();
            if (sw && sh) {
                state.lastSw = sw;
                state.lastSh = sh;
            }
            state.hasInitialView = true;
        } else {
            ensureViewAspect();
        }
        applyViewToSvg();
        if (state.stage && state.stage.clientWidth > 0) {
            rebuildMarkers();
        } else {
            scheduleRebuild();
        }
        maybeAutoLocate();
    }

    function hide() {
        state.active = false;
        setSearchOpen(false);
        clearOverlayVars();
        hideTooltip();
        cancelLongPress();
        if (state.rafId) {
            cancelAnimationFrame(state.rafId);
            state.rafId = 0;
        }
        if (state.panRafId) {
            cancelAnimationFrame(state.panRafId);
            state.panRafId = 0;
        }
        state.pointers.clear();
        state.drag = null;
        state.pinch = null;
        if (state.stage) state.stage.classList.remove('dragging');
    }

    window.PortalMapView = {
        show,
        hide,
        rebuild: rebuildMarkers,
        resetView,
        zoomAt,
        projectPoint
    };
})();
