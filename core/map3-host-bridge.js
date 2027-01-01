/**
 * CGo OpenMap - Map 3 同源无缝宿主桥接 (core/map3-host-bridge.js)
 *
 * 仅在 URL 携带 `?host=map3` 且位于同源父窗口（window.parent !== window）内时激活。
 * 独立访问 OpenMap（index.html / main.html）时完全休眠，零副作用。
 *
 * 职责：
 *  1. 向父窗口提供跨城导航钩子 (window.CGO_HOST_NAVIGATE_CITY) 与公开分享基址 (window.CGO_PUBLIC_BASE_URL)
 *  2. 接收父窗口双岛顶栏几何与安全区尺寸，驱动隐形占位盒精确避让（不破坏 getBoundingClientRect()）
 *  3. 仅在内存中同步主题与玻璃模式（绝不改写 OpenMap 自身 localStorage 偏好）
 *  4. 镜像 `.options-dropdown .dropdown-content` 中由各城/共享层动态注入的扩展菜单项（含地图小工具）
 *  5. 同步页面标题、清理后的 URL search、以及 pointerdown / Escape 关闭信号
 */
(function () {
    'use strict';

    var CHANNEL = 'cgo-openmap-host-v1';
    var DEFAULT_PUBLIC_BASE = null;

    function shouldActivate() {
        try {
            if (!window.parent || window.parent === window) return false;
            var params = new URLSearchParams(window.location.search);
            return params.get('host') === 'map3' || document.documentElement.classList.contains('cgo-host-map3');
        } catch (_) {
            return false;
        }
    }

    if (!shouldActivate()) return;

    document.documentElement.classList.add('cgo-host-map3');

    function isTrustedSameOriginEvent(event) {
        if (!event || event.source !== window.parent) return false;
        try {
            if (typeof globalThis.Origin === 'function') {
                var evOrigin;
                try {
                    evOrigin = globalThis.Origin.from(event);
                } catch (_) {
                    evOrigin = globalThis.Origin.from(event.origin);
                }
                return evOrigin.isSameOrigin(globalThis.Origin.from(globalThis));
            }
            var evUrl = new URL(event.origin);
            var selfUrl = new URL(window.location.href);
            return evUrl.origin !== 'null' && evUrl.origin === selfUrl.origin;
        } catch (_) {
            return false;
        }
    }

    function postToHost(type, payload) {
        try {
            var targetOrigin = window.location.origin;
            if (!targetOrigin || targetOrigin === 'null') return;
            var msg = Object.assign({ channel: CHANNEL, type: type }, payload || {});
            window.parent.postMessage(msg, targetOrigin);
        } catch (_) {
            // 忽略跨域或卸载期发送异常
        }
    }

    // ── 1. 公开分享基址与跨城导航钩子 ─────────────────────────────────────────
    try {
        DEFAULT_PUBLIC_BASE = window.location.origin + '/map/';
    } catch (_) {
        DEFAULT_PUBLIC_BASE = '/map/';
    }
    if (typeof window.CGO_PUBLIC_BASE_URL !== 'string' || !window.CGO_PUBLIC_BASE_URL) {
        window.CGO_PUBLIC_BASE_URL = DEFAULT_PUBLIC_BASE;
    }

    window.CGO_HOST_NAVIGATE_CITY = function (cityId, queryString) {
        postToHost('cgo-host:navigate-city', {
            cityId: String(cityId || ''),
            query: String(queryString || ''),
        });
    };

    // ── 2. 主题与液态玻璃内存同步（绝不写入 OpenMap 自身 localStorage） ────────
    function applyAppearance(theme, glassMode) {
        var root = document.documentElement;
        if (theme === 'dark' || theme === 'light') {
            var prev = root.getAttribute('data-theme');
            root.setAttribute('data-theme', theme);
            root.style.colorScheme = theme;
            if (prev !== theme) {
                try {
                    window.dispatchEvent(new CustomEvent('cgo-theme-change', { detail: { theme: theme } }));
                } catch (_) { }
            }
        }
        if (typeof glassMode === 'string' && glassMode.trim()) {
            root.setAttribute('glass-mode', glassMode.trim());
        }
    }

    // ── 3. 幽灵顶栏几何与安全区同步（保留 visibility: hidden，绝不用 display: none） ──
    var lastLayoutSig = '';
    var layoutRefreshRaf = 0;

    function normalizeRect(rect) {
        if (!rect || typeof rect !== 'object') return null;
        var left = Number(rect.left);
        var top = Number(rect.top);
        var width = Number(rect.width);
        var height = Number(rect.height);
        if (![left, top, width, height].every(Number.isFinite)) return null;
        return {
            left: Math.round(left),
            top: Math.round(top),
            width: Math.max(0, Math.round(width)),
            height: Math.max(0, Math.round(height)),
        };
    }

    function applyGhostBox(el, rect) {
        if (!el) return;
        if (!rect || rect.width <= 0 || rect.height <= 0) {
            el.style.removeProperty('position');
            el.style.removeProperty('left');
            el.style.removeProperty('top');
            el.style.removeProperty('right');
            el.style.removeProperty('bottom');
            el.style.removeProperty('width');
            el.style.removeProperty('height');
            el.style.removeProperty('min-height');
            el.style.removeProperty('margin');
            return;
        }
        el.style.setProperty('position', 'fixed', 'important');
        el.style.setProperty('left', rect.left + 'px', 'important');
        el.style.setProperty('top', rect.top + 'px', 'important');
        el.style.setProperty('right', 'auto', 'important');
        el.style.setProperty('bottom', 'auto', 'important');
        el.style.setProperty('width', rect.width + 'px', 'important');
        el.style.setProperty('height', rect.height + 'px', 'important');
        el.style.setProperty('min-height', rect.height + 'px', 'important');
        el.style.setProperty('margin', '0', 'important');
    }

    function applyHostLayout(payload) {
        if (!payload || typeof payload !== 'object') return;
        var root = document.documentElement;
        if (typeof payload.publicBaseUrl === 'string' && payload.publicBaseUrl.trim()) {
            window.CGO_PUBLIC_BASE_URL = payload.publicBaseUrl.trim();
        }

        var safe = payload.safeArea || {};
        var safeTop = Math.max(0, Math.round(Number(safe.top) || 0));
        var safeRight = Math.max(0, Math.round(Number(safe.right) || 0));
        var safeBottom = Math.max(0, Math.round(Number(safe.bottom) || 0));
        var safeLeft = Math.max(0, Math.round(Number(safe.left) || 0));
        root.style.setProperty('--cgo-host-safe-top', safeTop + 'px');
        root.style.setProperty('--cgo-host-safe-right', safeRight + 'px');
        root.style.setProperty('--cgo-host-safe-bottom', safeBottom + 'px');
        root.style.setProperty('--cgo-host-safe-left', safeLeft + 'px');

        var headerEl = document.querySelector('.tool-header');
        var leftEl = document.querySelector('.tool-header .header-island-left');
        var rightEl = document.querySelector('.tool-header .header-island-right');

        var leftRect = normalizeRect(payload.headerLeftRect);
        var rightRect = normalizeRect(payload.headerRightRect);
        var headerRect = normalizeRect(payload.headerRect);

        function unionRects(a, b) {
            if (!a) return b;
            if (!b) return a;
            var left = Math.min(a.left, b.left);
            var top = Math.min(a.top, b.top);
            var right = Math.max(a.left + a.width, b.left + b.width);
            var bottom = Math.max(a.top + a.height, b.top + b.height);
            return { left: left, top: top, width: right - left, height: bottom - top };
        }

        var isMobile = window.innerWidth <= 640;
        if (isMobile) {
            applyGhostBox(leftEl, null);
            applyGhostBox(rightEl, null);
            applyGhostBox(headerEl, headerRect || unionRects(leftRect, rightRect));
        } else {
            applyGhostBox(headerEl, null);
            applyGhostBox(leftEl, leftRect);
            applyGhostBox(rightEl, rightRect);
        }

        var headerBottom = 0;
        if (leftRect && leftRect.height > 0) headerBottom = Math.max(headerBottom, leftRect.top + leftRect.height);
        if (rightRect && rightRect.height > 0) headerBottom = Math.max(headerBottom, rightRect.top + rightRect.height);
        if (headerRect && headerRect.height > 0) headerBottom = Math.max(headerBottom, headerRect.top + headerRect.height);

        var effectiveHeaderBottom = headerBottom > 0
            ? headerBottom
            : (safeTop > 0 ? safeTop + (isMobile ? 64 : 72) : 0);
        if (effectiveHeaderBottom > 0) {
            root.style.setProperty('--cgo-host-header-bottom', effectiveHeaderBottom + 'px');
        } else {
            root.style.removeProperty('--cgo-host-header-bottom');
        }

        if (headerBottom > 0) {
            var zoomTop = Math.max(headerBottom + 12, safeTop + 76);
            root.style.setProperty('--cgo-host-zoom-top', zoomTop + 'px');
        } else if (safeTop > 0) {
            root.style.setProperty('--cgo-host-zoom-top', (safeTop + (isMobile ? 76 : 84)) + 'px');
        } else {
            root.style.removeProperty('--cgo-host-zoom-top');
        }

        var sig = JSON.stringify([isMobile, headerRect, leftRect, rightRect, safeTop, safeRight, safeBottom, safeLeft]);
        var changed = sig !== lastLayoutSig;
        if (!changed) return;
        var hadPrev = lastLayoutSig !== '';
        lastLayoutSig = sig;

        if (layoutRefreshRaf) cancelAnimationFrame(layoutRefreshRaf);
        layoutRefreshRaf = requestAnimationFrame(function () {
            layoutRefreshRaf = 0;
            try { window.CGoViewportInset?.refresh?.(); } catch (_) { }
            try { window.CGoSidebarRefit?.refresh?.(); } catch (_) { }
            try { window.CGoMobileSheet?.refreshAll?.(); } catch (_) { }
            try { window.CGoWMAdapter?.refreshLayout?.(); } catch (_) { }
            if (hadPrev) {
                try { window.dispatchEvent(new Event('resize')); } catch (_) { }
            }
        });
    }

    // ── 4. 菜单项动态镜像 ─────────────────────────────────────────────────────
    var EXCLUDED_MENU_IDS = {
        'settings-btn': true,
        'help-btn': true,
    };
    var lastMenuSig = '';
    var menuIndexMap = new Map();
    var menuCounter = 0;
    var menuObserver = null;
    var menuSyncTimer = 0;

    function isElementVisible(el) {
        if (!el || el.hidden) return false;
        if (el.getAttribute && el.getAttribute('aria-hidden') === 'true') return false;
        if (el.style && el.style.display === 'none') return false;
        return true;
    }

    function collectMenuItems() {
        var container = document.querySelector('.options-dropdown .dropdown-content');
        if (!container) return [];
        var candidates = container.querySelectorAll('a, button');
        var items = [];
        var seen = {};
        candidates.forEach(function (el) {
            if (el.id && EXCLUDED_MENU_IDS[el.id]) return;
            if (!isElementVisible(el)) return;
            var labelEl = el.querySelector('span');
            var label = String((labelEl ? labelEl.textContent : el.textContent) || '').replace(/\s+/g, ' ').trim();
            if (!label) return;
            var iconEl = el.querySelector('cgo-icon');
            var iconName = iconEl ? String(iconEl.getAttribute('name') || '').trim() : '';
            var assignedId = el.id ? String(el.id) : el.getAttribute('data-cgo-host-menu-id');
            if (!assignedId) {
                var stableKey = (el.getAttribute('href') || '') + '|' + label;
                if (menuIndexMap.has(stableKey)) {
                    assignedId = menuIndexMap.get(stableKey);
                } else {
                    menuCounter += 1;
                    assignedId = 'om-item-' + menuCounter;
                    menuIndexMap.set(stableKey, assignedId);
                }
                el.setAttribute('data-cgo-host-menu-id', assignedId);
            }
            if (seen[assignedId]) return;
            seen[assignedId] = true;
            items.push({ id: assignedId, label: label, iconName: iconName });
        });
        return items;
    }

    function syncMenuItems(force) {
        var items = collectMenuItems();
        var sig = JSON.stringify(items);
        if (!force && sig === lastMenuSig) return;
        lastMenuSig = sig;
        postToHost('cgo-host:menu-items', { items: items });
    }

    function scheduleMenuSync() {
        if (menuSyncTimer) return;
        menuSyncTimer = setTimeout(function () {
            menuSyncTimer = 0;
            syncMenuItems(false);
        }, 60);
    }

    function bindMenuObserver() {
        if (menuObserver) return;
        var container = document.querySelector('.options-dropdown .dropdown-content');
        if (!container || typeof MutationObserver === 'undefined') return;
        menuObserver = new MutationObserver(scheduleMenuSync);
        menuObserver.observe(container, {
            childList: true,
            subtree: true,
            attributes: true,
            characterData: true,
            attributeFilter: ['hidden', 'style', 'aria-hidden', 'class'],
        });
    }

    function triggerMenuItem(id) {
        if (!id) return;
        var container = document.querySelector('.options-dropdown .dropdown-content');
        if (!container) return;
        var safeId = String(id);
        var target = null;
        var candidates = container.querySelectorAll('a, button');
        for (var i = 0; i < candidates.length; i += 1) {
            var el = candidates[i];
            if (el.id === safeId || el.getAttribute('data-cgo-host-menu-id') === safeId) {
                target = el;
                break;
            }
        }
        if (target && typeof target.click === 'function') {
            target.click();
        }
    }

    // ── 5. 页面标题同步 ───────────────────────────────────────────────────────
    var lastTitle = '';
    var titleObserver = null;
    function syncTitle(force) {
        var t = String(document.title || '');
        if (!force && t === lastTitle) return;
        lastTitle = t;
        postToHost('cgo-host:title', { title: t });
    }

    function bindTitleObserver() {
        if (titleObserver) return;
        var titleEl = document.querySelector('title');
        if (!titleEl || typeof MutationObserver === 'undefined') return;
        titleObserver = new MutationObserver(function () {
            syncTitle(false);
        });
        titleObserver.observe(titleEl, { childList: true, subtree: true, characterData: true });
    }

    // ── 6. history.replaceState 包装与 URL 同步 ───────────────────────────────
    function cleanSearchForHost(rawSearch) {
        if (typeof rawSearch !== 'string' || !rawSearch) return '';
        var s = rawSearch.startsWith('?') ? rawSearch : '?' + rawSearch;
        if (s.startsWith('?=')) {
            var parts = s.slice(1).split('&').filter(function (part) {
                return Boolean(part) && !/^host=/i.test(part);
            });
            return parts.length ? '?' + parts.join('&') : '';
        }
        try {
            var p = new URLSearchParams(s);
            p.delete('host');
            var out = p.toString();
            return out ? '?' + out : '';
        } catch (_) {
            return s;
        }
    }

    (function wrapReplaceState() {
        try {
            var orig = window.history.replaceState;
            if (typeof orig !== 'function') return;
            window.history.replaceState = function (state, unused, url) {
                var result = orig.apply(this, arguments);
                try {
                    var parsed = url !== undefined && url !== null
                        ? new URL(String(url), window.location.href)
                        : new URL(window.location.href);
                    postToHost('cgo-host:url-sync', { search: cleanSearchForHost(parsed.search) });
                } catch (_) { }
                return result;
            };
        } catch (_) { }
    })();

    // ── 8. 点击收起与 Escape 转发 ─────────────────────────────────────────────
    document.addEventListener('pointerdown', function () {
        postToHost('cgo-host:surface-pointerdown', {});
    }, { passive: true, capture: true });

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape') {
            postToHost('cgo-host:escape', {});
        }
    }, { capture: true });

    // ── 9. 接收宿主消息 ───────────────────────────────────────────────────────
    window.addEventListener('message', function (event) {
        if (!isTrustedSameOriginEvent(event)) return;
        var data = event.data;
        if (!data || typeof data !== 'object') return;

        // 兼容既有主题消息
        if (data.type === 'theme-change' && (data.theme === 'dark' || data.theme === 'light')) {
            applyAppearance(data.theme, null);
            return;
        }

        if (data.channel !== CHANNEL) return;

        switch (data.type) {
            case 'cgo-host:init':
            case 'cgo-host:layout':
                applyHostLayout(data);
                if (data.theme || data.glassMode) applyAppearance(data.theme, data.glassMode);
                break;
            case 'cgo-host:appearance':
                applyAppearance(data.theme, data.glassMode);
                break;
            case 'cgo-host:trigger-menu-item':
                triggerMenuItem(data.id);
                break;
            case 'cgo-host:request-sync':
                syncMenuItems(true);
                syncTitle(true);
                break;
            default:
                break;
        }
    });

    // ── 10. 首屏就绪探测与主动通知 ────────────────────────────────────────────
    var readySent = false;

    function getActiveCityMeta() {
        var city = null;
        try { city = window.CityDataManager?.getCurrentCity?.() || window.CURRENT_CITY || null; } catch (_) { }
        var rootStyle = null;
        try { rootStyle = getComputedStyle(document.documentElement); } catch (_) { }
        return {
            cityId: city?.id || new URLSearchParams(window.location.search).get('city') || '',
            themeColor: city?.themeColor || (rootStyle ? rootStyle.getPropertyValue('--city-theme-color').trim() : '') || '',
            themeColorDark: city?.themeColorDark || (rootStyle ? rootStyle.getPropertyValue('--city-theme-color-dark').trim() : '') || '',
        };
    }

    function sendReady() {
        if (readySent) return;
        readySent = true;
        bindMenuObserver();
        bindTitleObserver();
        var meta = getActiveCityMeta();
        syncMenuItems(true);
        syncTitle(true);
        postToHost('cgo-host:ready', {
            cityId: meta.cityId,
            title: String(document.title || ''),
            themeColor: meta.themeColor,
            themeColorDark: meta.themeColorDark,
        });
    }

    function isMapRendered() {
        var layer = document.getElementById('stations-layer');
        if (layer && layer.childElementCount > 0) return true;
        try {
            if (window.processedStations && Object.keys(window.processedStations).length > 0) return true;
        } catch (_) { }
        return false;
    }

    var startTs = Date.now();
    function pollBoot() {
        bindMenuObserver();
        bindTitleObserver();
        syncMenuItems(false);
        syncTitle(false);
        if (!readySent && (isMapRendered() || Date.now() - startTs >= 2500)) {
            sendReady();
        }
        if (Date.now() - startTs < 3500) {
            setTimeout(pollBoot, 160);
        } else if (!readySent) {
            sendReady();
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            bindMenuObserver();
            bindTitleObserver();
            syncTitle(true);
            pollBoot();
        }, { once: true });
    } else {
        pollBoot();
    }

    window.addEventListener('load', function () {
        bindMenuObserver();
        syncMenuItems(false);
        if (isMapRendered()) sendReady();
    }, { once: true });

    // 通知宿主桥接脚本已装载，请下发初始布局与外观
    postToHost('cgo-host:hello', {
        cityId: getActiveCityMeta().cityId,
    });
})();
