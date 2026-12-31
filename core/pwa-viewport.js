/**
 * CGo OpenMap - iOS / 折叠屏 PWA 独立模式视口与旋转恢复辅助模块 (core/pwa-viewport.js)
 * 纯原生 ES6，零依赖。
 *
 * 解决的问题：
 * 1. iOS / iPhone Duo PWA standalone 模式下，旋转方向后 `100dvh`/`100dvw` 可能停留在旋转前的尺寸，
 *    导致底部留出大面积空白或顶部状态栏偏移。
 * 2. 旋转动画完成后 WebKit 可能滞留 `WKWebView.scrollView` 的 `adjustedContentInset.top`
 *    （表现为顶部信号栏区域整条空白且固定元素整体下移）。本模块在旋转结束后（380ms）执行一次
 *    可中断、带安全恢复的 `viewport-fit=contain -> cover` 切换周期，强制 UIProcess/WebProcess
 *    重新计算安全区与滚动视图内边距；760ms 时若检测到视口仍偏矮/偏移/方向滞留，再补执行一次。
 * 3. 统一管理未自定义 `data-theme-color-managed` 页面的 `theme-color` meta 同步。
 */
(function () {
    'use strict';

    var root = document.documentElement;
    var lastWidth = 0;
    var lastHeight = 0;
    var lastIsLandscape = null;
    var expectedLandscape = null;
    var baselineLong = 0;
    var baselineShort = 0;
    var lastCycleAt = 0;
    var originalViewportContent = null;
    var recoveringUntil = 0;
    var recoveryTimers = [];
    var recoveryRafs = [];
    var resizeSyncRaf = 0;
    var viewportFitDirty = false;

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

    function updateBaseline(width, height, standalone, keyboardOpen) {
        if (viewportFitDirty) return;
        if (!standalone || keyboardOpen || width <= 0 || height <= 0) return;
        var longSide = Math.max(width, height);
        var shortSide = Math.min(width, height);
        try {
            if (window.screen && window.screen.width > 0 && window.screen.height > 0) {
                var screenLong = Math.max(window.screen.width, window.screen.height);
                if (longSide > screenLong * 1.5) return;
            }
        } catch (e) { /* ignore */ }
        if (longSide > baselineLong) baselineLong = longSide;
        if (shortSide > baselineShort) baselineShort = shortSide;
    }

    function isViewportInsetShort(m) {
        if (!m || !m.standalone || m.keyboardOpen || m.width <= 0 || m.height <= 0) return false;
        if (baselineLong <= 0 || baselineShort <= 0) return false;
        var isLandscape = m.width > m.height;
        var expectedH = isLandscape ? baselineShort : baselineLong;
        var expectedW = isLandscape ? baselineLong : baselineShort;
        var shortfall = expectedH - m.height;
        // 只认"宽度仍是全屏宽、仅高度被顶部内边距吃掉"的情形，排除分屏/侧拉/浮窗
        if (Math.abs(m.width - expectedW) > 24) return false;
        return shortfall > 20 && shortfall <= 140;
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

        updateBaseline(width, height, standalone, keyboardOpen);

        return {
            width: width,
            height: height,
            innerW: innerW,
            innerH: innerH,
            clientW: clientW,
            clientH: clientH,
            vvW: vvW,
            vvH: vvH,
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
        if (viewportFitDirty) return measureViewport();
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

    function dispatchSettled(m) {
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

    function getViewportMeta() {
        return document.querySelector('meta[name="viewport"]');
    }

    function restoreOriginalViewportMeta() {
        if (!viewportFitDirty) return;
        viewportFitDirty = false;
        var meta = getViewportMeta();
        if (meta && originalViewportContent !== null) {
            meta.setAttribute('content', originalViewportContent);
        }
    }

    function trackRaf(cb) {
        var id = requestAnimationFrame(function () {
            var idx = recoveryRafs.indexOf(id);
            if (idx !== -1) recoveryRafs.splice(idx, 1);
            cb();
        });
        recoveryRafs.push(id);
        return id;
    }

    function trackTimeout(cb, delay) {
        var id = setTimeout(function () {
            var idx = recoveryTimers.indexOf(id);
            if (idx !== -1) recoveryTimers.splice(idx, 1);
            cb();
        }, delay);
        recoveryTimers.push(id);
        return id;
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
        while (recoveryRafs.length) {
            cancelAnimationFrame(recoveryRafs.pop());
        }
        while (recoveryTimers.length) {
            clearTimeout(recoveryTimers.pop());
        }
        restoreOriginalViewportMeta();
    }

    function cycleViewportFitCover(onDone) {
        if (!isStandalone()) {
            resetLockedScroll();
            var fallbackM = sync();
            if (fallbackM.width > 0 && fallbackM.height > 0) {
                lastIsLandscape = fallbackM.width > fallbackM.height;
            }
            dispatchSettled(fallbackM);
            if (typeof onDone === 'function') onDone(fallbackM);
            return false;
        }

        var now = Date.now();
        if (now - lastCycleAt < 220) return false;

        var meta = getViewportMeta();
        if (!meta) return false;
        if (originalViewportContent === null) {
            originalViewportContent = meta.getAttribute('content') || '';
        }
        if (!/viewport-fit\s*=\s*cover/i.test(originalViewportContent)) return false;

        lastCycleAt = now;
        var containContent = originalViewportContent.replace(/viewport-fit\s*=\s*cover/i, 'viewport-fit=contain');

        // 先清掉内联像素尺寸，避免 WebKit 重算期间 CSS 被钳在旧的缩短高度
        root.style.removeProperty('--cgo-vh');
        root.style.removeProperty('--cgo-vw');
        lastWidth = 0;
        lastHeight = 0;

        // 真正切换 viewport-fit=contain -> cover（跨 2 帧 + 45ms），促使 WKWebView
        // 的 _setViewportFit 与 _updateScrollViewInsetAdjustmentBehavior 重新提交安全区与内边距
        viewportFitDirty = true;
        meta.setAttribute('content', containContent);

        trackRaf(function () {
            trackRaf(function () {
                trackTimeout(function () {
                    restoreOriginalViewportMeta();
                    void root.offsetHeight;
                    trackRaf(function () {
                        trackRaf(function () {
                            resetLockedScroll();
                            var m = sync();
                            if (m.width > 0 && m.height > 0) {
                                lastIsLandscape = m.width > m.height;
                            }
                            dispatchSettled(m);
                            if (typeof onDone === 'function') onDone(m);
                        });
                    });
                }, 45);
            });
        });
        return true;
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

    function recoverOrientation() {
        clearRecoveryTimers();
        recoveringUntil = Date.now() + 1100;
        var hint = getOrientationHintLandscape();
        if (hint !== null) {
            expectedLandscape = hint;
        } else if (lastIsLandscape !== null) {
            expectedLandscape = !lastIsLandscape;
        }

        // 首帧立即复位与同步
        trackRaf(function () {
            resetLockedScroll();
            var m = sync();
            if (m.width > 0 && m.height > 0) {
                lastIsLandscape = m.width > m.height;
            }
            dispatchSettled(m);
        });

        // 380ms（iOS ~350ms 旋转动画结束后）：standalone 下执行一次真正的 contain -> cover 重算
        trackTimeout(function () {
            if (isStandalone()) {
                var started = cycleViewportFitCover();
                if (!started) {
                    resetLockedScroll();
                    var m = sync();
                    if (m.width > 0 && m.height > 0) lastIsLandscape = m.width > m.height;
                    dispatchSettled(m);
                }
            } else {
                resetLockedScroll();
                var m2 = sync();
                if (m2.width > 0 && m2.height > 0) lastIsLandscape = m2.width > m2.height;
                dispatchSettled(m2);
            }
        }, 380);

        // 760ms（守卫兜底）：若仍检测到方向滞留、视口偏移或顶部安全区异常偏矮，再补执行一次
        trackTimeout(function () {
            var m = measureViewport();
            var stuckAspect = expectedLandscape !== null && m.width > 0 && m.height > 0 && (m.width > m.height) !== expectedLandscape;
            if (m.standalone && (stuckAspect || m.vvOffsetTop > 0 || isViewportInsetShort(m))) {
                var started = cycleViewportFitCover();
                if (started) return;
            }
            resetLockedScroll();
            m = sync();
            if (m.width > 0 && m.height > 0) {
                lastIsLandscape = m.width > m.height;
            }
            dispatchSettled(m);
        }, 760);
    }

    function handleResize() {
        if (resizeSyncRaf) return;
        resizeSyncRaf = requestAnimationFrame(function () {
            resizeSyncRaf = 0;
            if (viewportFitDirty) return;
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

    function getDebugInfo() {
        var meta = getViewportMeta();
        var m = measureViewport();
        return {
            standalone: m.standalone,
            innerW: m.innerW,
            innerH: m.innerH,
            clientW: m.clientW,
            clientH: m.clientH,
            vvW: m.vvW,
            vvH: m.vvH,
            vvOffsetTop: m.vvOffsetTop,
            baselineLong: baselineLong,
            baselineShort: baselineShort,
            viewportContent: meta ? (meta.getAttribute('content') || '') : ''
        };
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
        if (orientationChanged || m.vvOffsetTop > 0 || isViewportInsetShort(m)) {
            recoverOrientation();
        }
    });

    window.addEventListener('resize', handleResize);
    if (window.visualViewport && typeof window.visualViewport.addEventListener === 'function') {
        window.visualViewport.addEventListener('resize', function () {
            if (!viewportFitDirty) sync();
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
        isStandalone: isStandalone,
        getDebugInfo: getDebugInfo
    };
})();
