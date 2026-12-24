/**
 * 开放地图编辑器 (OpenMap Editor) - 宿主软件双向数据互通桥 (HostBridge)
 *
 * 与 CGo-Vitool 的 core/project-bridge.js 协议完全同构，纯前端零依赖实现：
 *   1. 支持 iframe 嵌入式（postMessage + window.parent）与独立新标签页（BroadcastChannel + IndexedDB）双通道协同；
 *   2. 支持 cgo-project-ready / cgo-project-session-data / cgo-project-trigger-save / cgo-project-save /
 *      cgo-project-save-error / cgo-project-inspect / cgo-project-inspect-result / cgo-project-reload /
 *      cgo-project-reloaded / cgo-project-escape / cgo-project-close / cgo-theme-sync 全套协议；
 *   3. 严格执行同源校验（优先 Origin API，回退 URL 归一化并拒绝 "null" 字符串）。
 */

(function (root, factory) {
    'use strict';
    if (typeof define === 'function' && define.amd) {
        define([], factory);
    } else if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.OpenMapEditor = root.OpenMapEditor || {};
        root.OpenMapEditor.HostBridge = factory();
        root.HostBridge = root.OpenMapEditor.HostBridge;
    }
})(typeof self !== 'undefined' ? self : this, function () {
    'use strict';

    var BRIDGE_DB_NAME = 'cgo_project_bridge_v1';
    var BRIDGE_STORE_NAME = 'sessions';
    var PROJECT_DB_NAME = 'cgo_project_db';
    var PROJECT_STORE_NAME = 'projects';
    var CHANNEL_NAME = 'cgo-project-bridge';
    var LS_PREFIX = 'cgo_prj_bridge_';
    var ENVELOPE_TYPE = 'openmap-editor';
    var ENVELOPE_SCHEMA_VERSION = 1;

    var _session = null;
    var _sessionId = '';
    var _embedded = false;
    var _linked = false;
    var _initialized = false;
    var _themeListenerAttached = false;
    var _bc = null;
    var _hooks = {};
    var _hostCtx = {
        sessionId: '',
        embedded: false,
        theme: '',
        host: '',
        city: '',
        returnUrl: ''
    };
    var _activeMeta = {
        cityId: '',
        cityName: '',
        title: ''
    };

    function getWin() {
        return (typeof window !== 'undefined') ? window : null;
    }

    function getDoc() {
        return (typeof document !== 'undefined') ? document : null;
    }

    function makeMsgId() {
        return 'om-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
    }

    function getPostTargetOrigin() {
        var win = getWin();
        var origin = win && win.location ? win.location.origin : '';
        return (origin && origin !== 'null') ? origin : '*';
    }

    /**
     * 安全同源校验（遵循 Origin API 规范并兼容老浏览器与 synthetic MessageEvent）
     * @param {MessageEvent|Object} ev
     * @returns {boolean}
     */
    function isTrustedOrigin(ev) {
        var win = getWin();
        if (!ev || !win) return false;
        var loc = win.location || {};
        // 本地 file:// 场景下各窗口 origin 均为 "null"，结合 window 引用白名单校验
        if (String(loc.protocol || '').toLowerCase() === 'file:') {
            return ev.source === win || ev.source === win.parent || ev.source === win.opener;
        }
        try {
            var OriginCtor = (typeof Origin !== 'undefined') ? Origin : (typeof globalThis !== 'undefined' ? globalThis.Origin : null);
            if (OriginCtor && typeof OriginCtor.from === 'function') {
                var candidateOrigin;
                try {
                    candidateOrigin = OriginCtor.from(ev);
                } catch (_err) {
                    candidateOrigin = OriginCtor.from(ev.origin);
                }
                var selfOrigin = OriginCtor.from(win);
                return Boolean(candidateOrigin && selfOrigin && candidateOrigin.isSameOrigin(selfOrigin));
            }
            if (!ev.origin || ev.origin === 'null' || !loc.href) return false;
            return new URL(ev.origin).origin === new URL(loc.href).origin;
        } catch (_e) {
            return false;
        }
    }

    function parseHostContext() {
        var win = getWin();
        var ctx = {
            sessionId: '',
            embedded: false,
            theme: '',
            host: '',
            city: '',
            returnUrl: ''
        };
        if (!win || !win.location || typeof URLSearchParams === 'undefined') {
            return ctx;
        }
        try {
            var params = new URLSearchParams(win.location.search || '');
            ctx.sessionId = params.get('projectSession') || '';
            ctx.embedded = params.get('embedded') === '1';
            var theme = params.get('theme') || '';
            ctx.theme = (theme === 'dark' || theme === 'light') ? theme : '';
            ctx.host = params.get('host') || '';
            ctx.city = params.get('city') || '';
            ctx.returnUrl = params.get('returnUrl') || '';
        } catch (_e) {
            // 忽略 URL 解析错误
        }
        return ctx;
    }

    function hasSessionParam() {
        var ctx = parseHostContext();
        return Boolean(ctx.sessionId);
    }

    function isLinked() {
        return _linked;
    }

    function isEmbedded() {
        return _embedded;
    }

    function getSession() {
        return _session;
    }

    function getHostContext() {
        return Object.assign({}, _hostCtx);
    }

    function setActiveMeta(meta) {
        if (!meta || typeof meta !== 'object') return;
        if (meta.cityId !== undefined) _activeMeta.cityId = String(meta.cityId || '').trim();
        if (meta.cityName !== undefined) _activeMeta.cityName = String(meta.cityName || '').trim();
        if (meta.title !== undefined) _activeMeta.title = String(meta.title || '').trim();
    }

    function stripRuntimeKeysFromProject(project) {
        var cloned = JSON.parse(JSON.stringify(project));
        if (cloned && Array.isArray(cloned.segments)) {
            for (var i = 0; i < cloned.segments.length; i++) {
                var seg = cloned.segments[i];
                if (!seg || typeof seg !== 'object') continue;
                delete seg._wayKeys;
                delete seg._aliasKeys;
            }
        }
        return cloned;
    }

    function getProjectModel() {
        var win = getWin();
        if (win && win.OpenMapEditor && win.OpenMapEditor.ProjectModel) return win.OpenMapEditor.ProjectModel;
        if (win && win.ProjectModel) return win.ProjectModel;
        try {
            return require('./project-model');
        } catch (_e) {
            return null;
        }
    }

    function getBundleExporter() {
        var win = getWin();
        if (win && win.OpenMapEditor && win.OpenMapEditor.BundleExporter) return win.OpenMapEditor.BundleExporter;
        if (win && win.BundleExporter) return win.BundleExporter;
        try {
            return require('../tools/bundle-exporter');
        } catch (_e) {
            return null;
        }
    }

    /**
     * 归一化外部传入的 OpenMap 工程载荷（兼容封套 / 原生工程 JSON / RMP JSON）
     * @param {Object} raw
     * @returns {{ project: Object, cityId: string, cityName: string, title: string }|null}
     */
    function normalizeProjectPayload(raw) {
        if (!raw || typeof raw !== 'object') return null;
        var win = getWin();
        var pm = getProjectModel();
        var cityId = '';
        var cityName = '';
        var title = '';
        var candidate = null;

        if (raw.type === ENVELOPE_TYPE && raw.project && typeof raw.project === 'object') {
            candidate = raw.project;
            cityId = String(raw.cityId || '').trim();
            cityName = String(raw.cityName || '').trim();
            title = String(raw.title || '').trim();
        } else if (
            win && win.OpenMapEditor && win.OpenMapEditor.RMPImporter &&
            typeof win.OpenMapEditor.RMPImporter.isRmpJson === 'function' &&
            win.OpenMapEditor.RMPImporter.isRmpJson(raw)
        ) {
            candidate = win.OpenMapEditor.RMPImporter.convert(raw, { name: raw.name || 'rmp-project' });
            title = String(raw.name || 'rmp-project').trim();
        } else if (raw.nodes && typeof raw.nodes === 'object' && Array.isArray(raw.lines)) {
            candidate = raw;
            cityId = String(raw.cityId || '').trim();
            cityName = String(raw.cityName || '').trim();
            title = String(raw.name || raw.title || '').trim();
        }

        if (!candidate) return null;
        var cloned = JSON.parse(JSON.stringify(candidate));
        var normalized = (pm && typeof pm.normalize === 'function') ? pm.normalize(cloned) : cloned;
        return {
            project: normalized,
            cityId: cityId,
            cityName: cityName,
            title: title
        };
    }

    /**
     * 构造确定性、无易变时间戳的 OpenMap 设计封套（保证宿主 canonicalize 脏检查稳定）
     * @param {Object} project
     * @param {Object} [meta]
     * @returns {Object|null}
     */
    function buildDesignEnvelope(project, meta) {
        if (!project || typeof project !== 'object') return null;
        var m = meta || {};
        var cleanProj = stripRuntimeKeysFromProject(project);
        var cityId = String(m.cityId !== undefined ? m.cityId : (_activeMeta.cityId || (_session && _session.cityId) || '')).trim();
        var cityName = String(m.cityName !== undefined ? m.cityName : (_activeMeta.cityName || (_session && _session.cityName) || '')).trim();
        var title = String(m.title !== undefined ? m.title : (_activeMeta.title || (_session && _session.nodeTitle) || '城市轨道交通线网图')).trim();
        return {
            type: ENVELOPE_TYPE,
            schemaVersion: ENVELOPE_SCHEMA_VERSION,
            cityId: cityId,
            cityName: cityName,
            title: title,
            project: cleanProj
        };
    }

    /**
     * 生成无 foreignObject、已固化 CSS 变量的纯净矢量预览 SVG
     * @param {SVGElement|null} svgEl
     * @param {Object} project
     * @returns {string}
     */
    function buildPreviewSvg(svgEl, project) {
        var exporter = getBundleExporter();
        if (!exporter || !project) return '';
        try {
            if (svgEl && typeof exporter.prepareCleanSvgClone === 'function' && typeof XMLSerializer !== 'undefined') {
                var prep = exporter.prepareCleanSvgClone(svgEl, project, { theme: 'light', backgroundColor: '#ffffff' });
                if (prep && prep.clone) {
                    var xml = new XMLSerializer().serializeToString(prep.clone);
                    if (typeof exporter.resolveCssVariables === 'function') {
                        xml = exporter.resolveCssVariables(xml, prep.palette);
                    }
                    return String(xml || '').replace(/^\s*<\?xml[\s\S]*?\?>\s*/i, '');
                }
            }
            if (typeof exporter.compileStandalonePrintSvg === 'function') {
                var compiled = exporter.compileStandalonePrintSvg(project, { theme: 'light', backgroundColor: '#ffffff' });
                return String(compiled || '').replace(/^\s*<\?xml[\s\S]*?\?>\s*/i, '');
            }
        } catch (err) {
            if (typeof console !== 'undefined' && console.warn) {
                console.warn('[HostBridge] 生成预览 SVG 失败:', err);
            }
        }
        return '';
    }

    function applyTheme(theme) {
        var doc = getDoc();
        var win = getWin();
        if (!doc || !doc.documentElement) return;
        var resolved = (theme === 'dark' || theme === 'light')
            ? theme
            : (win && win.matchMedia && win.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        doc.documentElement.setAttribute('data-theme', resolved);
        try {
            doc.documentElement.style.colorScheme = resolved;
        } catch (_e) { /* ignore */ }
        var toggle = doc.querySelector && doc.querySelector('cgo-theme-toggle');
        if (toggle) {
            if (typeof toggle._sync === 'function') toggle._sync(resolved);
            else if (typeof toggle.requestUpdate === 'function') toggle.requestUpdate();
        }
    }

    function initThemeListener() {
        if (_themeListenerAttached) return;
        var win = getWin();
        if (!win || typeof win.addEventListener !== 'function') return;
        _themeListenerAttached = true;

        var ctx = parseHostContext();
        if (ctx.theme) applyTheme(ctx.theme);

        win.addEventListener('message', function (ev) {
            if (!isTrustedOrigin(ev)) return;
            var data = ev && ev.data;
            if (!data || typeof data !== 'object') return;
            if (data.kind === 'cgo-theme-sync' || data.type === 'theme-change') {
                applyTheme(data.theme);
            }
        });
    }

    // =========================================================================
    // IndexedDB 与 BroadcastChannel（与 CGo-Vitool/core/project-bridge.js 同构）
    // =========================================================================

    function openDb(name, onUpgrade) {
        return new Promise(function (resolve) {
            var win = getWin();
            if (!win || typeof win.indexedDB === 'undefined') {
                resolve(null);
                return;
            }
            try {
                var req = win.indexedDB.open(name, 1);
                req.onupgradeneeded = function (ev) {
                    if (typeof onUpgrade === 'function') onUpgrade(ev.target.result);
                };
                req.onsuccess = function () { resolve(req.result); };
                req.onerror = function () { resolve(null); };
                req.onblocked = function () { resolve(null); };
            } catch (_e) {
                resolve(null);
            }
        });
    }

    function openBridgeDb() {
        return openDb(BRIDGE_DB_NAME, function (db) {
            if (!db.objectStoreNames.contains(BRIDGE_STORE_NAME)) {
                db.createObjectStore(BRIDGE_STORE_NAME, { keyPath: 'sessionId' });
            }
        });
    }

    function openProjectDb() {
        return openDb(PROJECT_DB_NAME, function (db) {
            if (!db.objectStoreNames.contains(PROJECT_STORE_NAME)) {
                db.createObjectStore(PROJECT_STORE_NAME, { keyPath: 'id' });
            }
            if (!db.objectStoreNames.contains('previews')) {
                db.createObjectStore('previews', { keyPath: 'hash' });
            }
        });
    }

    async function loadSessionRecord(sessionId) {
        if (!sessionId) return null;
        var db = await openBridgeDb();
        if (db) {
            var fromDb = await new Promise(function (resolve) {
                try {
                    var tx = db.transaction(BRIDGE_STORE_NAME, 'readonly');
                    var req = tx.objectStore(BRIDGE_STORE_NAME).get(sessionId);
                    req.onsuccess = function () {
                        try { db.close(); } catch (_e) { /* ignore */ }
                        resolve(req.result || null);
                    };
                    req.onerror = function () {
                        try { db.close(); } catch (_e) { /* ignore */ }
                        resolve(null);
                    };
                } catch (_e) {
                    try { db.close(); } catch (_e2) { /* ignore */ }
                    resolve(null);
                }
            });
            if (fromDb) return fromDb;
        }
        try {
            var win = getWin();
            var raw = win && win.localStorage ? win.localStorage.getItem(LS_PREFIX + sessionId) : null;
            return raw ? JSON.parse(raw) : null;
        } catch (_e) {
            return null;
        }
    }

    async function saveSessionRecord(record) {
        var payload = Object.assign({}, record, { updatedAt: Date.now() });
        try {
            var win = getWin();
            if (win && win.localStorage) {
                var slim = Object.assign({}, payload);
                delete slim.svgPreview;
                var raw = JSON.stringify(slim);
                if (raw.length <= 65536) {
                    win.localStorage.setItem(LS_PREFIX + payload.sessionId, raw);
                }
            }
        } catch (_e) { /* 忽略配额限制 */ }
        var db = await openBridgeDb();
        if (!db) return payload;
        return new Promise(function (resolve) {
            try {
                var tx = db.transaction(BRIDGE_STORE_NAME, 'readwrite');
                tx.objectStore(BRIDGE_STORE_NAME).put(payload);
                tx.oncomplete = function () {
                    try { db.close(); } catch (_e) { /* ignore */ }
                    resolve(payload);
                };
                tx.onerror = function () {
                    try { db.close(); } catch (_e) { /* ignore */ }
                    resolve(payload);
                };
                tx.onabort = function () {
                    try { db.close(); } catch (_e) { /* ignore */ }
                    resolve(payload);
                };
            } catch (_e) {
                try { db.close(); } catch (_e2) { /* ignore */ }
                resolve(payload);
            }
        });
    }

    function createChannel() {
        var win = getWin();
        if (!win || typeof win.BroadcastChannel === 'undefined') return null;
        try {
            return new win.BroadcastChannel(CHANNEL_NAME);
        } catch (_e) {
            return null;
        }
    }

    function broadcastProjectSync(projectId, source) {
        if (!projectId) return;
        var msg = {
            kind: 'cgo-project-store-updated',
            msgId: makeMsgId(),
            projectId: projectId,
            source: source || ENVELOPE_TYPE,
            action: 'updated',
            updatedAt: Date.now()
        };
        var ch = _bc || createChannel();
        var ephemeral = !_bc && Boolean(ch);
        if (ch) {
            try { ch.postMessage(msg); } catch (_e) { /* ignore */ }
            if (ephemeral) {
                try { ch.close(); } catch (_e) { /* ignore */ }
            }
        }
        var win = getWin();
        if (win && win.parent && win.parent !== win) {
            try { win.parent.postMessage(msg, getPostTargetOrigin()); } catch (_e) { /* ignore */ }
        }
    }

    async function saveNodeDirectToProjectDb(opts) {
        if (!opts || !opts.projectId || !opts.nodeId) return { ok: false, reason: 'missing_key' };
        var db = await openProjectDb();
        if (!db) return { ok: false, reason: 'db_unavailable' };
        var res = await new Promise(function (resolve) {
            try {
                var tx = db.transaction(PROJECT_STORE_NAME, 'readwrite');
                var store = tx.objectStore(PROJECT_STORE_NAME);
                var getReq = store.get(opts.projectId);
                var updated = false;
                getReq.onsuccess = function () {
                    var rec = getReq.result;
                    var proj = rec && rec.data;
                    if (!proj || !Array.isArray(proj.stations)) return;
                    for (var si = 0; si < proj.stations.length; si++) {
                        var st = proj.stations[si];
                        if (opts.stationId && st.id !== opts.stationId) continue;
                        var trees = Array.isArray(st.trees) ? st.trees : [];
                        for (var ti = 0; ti < trees.length; ti++) {
                            var tr = trees[ti];
                            if (opts.treeId && tr.id !== opts.treeId) continue;
                            var nodes = Array.isArray(tr.nodes) ? tr.nodes : [];
                            for (var ni = 0; ni < nodes.length; ni++) {
                                var node = nodes[ni];
                                if (node && node.id === opts.nodeId) {
                                    if (opts.design) node.design = opts.design;
                                    if (typeof opts.svgPreview === 'string' && opts.svgPreview) {
                                        node.customPreviewSvg = opts.svgPreview;
                                    }
                                    node.designState = 'customized';
                                    if (!node.production) node.production = {};
                                    node.production.status = 'editing';
                                    updated = true;
                                    break;
                                }
                            }
                            if (updated) break;
                        }
                        if (updated) break;
                    }
                    if (updated) {
                        store.put(Object.assign({}, rec, {
                            updatedAt: Date.now(),
                            data: proj
                        }));
                    }
                };
                tx.oncomplete = function () {
                    try { db.close(); } catch (_e) { /* ignore */ }
                    resolve({ ok: updated });
                };
                tx.onerror = function () {
                    try { db.close(); } catch (_e) { /* ignore */ }
                    resolve({ ok: false });
                };
                tx.onabort = function () {
                    try { db.close(); } catch (_e) { /* ignore */ }
                    resolve({ ok: false, reason: 'aborted' });
                };
            } catch (_e) {
                try { db.close(); } catch (_e2) { /* ignore */ }
                resolve({ ok: false });
            }
        });
        if (res.ok) broadcastProjectSync(opts.projectId, ENVELOPE_TYPE);
        return res;
    }

    function requestParentSession(sessionId) {
        return new Promise(function (resolve) {
            var win = getWin();
            if (!win || !win.parent || win.parent === win) {
                resolve(null);
                return;
            }
            var settled = false;
            var timer = setTimeout(function () {
                if (settled) return;
                settled = true;
                win.removeEventListener('message', onMsg);
                resolve(null);
            }, 900);
            var onMsg = function (ev) {
                if (!isTrustedOrigin(ev)) return;
                var data = ev && ev.data;
                if (data && data.kind === 'cgo-project-session-data' && data.sessionId === sessionId) {
                    if (settled) return;
                    settled = true;
                    clearTimeout(timer);
                    win.removeEventListener('message', onMsg);
                    resolve(data.session || null);
                }
            };
            win.addEventListener('message', onMsg);
            try {
                win.parent.postMessage({ kind: 'cgo-project-ready', sessionId: sessionId, toolId: ENVELOPE_TYPE, phase: 'handshake' }, getPostTargetOrigin());
            } catch (_e) {
                clearTimeout(timer);
                win.removeEventListener('message', onMsg);
                resolve(null);
            }
        });
    }

    function exportCurrentPayload(options) {
        var opts = options || {};
        var app = (typeof _hooks.getApp === 'function') ? _hooks.getApp() : null;
        var project = app && app.project ? app.project : null;
        if (!project) return { design: null, svgPreview: '' };
        var design = buildDesignEnvelope(project);
        var svgPreview = '';
        if (opts.includePreview !== false) {
            var svgEl = (typeof _hooks.getSvgEl === 'function') ? _hooks.getSvgEl() : null;
            svgPreview = buildPreviewSvg(svgEl, project);
        }
        return { design: design, svgPreview: svgPreview };
    }

    function getCurrentDirtyCount() {
        var win = getWin();
        var hm = win && win.OpenMapEditor && win.OpenMapEditor.HistoryManager;
        return (hm && typeof hm.getDirtyCount === 'function') ? hm.getDirtyCount() : 0;
    }

    async function saveToHost(options) {
        var opts = options || {};
        if (!_session || !_linked) return { ok: false, reason: 'not_linked' };
        var win = getWin();
        var payload = exportCurrentPayload();
        if (!payload.design) return { ok: false, reason: 'empty_project' };

        var nextSession = await saveSessionRecord(Object.assign({}, _session, {
            sessionId: _sessionId || _session.sessionId,
            cityId: payload.design.cityId || _session.cityId || '',
            cityName: payload.design.cityName || _session.cityName || '',
            design: payload.design,
            svgPreview: payload.svgPreview
        }));
        _session = nextSession;
        _sessionId = nextSession.sessionId || _sessionId;

        var msg = {
            kind: 'cgo-project-save',
            msgId: makeMsgId(),
            sessionId: _sessionId,
            projectId: _session.projectId || '',
            stationId: _session.stationId || '',
            treeId: _session.treeId || '',
            nodeId: _session.nodeId || '',
            toolId: ENVELOPE_TYPE,
            design: nextSession.design,
            svgPreview: nextSession.svgPreview || '',
            closeAfter: Boolean(opts.closeAfter),
            updatedAt: nextSession.updatedAt
        };

        // 独立新标签页模式下直接落盘 cgo_project_db，确保工程管理器关闭也不丢失回写
        if (!_embedded || !win || win.parent === win) {
            await saveNodeDirectToProjectDb(msg);
        }
        if (win && win.parent && win.parent !== win) {
            try { win.parent.postMessage(msg, getPostTargetOrigin()); } catch (_e) { /* ignore */ }
        }
        if (_bc) {
            try { _bc.postMessage(msg); } catch (_e) { /* ignore */ }
        }
        if (typeof _hooks.onDirtyReset === 'function') {
            try { _hooks.onDirtyReset(); } catch (_e) { /* ignore */ }
        }
        if (!opts.silent && typeof _hooks.showToast === 'function') {
            _hooks.showToast('已保存并同步回导向工程', 'success');
        }
        return Object.assign({ ok: true }, msg);
    }

    function returnToHost() {
        var win = getWin();
        if (!win) return;
        if (_embedded && win.parent && win.parent !== win) {
            try {
                win.parent.postMessage({ kind: 'cgo-project-close', sessionId: _sessionId }, getPostTargetOrigin());
                return;
            } catch (_e) { /* fallback */ }
        }
        if (win.opener && !win.opener.closed) {
            try {
                win.opener.focus();
                win.close();
                return;
            } catch (_e) { /* fallback */ }
        }
        if (_hostCtx.returnUrl) {
            try {
                var parsedRet = new URL(_hostCtx.returnUrl, win.location.href);
                if (['http:', 'https:'].indexOf(parsedRet.protocol) >= 0 && parsedRet.origin === win.location.origin) {
                    win.location.href = parsedRet.href;
                    return;
                }
            } catch (_e) { /* fallback */ }
        }
        var params = new URLSearchParams();
        if (_session && _session.projectId) params.set('projectId', _session.projectId);
        if (_session && _session.stationId) params.set('stationId', _session.stationId);
        if (_session && _session.nodeId) params.set('nodeId', _session.nodeId);
        var qs = params.toString();
        win.location.href = '../../../vitool/project.html' + (qs ? ('?' + qs) : '');
    }

    function notifyEscape() {
        var win = getWin();
        if (!_embedded || !_linked || !win || !win.parent || win.parent === win) return false;
        try {
            win.parent.postMessage({ kind: 'cgo-project-escape', sessionId: _sessionId }, getPostTargetOrigin());
            return true;
        } catch (_e) {
            return false;
        }
    }

    function updateLinkedUi() {
        var doc = getDoc();
        var win = getWin();
        if (!doc || !_linked || !_session) return;
        doc.documentElement.setAttribute('data-host-linked', '1');
        if (_embedded) doc.documentElement.setAttribute('data-embedded', '1');

        var labelParts = [_session.stationName, _session.nodeCode || _session.nodeTitle].filter(Boolean);
        var badge = doc.getElementById('hostBridgeBadge');
        var badgeText = doc.getElementById('hostBridgeLabel');
        if (badge) {
            badge.hidden = false;
            badge.title = '当前已连接导向工程：' + (labelParts.join(' · ') || '节点编辑');
        }
        if (badgeText) {
            badgeText.textContent = labelParts.length ? labelParts.join(' · ') : '工程联动';
        }

        var saveBtn = doc.getElementById('btnHeaderSave');
        if (saveBtn) {
            var span = saveBtn.querySelector('span');
            if (span) span.textContent = '保存回工程';
            saveBtn.title = '保存并同步回导向工程 (Ctrl+S)';
        }

        var retBtn = doc.getElementById('btnHostReturn');
        if (retBtn) {
            if (!_embedded || !win || win.parent === win) {
                retBtn.hidden = false;
                retBtn.onclick = function () { returnToHost(); };
            } else {
                retBtn.hidden = true;
            }
        }

        var safePill = doc.getElementById('safeModeIndicator');
        if (safePill) {
            safePill.innerHTML = '<cgo-icon name="link" size="11"></cgo-icon><span>工程联动 · 已连接导向工程</span>';
            safePill.title = '保存操作将通过同域桥接回传给导向工程节点';
        }
    }

    function buildProjectFromHostContext(session) {
        var pm = getProjectModel();
        if (!pm || typeof pm.createProject !== 'function') return null;
        var ctx = session && session.projectContext;
        if (!ctx || !Array.isArray(ctx.lines) || !ctx.lines.length) return null;
        var proj = pm.createProject(2000, 1500);
        proj.lines = ctx.lines.map(function (l, idx) {
            return {
                id: String(l.id || ('L' + (idx + 1))),
                name: String(l.nameCn || l.name || l.id || ('线路' + (idx + 1))),
                color: String(l.color || '#006098')
            };
        });
        var stName = String((session && session.stationName) || '').replace(/站$/, '').trim();
        if (stName) {
            var sid = String((session && session.stationId) || pm.nextId(proj, 'node'));
            proj.nodes[sid] = {
                id: sid,
                x: 1000,
                y: 750,
                cn: stName,
                en: '',
                type: 'dot',
                align: 'top',
                offset: { x: 0, y: 0 },
                hideLabel: false,
                textScale: null,
                notOpen: false
            };
        }
        return proj;
    }

    function hasRegisteredCity(cityId) {
        if (!cityId) return false;
        var win = getWin();
        return Boolean(win && win.CITY_REGISTRY && Object.prototype.hasOwnProperty.call(win.CITY_REGISTRY, cityId));
    }

    function attachMessageListener() {
        var win = getWin();
        if (!win || typeof win.addEventListener !== 'function') return;
        win.addEventListener('message', function (ev) {
            if (!isTrustedOrigin(ev)) return;
            var data = ev && ev.data;
            if (!data || typeof data !== 'object') return;
            if (!_linked) return;
            if (_sessionId && data.sessionId !== _sessionId) return;

            if (data.kind === 'cgo-project-trigger-save') {
                saveToHost({ closeAfter: Boolean(data.closeAfter) }).catch(function (err) {
                    if (win.parent && win.parent !== win) {
                        try {
                            win.parent.postMessage({
                                kind: 'cgo-project-save-error',
                                sessionId: _sessionId,
                                error: (err && err.message) || String(err)
                            }, getPostTargetOrigin());
                        } catch (_e) { /* ignore */ }
                    }
                });
            } else if (data.kind === 'cgo-project-inspect') {
                var exp = exportCurrentPayload({ includePreview: data.includePreview !== false });
                try {
                    ev.source && ev.source.postMessage({
                        kind: 'cgo-project-inspect-result',
                        requestId: data.requestId,
                        sessionId: _sessionId,
                        toolId: ENVELOPE_TYPE,
                        design: exp.design,
                        svgPreview: exp.svgPreview,
                        dirtyCount: getCurrentDirtyCount()
                    }, getPostTargetOrigin());
                } catch (_e) { /* ignore */ }
            } else if (data.kind === 'cgo-project-reload') {
                (async function () {
                    var ok = false;
                    var norm = normalizeProjectPayload(data.design);
                    if (norm && norm.project && typeof _hooks.loadProjectObject === 'function') {
                        try {
                            setActiveMeta({
                                cityId: norm.cityId || _activeMeta.cityId,
                                cityName: norm.cityName || _activeMeta.cityName,
                                title: norm.title || _activeMeta.title
                            });
                            await _hooks.loadProjectObject(norm.project, {
                                label: norm.title || _activeMeta.title || '线网图',
                                cityId: norm.cityId,
                                cityName: norm.cityName,
                                skipToast: true
                            });
                            if (_session) {
                                _session = await saveSessionRecord(Object.assign({}, _session, {
                                    design: buildDesignEnvelope(norm.project)
                                }));
                            }
                            ok = true;
                        } catch (_e) {
                            ok = false;
                        }
                    }
                    try {
                        ev.source && ev.source.postMessage({
                            kind: 'cgo-project-reloaded',
                            requestId: data.requestId,
                            sessionId: _sessionId,
                            ok: ok
                        }, getPostTargetOrigin());
                    } catch (_e2) { /* ignore */ }
                })();
            }
        });
    }

    async function init(hooks) {
        _hooks = hooks || {};
        initThemeListener();
        _hostCtx = parseHostContext();
        if (!_hostCtx.sessionId || _initialized) {
            return { linked: false };
        }
        _initialized = true;
        _sessionId = _hostCtx.sessionId;
        _embedded = _hostCtx.embedded;

        var session = await loadSessionRecord(_sessionId);
        if (!session) {
            session = await requestParentSession(_sessionId);
        }
        if (!session) {
            if (typeof _hooks.showToast === 'function') {
                _hooks.showToast('原工程联调会话已失效，当前以独立编辑模式打开', 'warning');
            }
            return { linked: false };
        }

        _session = session;
        _linked = true;
        _bc = createChannel();
        setActiveMeta({
            cityId: session.cityId || _hostCtx.city || '',
            cityName: session.cityName || '',
            title: session.nodeTitle || session.stationName || '城市轨道交通线网图'
        });

        updateLinkedUi();
        attachMessageListener();

        // 载入优先级：1) 节点已有设计 2) 城市模板 3) 工程线路骨架 4) 空白画布
        var loaded = false;
        if (session.design) {
            var norm = normalizeProjectPayload(session.design);
            if (norm && norm.project && typeof _hooks.loadProjectObject === 'function') {
                setActiveMeta({
                    cityId: norm.cityId || _activeMeta.cityId,
                    cityName: norm.cityName || _activeMeta.cityName,
                    title: norm.title || _activeMeta.title
                });
                await _hooks.loadProjectObject(norm.project, {
                    label: session.nodeTitle || norm.title || '线网图',
                    cityId: _activeMeta.cityId,
                    cityName: _activeMeta.cityName,
                    focusStationName: session.stationName || '',
                    skipToast: true
                });
                loaded = true;
            }
        }

        if (!loaded) {
            var cityCandidate = session.cityId || _hostCtx.city || '';
            if (cityCandidate && hasRegisteredCity(cityCandidate) && typeof _hooks.loadCityAsTemplate === 'function') {
                try {
                    await _hooks.loadCityAsTemplate(cityCandidate, {
                        stationName: session.stationName || '',
                        label: [session.cityName || cityCandidate, session.nodeTitle || '线网图'].filter(Boolean).join(' · '),
                        skipToast: true
                    });
                    loaded = true;
                } catch (err) {
                    if (typeof console !== 'undefined' && console.warn) {
                        console.warn('[HostBridge] 载入城市模板失败，回退工程骨架:', err);
                    }
                }
            }
        }

        if (!loaded) {
            var scaffold = buildProjectFromHostContext(session);
            if (scaffold && typeof _hooks.loadProjectObject === 'function') {
                await _hooks.loadProjectObject(scaffold, {
                    label: session.nodeTitle || '线网图',
                    cityId: _activeMeta.cityId,
                    cityName: _activeMeta.cityName,
                    skipToast: true
                });
                loaded = true;
            }
        }

        var win = getWin();
        if (win && win.parent && win.parent !== win) {
            var initExp = exportCurrentPayload();
            try {
                win.parent.postMessage({
                    kind: 'cgo-project-ready',
                    sessionId: _sessionId,
                    toolId: ENVELOPE_TYPE,
                    initialDesign: initExp.design
                }, getPostTargetOrigin());
            } catch (_e) { /* ignore */ }
        }

        return { linked: true, loaded: loaded, session: _session };
    }

    return {
        ENVELOPE_TYPE: ENVELOPE_TYPE,
        ENVELOPE_SCHEMA_VERSION: ENVELOPE_SCHEMA_VERSION,
        isTrustedOrigin: isTrustedOrigin,
        parseHostContext: parseHostContext,
        hasSessionParam: hasSessionParam,
        isLinked: isLinked,
        isEmbedded: isEmbedded,
        getSession: getSession,
        getHostContext: getHostContext,
        setActiveMeta: setActiveMeta,
        normalizeProjectPayload: normalizeProjectPayload,
        buildDesignEnvelope: buildDesignEnvelope,
        buildPreviewSvg: buildPreviewSvg,
        applyTheme: applyTheme,
        initThemeListener: initThemeListener,
        saveToHost: saveToHost,
        returnToHost: returnToHost,
        notifyEscape: notifyEscape,
        init: init
    };
});
