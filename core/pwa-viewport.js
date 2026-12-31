/**
 * CGo OpenMap - iOS / 折叠屏 PWA 独立模式视口与旋转恢复辅助模块 (core/pwa-viewport.js)
 * 纯原生 ES6，零依赖。
 *
 * 解决的问题：
 * 1. iOS / iPhone Duo PWA standalone 模式下，旋转方向后 `100dvh`/`100dvw` 可能停留在旋转前的尺寸，
 *    导致底部留出大面积空白或顶部状态栏偏移。
 * 2. 旋转动画完成后 WebKit 可能未重新计算 `viewport-fit=cover` 安全区与视口边界，
 *    在方向/宽高比翻转时同步切换 `viewport-fit`（contain -> cover）并触发回流，强制重新计算且无闪烁。
 * 3. 统一管理未自定义 `data-theme-color-managed` 页面的 `theme-color` meta 同步。
 */
(function () {
    'use strict';

    var root = document.documentElement;
    var lastWidth = 0;
    var lastHeight = 0;
    var lastIsLandscape = null;
    var expectedLandscape = null;
    var lastMetaReparseAt = 0;
    var originalViewportContent = null;
    var metaRestoreRaf = 0;
    var scrollRestoreRaf = 0;
    var recoveringUntil = 0;
    var recoveryTimers = [];
    var recoveryRaf = 0;
    var resizeSyncRaf = 0;

    function isStandalone() {
        try {
            if (window.navigator && window.navigator.standalone === true) return true;
            if (typeof window.matchMedia === 'function') {
                return window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
            }
        } catch (e) { /* ignore */ }
        return false;
    }

    function isCoarsePointer() {
        try {
            return typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
        } catch (e) {
            return false;
        }
    }

    function isTextInputFocused() {
        var el = document.activeElement;
        if (!el) return false;
        if (el.isContentEditable) return true;
        var tag = (el.tagName || '').toUpperCase();
        if (tag === 'TEXTAREA' || tag === 'SELECT') return true;
        if (tag === 'INPUT') {
            var type = (el.type || 'text').toLowerCase();
            return type !== 'button' && type !== 'submit' && type !== 'reset' &&
                type !== 'checkbox' && type !== 'radio' && type !== 'range' &&
                type !== 'color' && type !== 'file' && type !== 'image';
        }
        return false;
    }

    function shouldManageViewportVars(standalone) {
        return standalone || isCoarsePointer();
    }

    function measureViewport() {
        var standalone = isStandalone();
        var manageVars = shouldManageViewportVars(standalone);
        var prevVh = root.style.getPropertyValue('--cgo-vh');
        var prevVw = root.style.getPropertyValue('--cgo-vw');
        if (standalone && (prevVh || prevVw)) {
            root.style.removeProperty('--cgo-vh');
            root.style.removeProperty('--cgo-vw');
        }

        var innerW = Math.round(window.innerWidth || 0);
        var innerH = Math.round(window.innerHeight || 0);
        var clientW = Math.round(root.clientWidth || 0);
        var clientH = Math.round(root.clientHeight || 0);

        if (standalone) {
            if (prevVh) root.style.setProperty('--cgo-vh', prevVh);
            if (prevVw) root.style.setProperty('--cgo-vw', prevVw);
        }

        var vv = window.visualViewport;
        var vvValid = !!(vv && vv.scale <= 1.02);
        var vvW = vvValid ? Math.round(vv.width || 0) : 0;
        var vvH = vvValid ? Math.round(vv.height || 0) : 0;

        // 判断是否为软键盘弹起导致的高度收缩（宽度基本不变且高度骤降 >150px）
        var baseW = innerW || clientW;
        var baseH = innerH || clientH;
        var widthStable = !vvValid || !lastWidth || Math.abs(vvW - lastWidth) < 40;
        var keyboardOpen = vvValid && isTextInputFocused() && widthStable && (baseH - vvH > 150);

        var width = innerW || clientW;
        var height = innerH || clientH;

        if (standalone) {
            var baseIsLandscape = (baseW > 0 && baseH > 0) ? (baseW > baseH) : null;
            var acceptCandidate = function (candW, candH) {
                if (candW <= 0 || candH <= 0) return false;
                if (baseIsLandscape !== null && (candW > candH) !== baseIsLandscape) return false;
                if (Math.abs(candW - baseW) > 120 || Math.abs(candH - baseH) > 120) return false;
                return true;
            };

            // 仅在与当前方向一致且差值在安全区合理范围内（<= 120px）时取较大值，
            // 避免竖屏转横屏时选到滞留的旧方向尺寸（如 951 vs 669，差值 282px）
            if (acceptCandidate(clientW, clientH)) {
                width = Math.max(width, clientW);
                height = Math.max(height, clientH);
            }
            if (!keyboardOpen && vvValid && acceptCandidate(vvW, vvH)) {
                width = Math.max(width, vvW);
                height = Math.max(height, vvH);
            }
        } else if (vvValid && !keyboardOpen && vvW > 0 && vvH > 0) {
            width = vvW;
            height = vvH;
        }

        return {
            width: width,
            height: height,
            standalone: standalone,
            manageVars: manageVars,
            keyboardOpen: keyboardOpen,
            vvOffsetTop: vv ? vv.offsetTop : 0
        };
    }

    function syncStandaloneClass(standalone) {
        if (root.classList.contains('cgo-pwa-standalone') !== standalone) {
            root.classList.toggle('cgo-pwa-standalone', standalone);
        }
    }

    function sync() {
        var m = measureViewport();
        syncStandaloneClass(m.standalone);

        if (!m.manageVars) {
            // 桌面普通浏览器直接走原生 100dvh/100vw，避免 resize 滞后一帧
            if (root.style.getPropertyValue('--cgo-vw')) root.style.removeProperty('--cgo-vw');
            if (root.style.getPropertyValue('--cgo-vh')) root.style.removeProperty('--cgo-vh');
            lastWidth = m.width;
            lastHeight = m.height;
            if (m.width > 0 && m.height > 0 && lastIsLandscape === null) {
                lastIsLandscape = m.width > m.height;
            }
            return m;
        }

        if (m.width > 0 && m.width !== lastWidth) {
            lastWidth = m.width;
            root.style.setProperty('--cgo-vw', m.width + 'px');
        }
        if (m.height > 0 && m.height !== lastHeight) {
            lastHeight = m.height;
            root.style.setProperty('--cgo-vh', m.height + 'px');
        }
        if (m.width > 0 && m.height > 0 && lastIsLandscape === null) {
            lastIsLandscape = m.width > m.height;
        }
        return m;
    }

    function getViewportMeta() {
        return document.querySelector('meta[name="viewport"]');
    }

    function forceViewportMetaReparse() {
        if (!isStandalone() && !isCoarsePointer()) return;
        var now = Date.now();
        if (now - lastMetaReparseAt < 180) return;

        var meta = getViewportMeta();
        if (!meta) return;
        if (originalViewportContent === null) {
            originalViewportContent = meta.getAttribute('content') || '';
        }
        if (!/viewport-fit\s*=\s*cover/i.test(originalViewportContent)) return;

        lastMetaReparseAt = now;

        // 保留 viewport-fit=cover 避免切换 contain 造成闪烁，通过跨帧微调 initial-scale
        // 触发 WebProcess -> UIProcess 的 ViewportPropertiesDidChange IPC 重算安全区与视口边界。
        // 严格禁止写入 user-scalable=no 或 maximum-scale=1。
        var nudged = /initial-scale\s*=\s*[\d.]+/i.test(originalViewportContent)
            ? originalViewportContent.replace(/initial-scale\s*=\s*[\d.]+/i, 'initial-scale=1.0001')
            : originalViewportContent + ', initial-scale=1.0001';

        if (metaRestoreRaf) {
            cancelAnimationFrame(metaRestoreRaf);
            metaRestoreRaf = 0;
        }
        meta.setAttribute('content', nudged);
        metaRestoreRaf = requestAnimationFrame(function () {
            metaRestoreRaf = 0;
            meta.setAttribute('content', originalViewportContent);
        });

        // 对锁滚动页面追加跨帧 scrollTo(0,1) -> scrollTo(0,0)，冲刷 WKWebView.scrollView adjustedContentInset
        if (isPageScrollLocked()) {
            if (scrollRestoreRaf) {
                cancelAnimationFrame(scrollRestoreRaf);
                scrollRestoreRaf = 0;
            }
            try {
                window.scrollTo(0, 1);
            } catch (e) { /* ignore */ }
            scrollRestoreRaf = requestAnimationFrame(function () {
                scrollRestoreRaf = 0;
                try {
                    window.scrollTo(0, 0);
                } catch (e) { /* ignore */ }
            });
        }
    }

    function isPageScrollLocked() {
        try {
            var htmlStyle = window.getComputedStyle(root);
            if (htmlStyle.overflowY === 'hidden') return true;
            if (document.body) {
                var bodyStyle = window.getComputedStyle(document.body);
                if (bodyStyle.overflowY === 'hidden') return true;
            }
        } catch (e) { /* ignore */ }
        return false;
    }

    function resetLockedScroll() {
        if (!isPageScrollLocked()) return;
        var vv = window.visualViewport;
        var hasOffset = (window.scrollX !== 0 || window.scrollY !== 0 || (vv && vv.offsetTop > 0));
        if (hasOffset) {
            try {
                window.scrollTo(0, 0);
            } catch (e) { /* ignore */ }
        }
    }

    function clearRecoveryTimers() {
        if (recoveryRaf) {
            cancelAnimationFrame(recoveryRaf);
            recoveryRaf = 0;
        }
        if (metaRestoreRaf) {
            cancelAnimationFrame(metaRestoreRaf);
            metaRestoreRaf = 0;
            var meta = getViewportMeta();
            if (meta && originalViewportContent !== null) {
                meta.setAttribute('content', originalViewportContent);
            }
        }
        if (scrollRestoreRaf) {
            cancelAnimationFrame(scrollRestoreRaf);
            scrollRestoreRaf = 0;
        }
        while (recoveryTimers.length) {
            clearTimeout(recoveryTimers.pop());
        }
    }

    function getOrientationHintLandscape() {
        try {
            if (window.screen && window.screen.orientation && typeof window.screen.orientation.type === 'string') {
                if (window.screen.orientation.type.indexOf('landscape') === 0) return true;
                if (window.screen.orientation.type.indexOf('portrait') === 0) return false;
            }
            if (typeof window.orientation === 'number') {
                return Math.abs(window.orientation) === 90;
            }
        } catch (e) { /* ignore */ }
        return null;
    }

    function runRecoveryTick(tickName) {
        var m = measureViewport();
        if (tickName === '120ms') {
            forceViewportMetaReparse();
        } else if (tickName === '300ms' && m.standalone) {
            var stuckAspect = expectedLandscape !== null && m.width > 0 && m.height > 0 && (m.width > m.height) !== expectedLandscape;
            if (stuckAspect || m.vvOffsetTop > 0) {
                forceViewportMetaReparse();
            }
        }
        resetLockedScroll();
        m = sync();
        if (m.width > 0 && m.height > 0) {
            lastIsLandscape = m.width > m.height;
        }
        try {
            window.dispatchEvent(new CustomEvent('cgo:viewport-settled', {
                detail: {
                    width: m.width,
                    height: m.height,
                    standalone: m.standalone
                }
            }));
        } catch (e) { /* ignore */ }
    }

    function recoverOrientation() {
        clearRecoveryTimers();
        recoveringUntil = Date.now() + 620;
        var hint = getOrientationHintLandscape();
        if (hint !== null) {
            expectedLandscape = hint;
        } else if (lastIsLandscape !== null) {
            expectedLandscape = !lastIsLandscape;
        }

        recoveryRaf = requestAnimationFrame(function () {
            recoveryRaf = 0;
            runRecoveryTick('raf');
        });

        [120, 300, 520].forEach(function (delay) {
            var timer = setTimeout(function () {
                runRecoveryTick(delay + 'ms');
            }, delay);
            recoveryTimers.push(timer);
        });
    }

    function handleResize() {
        if (resizeSyncRaf) return;
        resizeSyncRaf = requestAnimationFrame(function () {
            resizeSyncRaf = 0;
            var m = sync();
            if (m.width > 0 && m.height > 0) {
                var isLandscape = m.width > m.height;
                if (Date.now() < recoveringUntil) {
                    // 恢复窗口内仅同步尺寸，不重复取消/重排恢复队列
                    lastIsLandscape = isLandscape;
                    return;
                }
                if (lastIsLandscape !== null && isLandscape !== lastIsLandscape) {
                    lastIsLandscape = isLandscape;
                    expectedLandscape = isLandscape;
                    recoverOrientation();
                } else {
                    lastIsLandscape = isLandscape;
                }
            }
        });
    }

    // ---- 统一管理 theme-color meta（声明 data-theme-color-managed 的页面由页面自身接管） ----
    function syncThemeColorMeta() {
        if (root.hasAttribute('data-theme-color-managed')) return;
        var lightColor = root.getAttribute('data-theme-color-light') || '#f8f9fa';
        var darkColor = root.getAttribute('data-theme-color-dark') || '#1a1a1a';
        var attrTheme = root.getAttribute('data-theme');
        var prefersDark = false;
        try {
            prefersDark = typeof window.matchMedia === 'function' &&
                window.matchMedia('(prefers-color-scheme: dark)').matches;
        } catch (e) { /* ignore */ }
        var isDark = attrTheme === 'dark' || (attrTheme !== 'light' && prefersDark);
        var target = isDark ? darkColor : lightColor;
        document.querySelectorAll('meta[name="theme-color"]').forEach(function (meta) {
            meta.setAttribute('content', target);
        });
    }

    // 初始化：在解析阶段立即写入当前视口变量，减少首帧布局跳动
    sync();
    syncThemeColorMeta();

    window.addEventListener('orientationchange', recoverOrientation);
    try {
        if (window.screen && window.screen.orientation && typeof window.screen.orientation.addEventListener === 'function') {
            window.screen.orientation.addEventListener('change', recoverOrientation);
        }
    } catch (e) { /* ignore */ }

    window.addEventListener('pageshow', function (e) {
        if (e && e.persisted) {
            recoverOrientation();
        } else {
            sync();
            syncThemeColorMeta();
        }
    });

    document.addEventListener('visibilitychange', function () {
        if (document.hidden || !isStandalone()) return;
        var prevLandscape = lastIsLandscape;
        var m = sync();
        var hint = getOrientationHintLandscape();
        var currentLandscape = (m.width > 0 && m.height > 0) ? (m.width > m.height) : null;
        var orientationChanged = (prevLandscape !== null && currentLandscape !== null && currentLandscape !== prevLandscape) ||
            (hint !== null && currentLandscape !== null && hint !== currentLandscape);
        if (orientationChanged || m.vvOffsetTop > 0) {
            recoverOrientation();
        }
    });

    window.addEventListener('resize', handleResize);
    if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
        window.visualViewport.addEventListener('resize', function () {
            sync();
        });
    }

    try {
        if (typeof window.matchMedia === 'function') {
            var displayQuery = window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)');
            if (typeof displayQuery.addEventListener === 'function') {
                displayQuery.addEventListener('change', function () { sync(); });
            }
            var darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
            if (typeof darkQuery.addEventListener === 'function') {
                darkQuery.addEventListener('change', syncThemeColorMeta);
            }
        }
        if (typeof MutationObserver === 'function') {
            new MutationObserver(syncThemeColorMeta).observe(root, {
                attributes: true,
                attributeFilter: ['data-theme']
            });
        }
    } catch (e) { /* ignore */ }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function () {
            sync();
            syncThemeColorMeta();
        });
    }

    window.CgoPwaViewport = {
        sync: sync,
        recoverOrientation: recoverOrientation,
        isStandalone: isStandalone
    };
})();
