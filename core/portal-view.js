/**
 * CGo OpenMap - 城市门户视图与交互控制模块 (Portal View)
     * 纯原生 ES6 实现，负责首页 6 套视图（世界地图、时间总览、字母索引、距离最近、质量评分、最近浏览）的渲染、过滤、定位与交互
 */
(function () {
    'use strict';

    /**
     * 进入指定城市的线路图。
     * 先把选择写入本地偏好再跳转：部分静态服务器（如 npx serve 默认的 cleanUrls）
     * 会把 /main.html?city=xxx 重定向为 /main 并丢掉查询串，
     * 此时 city/data.js 会用本地偏好兜底，仍能打开正确城市而不是回退到北京。
     */
    window.enterCity = function (cityId) {
        if (!cityId) return;
        try {
            localStorage.setItem('cgo_openmap_city', String(cityId));
            if (window.PortalData && typeof window.PortalData.recordCityVisit === 'function') {
                window.PortalData.recordCityVisit(cityId);
            } else if (typeof window.recordCityVisit === 'function') {
                window.recordCityVisit(cityId);
            }
        } catch (e) { /* ignore */ }
        window.location.href = './main.html?city=' + encodeURIComponent(cityId);
    };

    function escAttr(val) {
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

    function calibrateCustomSvgEmblems(rootEl) {
        if (typeof requestAnimationFrame !== 'function') return;
        const scope = rootEl || document;
        if (!scope || typeof scope.querySelectorAll !== 'function') return;
        requestAnimationFrame(() => {
            scope.querySelectorAll('.city-emblem svg, .compact-emblem svg').forEach(svg => {
                if (svg.classList.contains('cgo-icon') || svg.dataset?.vbCalibrated === '1') return;
                try {
                    const bbox = svg.getBBox();
                    if (bbox && bbox.width > 0 && bbox.height > 0) {
                        svg.setAttribute('viewBox', `${bbox.x} ${bbox.y} ${bbox.width} ${bbox.height}`);
                        if (svg.dataset) svg.dataset.vbCalibrated = '1';
                    }
                } catch (e) { }
            });
        });
    }

    // CGoUI 标准 Toast 统一弹出调度器
    function showToast(message, type = 'info', duration = 2800) {
        if (window.CGO && typeof window.CGO.showToast === 'function') {
            window.CGO.showToast(message, type, duration);
        } else {
            console.log(`[CGoUI Toast (${type})]:`, message);
        }
    }

    // 运行时状态与缓存
    let userLocation = null;
    let locationLoading = false;
    let locationError = null;
    let cachedCitiesList = [];

    // 视图切换模式管理：'map'（墨卡托世界地图）| 'time'（卡片网格/概览）| 'alpha'（字母排序）| 'distance'（距离排序）| 'score'（评分排序）| 'recent'（最近浏览）
    const VIEW_MODE_KEY = 'cgo_openmap_city_sort_mode';

    /**
     * 解析初始视图模式：
     * 1. 优先读取 URL 查询参数（?tab=xxx、?view=xxx、?sort=xxx）与 hash 锚点（#xxx）；
     * 2. 若无上述特定参数（如直接点击桌面/启动台应用图标进入），严格遵循默认进入概览页面 ('time')。
     */
    function resolveInitialViewMode() {
        try {
            const params = new URLSearchParams(window.location.search);
            const modeParam = (params.get('tab') || params.get('view') || params.get('sort') || '').toLowerCase();
            const validModes = ['map', 'time', 'alpha', 'distance', 'score', 'recent'];
            if (validModes.includes(modeParam)) return modeParam;
            if (modeParam === 'world' || modeParam === 'geo') return 'map';
            if (modeParam === 'letter') return 'alpha';
            if (modeParam === 'dist') return 'distance';
            if (modeParam === 'quality' || modeParam === 'rank' || modeParam === 'rating') return 'score';

            const hash = (window.location.hash || '').replace('#', '').trim().toLowerCase();
            if (validModes.includes(hash)) return hash;
            if (hash === 'world' || hash === 'geo') return 'map';
            if (hash === 'letter') return 'alpha';
            if (hash === 'dist') return 'distance';
            if (hash === 'quality' || hash === 'rank' || hash === 'rating') return 'score';
        } catch (e) { }
        return 'map';
    }

    let currentViewMode = resolveInitialViewMode();

    // 快捷获取 PortalData 工具方法
    const D = () => window.PortalData || {};

    const FULLSCREEN_MAP_QUERY = '(max-width: 640px), (hover: none) and (pointer: coarse), (max-height: 560px)';

    function syncThemeColorMeta() {
        const attrTheme = document.documentElement.getAttribute('data-theme');
        const prefersDark = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches;
        const isDark = attrTheme === 'dark' || (attrTheme !== 'light' && prefersDark);
        const isFullScreenMap = currentViewMode === 'map' &&
            typeof window.matchMedia === 'function' &&
            window.matchMedia(FULLSCREEN_MAP_QUERY).matches;
        const color = isFullScreenMap
            ? (isDark ? '#172530' : '#f2f8fc')
            : (isDark ? '#1a1a1a' : '#f8f9fa');
        document.querySelectorAll('meta[name="theme-color"]').forEach(meta => {
            meta.setAttribute('content', color);
        });
    }

    function updateViewModeUI(mode) {
        currentViewMode = mode;
        document.documentElement.classList.toggle('portal-map-view', mode === 'map');
        syncThemeColorMeta();
        try { localStorage.setItem(VIEW_MODE_KEY, mode); } catch (e) { }

        const timeBtn = document.getElementById('view-mode-time');
        const mapBtn = document.getElementById('view-mode-map');
        const alphaBtn = document.getElementById('view-mode-alpha');
        const distBtn = document.getElementById('view-mode-distance');
        const scoreBtn = document.getElementById('view-mode-score');
        const recentBtn = document.getElementById('view-mode-recent');

        const gridView = document.getElementById('city-grid');
        const mapView = document.getElementById('city-map-container');
        const alphaView = document.getElementById('city-alpha-container');
        const distView = document.getElementById('city-distance-container');
        const scoreView = document.getElementById('city-score-container');
        const recentView = document.getElementById('city-recent-container');

        const modes = [
            { id: 'map', btn: mapBtn, view: mapView, display: 'block' },
            { id: 'time', btn: timeBtn, view: gridView, display: 'grid' },
            { id: 'alpha', btn: alphaBtn, view: alphaView, display: 'flex' },
            { id: 'distance', btn: distBtn, view: distView, display: 'flex' },
            { id: 'score', btn: scoreBtn, view: scoreView, display: 'flex' },
            { id: 'recent', btn: recentBtn, view: recentView, display: 'flex' }
        ];

        let activeViewEl = null;
        modes.forEach(item => {
            const isActive = item.id === mode;
            if (item.btn) {
                item.btn.classList.toggle('active', isActive);
                item.btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
            }
            if (item.view) {
                item.view.style.display = isActive ? item.display : 'none';
                if (isActive) activeViewEl = item.view;
            }
        });

        if (mode === 'map') {
            if (window.PortalMapView) window.PortalMapView.show(cachedCitiesList);
        } else if (window.PortalMapView) {
            window.PortalMapView.hide();
        }

        if (mode === 'distance') {
            if (!userLocation && !locationLoading && !locationError) {
                requestUserLocation();
            } else {
                renderDistanceView();
            }
        } else if (mode === 'recent') {
            renderRecentView();
        }
        if (activeViewEl) calibrateCustomSvgEmblems(activeViewEl);
    }

    function requestUserLocation() {
        if (!navigator.geolocation) {
            locationLoading = false;
            locationError = { code: 0, message: '您的浏览器不支持地理位置定位服务。' };
            renderDistanceView();
            showToast('您的浏览器不支持地理位置定位服务', 'warning');
            return;
        }
        locationLoading = true;
        locationError = null;
        renderDistanceView();

        navigator.geolocation.getCurrentPosition(
            (pos) => {
                userLocation = {
                    lat: pos.coords.latitude,
                    lng: pos.coords.longitude
                };
                locationLoading = false;
                locationError = null;
                renderDistanceView();
                showToast('已获取当前位置，已按距离排序', 'success');
            },
            (err) => {
                locationLoading = false;
                let msg = '无法获取当前位置，请检查浏览器的位置权限设置。';
                if (err.code === 1) {
                    msg = '您已拒绝位置权限。请在浏览器设置中允许位置访问后重试。';
                } else if (err.code === 2) {
                    msg = '网络定位失败，暂时无法确定当前位置信息。';
                } else if (err.code === 3) {
                    msg = '获取位置超时，请检查网络连接后重试。';
                }
                locationError = { code: err.code, message: msg };
                renderDistanceView();
                showToast(msg, 'warning');
            },
            { timeout: 10000, enableHighAccuracy: false, maximumAge: 300000 }
        );
    }

    // 渲染视图 1：按状态与车站规模排序的卡片网格
    function renderTimeView(cities) {
        const grid = document.getElementById('city-grid');
        if (!grid) return;

        const dataTool = D();
        const formatLogo = dataTool.formatCityLogoSvg || ((c) => '<cgo-icon name="train" size="22"></cgo-icon>');
        const getStationCount = (c) => {
            if (typeof c.stationCount === 'number') return c.stationCount;
            if (dataTool.getCityStationCount) return dataTool.getCityStationCount(c);
            return 0;
        };

        // 状态一级优先级：demo -> active -> updating
        const STATUS_ORDER = {
            'demo': 1,
            'active': 2,
            'updating': 3
        };
        const getStatusRank = (status) => STATUS_ORDER[status] || 99;

        // 过滤掉 offline 城市（不上线）
        const safeCities = (cities || []).filter(c => c && c.status !== 'offline');

        // 概览页面卡片排序：demo -> active -> updating
        // active 和 updating 的众多城市里，按照城市车站数目多少进行二级排序 (从多到少降序)
        const sorted = [...safeCities].sort((a, b) => {
            const rankA = getStatusRank(a.status);
            const rankB = getStatusRank(b.status);
            if (rankA !== rankB) {
                return rankA - rankB;
            }
            // 二级排序：按车站数目从多到少 (降序)
            const countA = getStationCount(a);
            const countB = getStationCount(b);
            if (countB !== countA) {
                return countB - countA;
            }
            // 三级保序：按录入时间升序
            const timeA = new Date(a.registerDate || '1970-01-01').getTime();
            const timeB = new Date(b.registerDate || '1970-01-01').getTime();
            return timeA - timeB;
        });

        // 关联城市紧随：注册项可用 sortAfter 指定锚点城市 ID（如滁州紧随南京），
        // 让线网关联的邻城在概览中相邻展示；锚点不存在时按原排序保持不动。
        const sortedIds = new Set(sorted.map(c => c.id));
        const followers = new Map();
        sorted.forEach(c => {
            if (c.sortAfter && sortedIds.has(c.sortAfter) && c.sortAfter !== c.id) {
                if (!followers.has(c.sortAfter)) followers.set(c.sortAfter, []);
                followers.get(c.sortAfter).push(c);
            }
        });
        const ordered = [];
        sorted.forEach(c => {
            if (c.sortAfter && sortedIds.has(c.sortAfter) && c.sortAfter !== c.id) return;
            ordered.push(c);
            (followers.get(c.id) || []).forEach(f => ordered.push(f));
        });

        grid.innerHTML = ordered.map(city => {
            const isRecruiting = city.status === 'recruiting' || (city.maintainers && city.maintainers.some(m => m.isRecruiting));

            // 根据注册表 status 决定胶囊框内容与视觉样式：
            // demo - 核心范例
            // active - 已上线
            // updating - 更新中
            // offline - 不显示胶囊
            let badgeClass = 'badge-success';
            let badgeIcon = 'check-circle';
            let badgeText = '已上线';
            let showBadge = true;

            if (city.status === 'demo') {
                badgeClass = 'badge-primary';
                badgeIcon = 'sparkle';
                badgeText = '核心范例';
            } else if (city.status === 'updating') {
                badgeClass = 'badge-warning';
                badgeIcon = 'refresh';
                badgeText = '更新中';
            } else if (city.status === 'offline') {
                showBadge = false;
            } else if (city.status === 'recruiting' || isRecruiting) {
                badgeClass = 'badge-warning';
                badgeIcon = 'sparkle';
                badgeText = '招募主理人';
            } else if (city.status === 'active') {
                badgeClass = 'badge-success';
                badgeIcon = 'check-circle';
                badgeText = '已上线';
            } else {
                badgeClass = 'badge-success';
                badgeIcon = 'check-circle';
                badgeText = '已上线';
            }

            // 主理团队展示
            let maintainersHtml = '';
            const maintainers = Array.isArray(city.maintainers) ? city.maintainers : [];

            if (isRecruiting && maintainers.length === 1 && maintainers[0].isRecruiting) {
                maintainersHtml = `
                    <div class="maintainer-recruiting-bar">
                        <div class="recruiting-tag">
                            <cgo-icon name="sparkle" size="13"></cgo-icon>
                            <span>城市主理人虚位以待</span>
                        </div>
                        <a href="${maintainers[0].github || 'https://github.com/NokiaimuL/CGo-OpenMap/blob/main/CONTRIBUTING.md'}" target="_blank" rel="noopener noreferrer" class="recruiting-link" onclick="event.stopPropagation()">
                            <span>认领该城市</span>
                            <cgo-icon name="arrow-right" size="11"></cgo-icon>
                        </a>
                    </div>
                `;
            } else {
                maintainersHtml = `
                    <div class="maintainers-list">
                        ${maintainers.map(m => {
                    const ghBtn = m.github ? `
                                <a href="${m.github}" target="_blank" rel="noopener noreferrer" class="maintainer-gh" title="${m.name} 的 GitHub" onclick="event.stopPropagation()">
                                    <cgo-icon name="code" size="12"></cgo-icon>
                                    <span>GitHub</span>
                                </a>
                            ` : '';
                    return `
                                <div class="maintainer-item">
                                    <div class="maintainer-profile">
                                        <span class="maintainer-name">${m.name}</span>
                                        ${m.role ? `<span class="maintainer-role">${m.role}</span>` : ''}
                                    </div>
                                    ${ghBtn}
                                </div>
                            `;
                }).join('')}
                    </div>
                `;
            }

            // 官方参考链接
            const officialLinkHtml = city.officialMapUrl ? `
                <a href="${city.officialMapUrl}" target="_blank" rel="noopener noreferrer" class="city-meta-link" title="官方地铁运营单位线网参考" onclick="event.stopPropagation()">
                    <cgo-icon name="external" size="12"></cgo-icon>
                    <span>${city.officialMapLabel || "官方参考"}</span>
                </a>
            ` : '';

            const targetUrl = `./main.html?city=${city.id}`;

            return `
                <div class="city-card glass-card" onclick="window.enterCity('${city.id}')" title="进入 ${city.name} 交互线路图">
                    <div class="liquid-glass-effect"></div>
                    <div>
                        <div class="city-card-header">
                            <div class="city-identity">
                                <span class="city-name">${city.name}</span>
                                <span class="city-code-tag">${city.nameEn || city.id.toUpperCase()}</span>
                            </div>
                            <div class="city-badges-box">
                                ${showBadge ? `
                                <span class="badge ${badgeClass}">
                                    <cgo-icon name="${badgeIcon}" size="12"></cgo-icon>
                                    <span>${badgeText}</span>
                                </span>` : ''}
                                <div class="city-emblem">
                                    ${formatLogo(city)}
                                </div>
                            </div>
                        </div>

                        <div class="city-meta">
                            <div class="city-meta-item">
                                <cgo-icon name="calendar" size="13"></cgo-icon>
                                <span>录入时间：${city.registerDate || '近期'}</span>
                            </div>
                            ${officialLinkHtml}
                        </div>

                        <p class="city-desc">${city.description || '暂无城市线网描述。'}</p>
                    </div>

                    <div>
                        <div class="city-maintainers-box">
                            <div class="maintainers-header">
                                <cgo-icon name="user" size="13"></cgo-icon>
                                <span>主理团队</span>
                            </div>
                            ${maintainersHtml}
                        </div>

                        <div class="card-action">
                            <a class="btn btn-primary btn-enter" href="${targetUrl}" onclick="event.preventDefault()"${city.themeColor ? ` style="background-color: ${city.themeColor}; border-color: ${city.themeColor};"` : ''}>
                                <span>探索 ${city.name} 线路图</span>
                                <cgo-icon name="arrow-right" size="15" class="enter-arrow"></cgo-icon>
                            </a>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // 渲染视图 2：按字母排序的紧凑列表
    function renderAlphaView(cities) {
        const container = document.getElementById('city-alpha-container');
        if (!container) return;

        const dataTool = D();
        const getMeta = dataTool.getCityMeta || (() => ({ letter: '#', pinyin: '', pyInitials: '' }));
        const formatLogo = dataTool.formatCityLogoSvg || ((c) => '<cgo-icon name="train" size="22"></cgo-icon>');

        // 过滤掉 offline 城市（不上线）
        const safeCities = (cities || []).filter(c => c && c.status !== 'offline');

        // 字母排序：A-Z 首字母优先，同字母按 pinyin/id 排序
        const sorted = [...safeCities].sort((a, b) => {
            const metaA = getMeta(a);
            const metaB = getMeta(b);
            if (metaA.letter !== metaB.letter) {
                return metaA.letter.localeCompare(metaB.letter);
            }
            return (metaA.pinyin || a.id).localeCompare(metaB.pinyin || b.id);
        });

        // 按首字母分桶归组
        const groups = {};
        sorted.forEach(city => {
            const letter = getMeta(city).letter;
            if (!groups[letter]) groups[letter] = [];
            groups[letter].push(city);
        });

        const letters = Object.keys(groups).sort();

        // 1. 顶部快速索引条 (A-Z 导航按钮与实时检索输入框)
        const navButtonsHtml = letters.map(letter => `
            <button type="button" class="alpha-nav-item" data-letter="${letter}" title="跳转到字母 ${letter}">
                ${letter}
            </button>
        `).join('');

        const quickbarHtml = `
            <div class="alpha-quickbar glass-surface">
                <div class="alpha-letter-nav" id="alpha-letter-nav">
                    ${navButtonsHtml}
                </div>
                <div class="search-input-wrapper alpha-search-box">
                    <span class="search-icon">
                        <cgo-icon name="search" size="14"></cgo-icon>
                    </span>
                    <input type="text" id="alpha-search-input" class="form-control" placeholder="输入拼音/缩写/城市名快速查找..." autocomplete="off" spellcheck="false" aria-label="搜索城市">
                    <button type="button" class="search-clear-btn" id="alpha-search-clear" title="清空搜索" style="display: none;" aria-label="清空搜索">
                        <cgo-icon name="close" size="14"></cgo-icon>
                    </button>
                </div>
            </div>
        `;

        // 2. 字母分组及其紧凑条目
        const groupsHtml = letters.map(letter => {
            const groupCities = groups[letter];
            const itemsHtml = groupCities.map(city => {
                const meta = getMeta(city);
                const searchKeys = `${city.name} ${city.id} ${meta.pinyin} ${meta.pyInitials || ''}`.toLowerCase();

                let maintainerSnippet = '';
                if (Array.isArray(city.maintainers) && city.maintainers.length > 0) {
                    if (city.maintainers[0].isRecruiting) {
                        maintainerSnippet = '主理人招募中';
                    } else {
                        maintainerSnippet = `主理: ${city.maintainers[0].name}`;
                    }
                } else {
                    maintainerSnippet = '主理人招募中';
                }

                return `
                    <div class="city-compact-item glass-card" onclick="window.enterCity('${city.id}')" title="进入 ${city.name} 线路图" data-city-id="${city.id}" data-search-keys="${searchKeys}" tabindex="0" role="button">
                        <div class="liquid-glass-effect"></div>
                        <div class="compact-main-info">
                            <div class="compact-emblem">
                                ${formatLogo(city)}
                            </div>
                            <div class="compact-text-box">
                                <div class="compact-city-title">
                                    <span class="compact-city-name">${city.name}</span>
                                    <span class="compact-city-code">${city.id.toUpperCase()}</span>
                                </div>
                                ${maintainerSnippet ? `<div class="compact-meta-maintainer">${maintainerSnippet}</div>` : ''}
                            </div>
                        </div>
                        <div class="compact-action">
                            <span class="btn btn-primary compact-enter-btn"${city.themeColor ? ` style="background-color: ${city.themeColor}; border-color: ${city.themeColor};"` : ''}>
                                <span>进入</span>
                                <cgo-icon name="arrow-right" size="12" class="compact-enter-arrow"></cgo-icon>
                            </span>
                        </div>
                    </div>
                `;
            }).join('');

            const isMulti = groupCities.length > 1;
            return `
                <div class="alpha-group${isMulti ? ' alpha-group-multi' : ''}" id="alpha-group-${letter}" data-letter="${letter}">
                    <div class="alpha-group-header">
                        <span class="alpha-letter-badge">${letter}</span>
                        <span class="alpha-group-count">${groupCities.length} 个城市</span>
                    </div>
                    <div class="alpha-group-items">
                        ${itemsHtml}
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = `
            ${quickbarHtml}
            <div class="alpha-groups-list" id="alpha-groups-list">
                ${groupsHtml}
            </div>
            <div class="alpha-empty-state" id="alpha-empty-state" style="display: none;">
                <cgo-icon name="help" size="32"></cgo-icon>
                <p>未找到匹配的城市，可尝试搜索其他拼音或中文名</p>
            </div>
        `;

        // 绑定快速跳转事件
        container.querySelectorAll('.alpha-nav-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const letter = btn.dataset.letter;
                const groupEl = document.getElementById('alpha-group-' + letter);
                if (groupEl) {
                    groupEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });

        // 绑定实时过滤搜索
        const searchInput = document.getElementById('alpha-search-input');
        const clearBtn = document.getElementById('alpha-search-clear');
        const emptyState = document.getElementById('alpha-empty-state');
        const groupEls = container.querySelectorAll('.alpha-group');
        const allItems = container.querySelectorAll('.city-compact-item');

        function filterCities() {
            const q = (searchInput.value || '').trim().toLowerCase();
            if (clearBtn) clearBtn.style.display = q ? 'flex' : 'none';

            let totalVisible = 0;
            groupEls.forEach(group => {
                const items = group.querySelectorAll('.city-compact-item');
                let groupVisible = 0;
                items.forEach(item => {
                    const keys = item.dataset.searchKeys || '';
                    const match = !q || keys.includes(q);
                    item.style.display = match ? 'flex' : 'none';
                    if (match) groupVisible++;
                });
                group.style.display = groupVisible > 0 ? '' : 'none';
                totalVisible += groupVisible;
            });

            if (emptyState) emptyState.style.display = totalVisible === 0 ? 'flex' : 'none';
        }

        if (searchInput) searchInput.addEventListener('input', filterCities);
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                if (searchInput) {
                    searchInput.value = '';
                    searchInput.focus();
                    filterCities();
                }
            });
        }

        // 键盘辅助
        allItems.forEach(item => {
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const cityId = item.dataset.cityId;
                    if (cityId) window.enterCity(cityId);
                }
            });
        });
    }

    // 渲染视图 3：按距离由近到远排序的紧凑列表
    function renderDistanceView() {
        const container = document.getElementById('city-distance-container');
        if (!container) return;

        const dataTool = D();
        const coordsMap = dataTool.CITY_GEO_COORDS || {};
        const calcDist = dataTool.calculateDistanceKm || (() => Infinity);
        const formatDist = dataTool.formatDistance || (() => '距离未知');
        const getMeta = dataTool.getCityMeta || (() => ({ letter: '#', pinyin: '', pyInitials: '' }));
        const formatLogo = dataTool.formatCityLogoSvg || ((c) => '<cgo-icon name="train" size="22"></cgo-icon>');

        if (locationLoading) {
            container.innerHTML = `
                <div class="distance-state-box glass-card">
                    <div class="liquid-glass-effect"></div>
                    <div class="distance-loading-content">
                        <cgo-icon name="location" size="36" class="location-pulse-icon"></cgo-icon>
                        <div class="distance-state-text">
                            <h4>正在获取您的地理位置...</h4>
                            <p>请在浏览器弹出提示时允许位置访问，系统将自动计算所有入驻城市与您的直线距离并由近到远排序。</p>
                        </div>
                    </div>
                </div>
            `;
            return;
        }

        if (locationError) {
            container.innerHTML = `
                <div class="distance-state-box glass-card">
                    <div class="liquid-glass-effect"></div>
                    <div class="distance-error-content">
                        <cgo-icon name="warning" size="36" style="color: var(--warning-color, #f59e0b);"></cgo-icon>
                        <div class="distance-state-text">
                            <h4>未能获取地理位置</h4>
                            <p>${locationError.message}</p>
                        </div>
                        <button type="button" class="btn btn-primary" id="retry-location-btn">
                            <cgo-icon name="refresh" size="14"></cgo-icon>
                            <span>重新尝试定位</span>
                        </button>
                    </div>
                </div>
            `;
            const retryBtn = container.querySelector('#retry-location-btn');
            if (retryBtn) retryBtn.addEventListener('click', requestUserLocation);
            return;
        }

        if (!userLocation) {
            requestUserLocation();
            return;
        }

        // 过滤掉 offline 城市并计算各城市与用户位置的距离并升序排序
        const safeCities = (cachedCitiesList || []).filter(c => c && c.status !== 'offline');
        const sortedWithDist = safeCities.map(city => {
            const coords = coordsMap[city.id];
            let dist = Infinity;
            if (coords && typeof coords.lat === 'number' && typeof coords.lng === 'number') {
                dist = calcDist(userLocation.lat, userLocation.lng, coords.lat, coords.lng);
            }
            return { city, dist };
        }).sort((a, b) => a.dist - b.dist);

        const quickbarHtml = `
            <div class="alpha-quickbar glass-surface">
                <div class="distance-loc-info">
                    <cgo-icon name="location" size="14"></cgo-icon>
                    <span>已获取您的位置 · 按距您由近到远排序</span>
                    <button type="button" class="btn btn-info btn-xs relocate-btn" id="distance-relocate-btn" title="重新获取最新定位">
                        <cgo-icon name="refresh" size="12"></cgo-icon>
                        <span>重新定位</span>
                    </button>
                </div>
                <div class="search-input-wrapper alpha-search-box">
                    <span class="search-icon">
                        <cgo-icon name="search" size="14"></cgo-icon>
                    </span>
                    <input type="text" id="distance-search-input" class="form-control" placeholder="在距离排序中查找城市..." autocomplete="off" spellcheck="false" aria-label="搜索城市">
                    <button type="button" class="search-clear-btn" id="distance-search-clear" title="清空搜索" style="display: none;" aria-label="清空搜索">
                        <cgo-icon name="close" size="14"></cgo-icon>
                    </button>
                </div>
            </div>
        `;

        const itemsHtml = sortedWithDist.map(({ city, dist }) => {
            const meta = getMeta(city);
            const searchKeys = `${city.name} ${city.id} ${meta.pinyin} ${meta.pyInitials || ''}`.toLowerCase();
            const distFormatted = formatDist(dist);

            let maintainerSnippet = '';
            if (Array.isArray(city.maintainers) && city.maintainers.length > 0) {
                if (city.maintainers[0].isRecruiting) {
                    maintainerSnippet = '主理人招募中';
                } else {
                    maintainerSnippet = `主理: ${city.maintainers[0].name}`;
                }
            } else {
                maintainerSnippet = '主理人招募中';
            }

            return `
                <div class="city-compact-item glass-card" onclick="window.enterCity('${city.id}')" title="进入 ${city.name} 线路图（${distFormatted}）" data-city-id="${city.id}" data-search-keys="${searchKeys}" tabindex="0" role="button">
                    <div class="liquid-glass-effect"></div>
                    <div class="compact-main-info">
                        <div class="compact-emblem">
                            ${formatLogo(city)}
                        </div>
                        <div class="compact-text-box">
                            <div class="compact-city-title">
                                <span class="compact-city-name">${city.name}</span>
                                <span class="compact-city-code">${city.id.toUpperCase()}</span>
                            </div>
                            <div class="compact-meta-maintainer">${maintainerSnippet}</div>
                            <div class="compact-badge-row">
                                <span class="compact-meta-badge compact-dist-badge" title="与您的直线距离">
                                    <cgo-icon name="location" size="10"></cgo-icon>
                                    <span>${distFormatted}</span>
                                </span>
                            </div>
                        </div>
                    </div>
                    <div class="compact-action">
                        <span class="btn btn-primary compact-enter-btn"${city.themeColor ? ` style="background-color: ${city.themeColor}; border-color: ${city.themeColor};"` : ''}>
                            <span>进入</span>
                            <cgo-icon name="arrow-right" size="12" class="compact-enter-arrow"></cgo-icon>
                        </span>
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = `
            ${quickbarHtml}
            <div class="distance-items-grid" id="distance-items-grid">
                ${itemsHtml}
            </div>
            <div class="alpha-empty-state" id="distance-empty-state" style="display: none;">
                <cgo-icon name="help" size="32"></cgo-icon>
                <p>未找到匹配的城市</p>
            </div>
        `;

        // 重新定位按钮
        const relocateBtn = container.querySelector('#distance-relocate-btn');
        if (relocateBtn) {
            relocateBtn.addEventListener('click', () => {
                showToast('正在重新获取位置...', 'info');
                requestUserLocation();
            });
        }

        // 实时搜索过滤
        const searchInput = container.querySelector('#distance-search-input');
        const clearBtn = container.querySelector('#distance-search-clear');
        const emptyState = container.querySelector('#distance-empty-state');
        const allItems = container.querySelectorAll('.city-compact-item');

        function filterDistanceCities() {
            const q = (searchInput.value || '').trim().toLowerCase();
            if (clearBtn) clearBtn.style.display = q ? 'flex' : 'none';
            let totalVisible = 0;
            allItems.forEach(item => {
                const keys = item.dataset.searchKeys || '';
                const match = !q || keys.includes(q);
                item.style.display = match ? 'flex' : 'none';
                if (match) totalVisible++;
            });
            if (emptyState) emptyState.style.display = totalVisible === 0 ? 'flex' : 'none';
        }

        if (searchInput) searchInput.addEventListener('input', filterDistanceCities);
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                if (searchInput) {
                    searchInput.value = '';
                    searchInput.focus();
                    filterDistanceCities();
                }
            });
        }

        // 键盘支持
        allItems.forEach(item => {
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const cityId = item.dataset.cityId;
                    if (cityId) window.enterCity(cityId);
                }
            });
        });

        if (currentViewMode === 'distance') calibrateCustomSvgEmblems(container);
    }

    // 渲染视图 4：按质量客观评分由高到低排序（梯队分组紧凑列表）
    function renderScoreView(cities) {
        const container = document.getElementById('city-score-container');
        if (!container) return;

        const dataTool = D();
        const getMeta = dataTool.getCityMeta || (() => ({ letter: '#', pinyin: '', pyInitials: '' }));
        const formatLogo = dataTool.formatCityLogoSvg || (() => '<cgo-icon name="train" size="22"></cgo-icon>');
        const getScoreInfo = dataTool.getCityQualityScore || (() => null);
        const getStationCount = (c) => {
            if (typeof c.stationCount === 'number') return c.stationCount;
            if (dataTool.getCityStationCount) return dataTool.getCityStationCount(c);
            return 0;
        };

        const safeCities = (cities || []).filter(c => c && c.status !== 'offline');

        const scoredEntries = safeCities.map(city => {
            const info = getScoreInfo(city);
            const hasScore = info && typeof info.score === 'number';
            return {
                city,
                info,
                scoreVal: hasScore ? info.score : -1,
                gradeKey: hasScore ? (info.grade || 'U') : 'U',
                stationCount: getStationCount(city)
            };
        }).sort((a, b) => {
            if (b.scoreVal !== a.scoreVal) return b.scoreVal - a.scoreVal;
            if (b.stationCount !== a.stationCount) return b.stationCount - a.stationCount;
            const timeA = new Date(a.city.registerDate || '1970-01-01').getTime();
            const timeB = new Date(b.city.registerDate || '1970-01-01').getTime();
            return timeA - timeB;
        });

        scoredEntries.forEach((entry, idx) => {
            entry.rank = (idx > 0 && entry.scoreVal === scoredEntries[idx - 1].scoreVal)
                ? scoredEntries[idx - 1].rank
                : idx + 1;
        });

        const TIERS = [
            { id: 'S', shortLabel: 'S 级', label: 'S 级 · 标杆示范城市', range: '≥95 分', icon: 'sparkle' },
            { id: 'A', shortLabel: 'A 级', label: 'A 级 · 优质成熟城市', range: '80–94 分', icon: 'check-circle' },
            { id: 'B', shortLabel: 'B 级', label: 'B 级 · 合格可用城市', range: '70–79 分', icon: 'info' },
            { id: 'C', shortLabel: 'C 级', label: 'C 级 · 观察整改城市', range: '60–69 分', icon: 'warning' },
            { id: 'D', shortLabel: 'D 级', label: 'D 级 · 待整改城市', range: '<60 分', icon: 'warning' },
            { id: 'U', shortLabel: '待评', label: '待评定城市', range: '未评分', icon: 'info' }
        ];

        const tierBuckets = {};
        TIERS.forEach(t => { tierBuckets[t.id] = []; });
        scoredEntries.forEach(entry => {
            const key = tierBuckets[entry.gradeKey] ? entry.gradeKey : 'U';
            tierBuckets[key].push(entry);
        });

        const activeTiers = TIERS.filter(t => tierBuckets[t.id].length > 0);

        const navButtonsHtml = activeTiers.map((tier, idx) => `
            <button type="button" class="alpha-nav-item score-nav-item${idx === 0 ? ' active' : ''}" data-tier="${tier.id}" title="跳转到 ${tier.label}（${tier.range}）">
                <span>${tier.shortLabel}</span>
            </button>
        `).join('');

        const quickbarHtml = `
            <div class="alpha-quickbar glass-surface">
                <div class="score-tier-nav" id="score-tier-nav">
                    ${navButtonsHtml}
                </div>
                <div class="search-input-wrapper alpha-search-box">
                    <span class="search-icon">
                        <cgo-icon name="search" size="14"></cgo-icon>
                    </span>
                    <input type="text" id="score-search-input" class="form-control" placeholder="搜索城市、拼音或梯队（如 S级）..." autocomplete="off" spellcheck="false" aria-label="在评分排序中搜索城市">
                    <button type="button" class="search-clear-btn" id="score-search-clear" title="清空搜索" style="display: none;" aria-label="清空搜索">
                        <cgo-icon name="close" size="14"></cgo-icon>
                    </button>
                </div>
            </div>
        `;

        const groupsHtml = activeTiers.map(tier => {
            const groupEntries = tierBuckets[tier.id];
            const itemsHtml = groupEntries.map(({ city, info, gradeKey, rank, stationCount }) => {
                const meta = getMeta(city);
                const gradeLabel = gradeKey === 'U' ? '待评定' : `${gradeKey}级`;
                const gradeSpaced = gradeKey === 'U' ? '待评定' : `${gradeKey} 级`;
                const searchKeys = `${city.name} ${city.id} ${meta.pinyin} ${meta.pyInitials || ''} ${gradeLabel} ${gradeSpaced} ${gradeKey}`.toLowerCase();

                let maintainerSnippet = '主理人招募中';
                if (Array.isArray(city.maintainers) && city.maintainers.length > 0) {
                    maintainerSnippet = city.maintainers[0].isRecruiting
                        ? '主理人招募中'
                        : `主理: ${city.maintainers[0].name}`;
                }
                if (stationCount > 0) {
                    maintainerSnippet += ` · ${stationCount} 站`;
                }

                const scoreText = info && typeof info.score === 'number'
                    ? `${info.score} 分`
                    : '待评定';
                const breakdownTitle = info && typeof info.score === 'number'
                    ? `美观 ${info.visual} · 工程 ${info.engineering} · 维护 ${info.maintenance} · 特色 +${info.bonus}`
                    : '暂无质量评分记录';
                const safeId = escAttr(city.id);
                const safeName = escAttr(city.name);
                const safeMaintainer = escAttr(maintainerSnippet);
                const safeBreakdown = escAttr(breakdownTitle);
                const safeKeys = escAttr(searchKeys);
                const themeClr = safeCssColor(city.themeColor);
                const btnStyle = themeClr ? ` style="background-color: ${themeClr}; border-color: ${themeClr};"` : '';

                return `
                    <div class="city-compact-item glass-card" title="进入 ${safeName} 线路图（${escAttr(scoreText)}）" data-city-id="${safeId}" data-search-keys="${safeKeys}" tabindex="0" role="button">
                        <div class="liquid-glass-effect"></div>
                        <div class="compact-main-info">
                            <span class="score-rank-num" aria-label="第 ${rank} 名">#${rank}</span>
                            <div class="compact-emblem">
                                ${formatLogo(city)}
                            </div>
                            <div class="compact-text-box">
                                <div class="compact-city-title">
                                    <span class="compact-city-name">${safeName}</span>
                                    <span class="compact-city-code">${escAttr(String(city.id || '').toUpperCase())}</span>
                                </div>
                                <div class="compact-meta-maintainer">${safeMaintainer}</div>
                                <div class="compact-badge-row">
                                    <span class="compact-meta-badge compact-score-badge grade-${escAttr(gradeKey)}" title="${safeBreakdown}">
                                        <cgo-icon name="star" size="12"></cgo-icon>
                                        <span>${escAttr(scoreText)}</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div class="compact-action">
                            <span class="btn btn-primary compact-enter-btn"${btnStyle}>
                                <span>进入</span>
                                <cgo-icon name="arrow-right" size="12" class="compact-enter-arrow"></cgo-icon>
                            </span>
                        </div>
                    </div>
                `;
            }).join('');

            return `
                <div class="alpha-group score-group alpha-group-multi" id="score-group-${escAttr(tier.id)}" data-tier="${escAttr(tier.id)}">
                    <div class="alpha-group-header">
                        <span class="alpha-letter-badge score-tier-badge grade-${escAttr(tier.id)}">
                            <cgo-icon name="${escAttr(tier.icon)}" size="12"></cgo-icon>
                        </span>
                        <span class="compact-city-name">${escAttr(tier.label)}</span>
                        <span class="score-tier-range">${escAttr(tier.range)}</span>
                        <span class="alpha-group-count">${groupEntries.length} 个城市</span>
                    </div>
                    <div class="alpha-group-items">
                        ${itemsHtml}
                    </div>
                </div>
            `;
        }).join('');

        container.innerHTML = `
            ${quickbarHtml}
            <div class="alpha-groups-list" id="score-groups-list">
                ${groupsHtml}
            </div>
            <div class="alpha-empty-state" id="score-empty-state" style="display: none;">
                <cgo-icon name="help" size="32"></cgo-icon>
                <p>未找到匹配的城市，可尝试搜索其他拼音、中文名或梯队</p>
            </div>
        `;

        const navBtns = container.querySelectorAll('.score-nav-item');
        navBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                if (btn.disabled) return;
                navBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const tierId = btn.dataset.tier;
                const groupEl = document.getElementById('score-group-' + tierId);
                if (groupEl) {
                    groupEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });

        const searchInput = document.getElementById('score-search-input');
        const clearBtn = document.getElementById('score-search-clear');
        const emptyState = document.getElementById('score-empty-state');
        const groupEls = container.querySelectorAll('.score-group');
        const allItems = container.querySelectorAll('.city-compact-item');

        function filterScoreCities() {
            const q = (searchInput.value || '').trim().toLowerCase();
            const qCompact = q.replace(/\s+/g, '');
            if (clearBtn) clearBtn.style.display = q ? 'flex' : 'none';

            let totalVisible = 0;
            const visibleTiers = new Set();
            groupEls.forEach(group => {
                const items = group.querySelectorAll('.city-compact-item');
                let groupVisible = 0;
                items.forEach(item => {
                    const keys = item.dataset.searchKeys || '';
                    const match = !q || keys.includes(q) || (qCompact && keys.replace(/\s+/g, '').includes(qCompact));
                    item.style.display = match ? 'flex' : 'none';
                    if (match) groupVisible++;
                });
                group.style.display = groupVisible > 0 ? '' : 'none';
                if (groupVisible > 0 && group.dataset.tier) visibleTiers.add(group.dataset.tier);
                totalVisible += groupVisible;
            });

            let firstVisibleBtn = null;
            let activeStillVisible = false;
            navBtns.forEach(btn => {
                const hasVisible = visibleTiers.has(btn.dataset.tier);
                btn.disabled = !hasVisible;
                btn.style.display = hasVisible ? '' : 'none';
                if (hasVisible && !firstVisibleBtn) firstVisibleBtn = btn;
                if (!hasVisible) btn.classList.remove('active');
                else if (btn.classList.contains('active')) activeStillVisible = true;
            });
            if (!activeStillVisible && firstVisibleBtn) firstVisibleBtn.classList.add('active');

            if (emptyState) emptyState.style.display = totalVisible === 0 ? 'flex' : 'none';
        }

        if (searchInput) searchInput.addEventListener('input', filterScoreCities);
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                if (searchInput) {
                    searchInput.value = '';
                    searchInput.focus();
                    filterScoreCities();
                }
            });
        }

        allItems.forEach(item => {
            item.addEventListener('click', () => {
                const cityId = item.dataset.cityId;
                if (cityId) window.enterCity(cityId);
            });
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const cityId = item.dataset.cityId;
                    if (cityId) window.enterCity(cityId);
                }
            });
        });
    }

    // 渲染视图 5：最近浏览紧凑列表 (按时间区间分类)
    function renderRecentView() {
        const container = document.getElementById('city-recent-container');
        if (!container) return;

        const dataTool = D();
        const visits = (dataTool.getRecentVisits ? dataTool.getRecentVisits() : []);
        const cityMap = new Map(cachedCitiesList.map(c => [c.id, c]));
        const validVisits = visits.filter(v => cityMap.has(v.id) && cityMap.get(v.id).status !== 'offline');

        if (validVisits.length === 0) {
            container.innerHTML = `
                <div class="alpha-empty-state glass-card" style="padding: 48px 24px; text-align: center;">
                    <div class="liquid-glass-effect"></div>
                    <cgo-icon name="time" size="36"></cgo-icon>
                    <h3 style="font-size: 16px; font-weight: 700; margin: 12px 0 6px 0; color: var(--text-main);">暂无最近浏览记录</h3>
                    <p style="font-size: 13px; color: var(--text-light); max-width: 420px; margin: 0 auto; line-height: 1.5;">
                        在“城市总览”或“字母排序”中点击进入任意城市，即可在此自动收录并分类，方便随时快速重访。
                    </p>
                </div>
            `;
            return;
        }

        // 分类逻辑（1. 最近(<3天)；2. 3天前(3~7天)；3. 一周或更久(>=7天)）
        const now = Date.now();
        const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;
        const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

        const groups = {
            recent: { title: '最近', items: [] },
            days3: { title: '3天前', items: [] },
            week_plus: { title: '一周或更久', items: [] }
        };

        validVisits.forEach(v => {
            const city = cityMap.get(v.id);
            const diff = Math.max(0, now - (v.time || 0));
            if (diff < THREE_DAYS_MS) {
                groups.recent.items.push({ city, time: v.time });
            } else if (diff < SEVEN_DAYS_MS) {
                groups.days3.items.push({ city, time: v.time });
            } else {
                groups.week_plus.items.push({ city, time: v.time });
            }
        });

        const quickbarHtml = `
            <div class="alpha-quickbar glass-surface">
                <div class="recent-bar-info">
                    <cgo-icon name="time" size="14"></cgo-icon>
                    <span>已记录 ${validVisits.length} 个历史浏览城市</span>
                    <button type="button" class="btn btn-info btn-xs recent-clear-all-btn" id="recent-clear-all-btn" title="清空全部浏览历史">
                        <cgo-icon name="delete" size="12"></cgo-icon>
                        <span>清空记录</span>
                    </button>
                </div>
                <div class="search-input-wrapper alpha-search-box">
                    <span class="search-icon">
                        <cgo-icon name="search" size="14"></cgo-icon>
                    </span>
                    <input type="text" id="recent-search-input" class="form-control" placeholder="在最近浏览中查找..." autocomplete="off" spellcheck="false" aria-label="搜索城市">
                    <button type="button" class="search-clear-btn" id="recent-search-clear" title="清空搜索" style="display: none;" aria-label="清空搜索">
                        <cgo-icon name="close" size="14"></cgo-icon>
                    </button>
                </div>
            </div>
        `;

        const getMeta = dataTool.getCityMeta || (() => ({ letter: '#', pinyin: '', pyInitials: '' }));
        const formatLogo = dataTool.formatCityLogoSvg || ((c) => '<cgo-icon name="train" size="22"></cgo-icon>');
        const formatTime = dataTool.formatRelativeTime || (() => '近期');

        const groupKeys = ['recent', 'days3', 'week_plus'];
        let groupsHtml = '';

        groupKeys.forEach(key => {
            const group = groups[key];
            if (group.items.length === 0) return;

            const itemsHtml = group.items.map(({ city, time }) => {
                const meta = getMeta(city);
                const searchKeys = `${city.name} ${city.id} ${meta.pinyin} ${meta.pyInitials || ''}`.toLowerCase();
                const timeFormatted = formatTime(time);

                let maintainerSnippet = '';
                if (Array.isArray(city.maintainers) && city.maintainers.length > 0) {
                    if (city.maintainers[0].isRecruiting) {
                        maintainerSnippet = '主理人招募中';
                    } else {
                        maintainerSnippet = `主理: ${city.maintainers[0].name}`;
                    }
                } else {
                    maintainerSnippet = '主理人招募中';
                }

                return `
                    <div class="city-compact-item glass-card" onclick="window.enterCity('${city.id}')" title="进入 ${city.name} 线路图（${timeFormatted}浏览）" data-city-id="${city.id}" data-search-keys="${searchKeys}" tabindex="0" role="button">
                        <div class="liquid-glass-effect"></div>
                        <div class="compact-main-info">
                            <div class="compact-emblem">
                                ${formatLogo(city)}
                            </div>
                            <div class="compact-text-box">
                                <div class="compact-city-title">
                                    <span class="compact-city-name">${city.name}</span>
                                    <span class="compact-city-code">${city.id.toUpperCase()}</span>
                                </div>
                                <div class="compact-meta-maintainer">${maintainerSnippet}</div>
                                <div class="compact-badge-row">
                                    <span class="compact-meta-badge compact-time-badge" title="最近访问时间">
                                        <cgo-icon name="time" size="10"></cgo-icon>
                                        <span>${timeFormatted}</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div class="compact-action">
                            <span class="btn btn-primary compact-enter-btn"${city.themeColor ? ` style="background-color: ${city.themeColor}; border-color: ${city.themeColor};"` : ''}>
                                <span>进入</span>
                                <cgo-icon name="arrow-right" size="12" class="compact-enter-arrow"></cgo-icon>
                            </span>
                        </div>
                    </div>
                `;
            }).join('');

            groupsHtml += `
                <div class="alpha-group alpha-group-multi recent-group" data-group="${key}">
                    <div class="alpha-group-header">
                        <span class="alpha-letter-badge recent-group-badge">
                            <cgo-icon name="time" size="12"></cgo-icon>
                        </span>
                        <span style="font-weight: 700; font-size: 13.5px; color: var(--text-main);">${group.title}</span>
                        <span class="alpha-group-count">${group.items.length} 个城市</span>
                    </div>
                    <div class="alpha-group-items">
                        ${itemsHtml}
                    </div>
                </div>
            `;
        });

        container.innerHTML = `
            ${quickbarHtml}
            <div class="alpha-groups-list" id="recent-groups-list">
                ${groupsHtml}
            </div>
            <div class="alpha-empty-state" id="recent-empty-state" style="display: none;">
                <cgo-icon name="help" size="32"></cgo-icon>
                <p>未在最近浏览中找到匹配的城市</p>
            </div>
        `;

        // 清空记录按钮
        const clearAllBtn = container.querySelector('#recent-clear-all-btn');
        if (clearAllBtn) {
            clearAllBtn.addEventListener('click', () => {
                const key = dataTool.RECENT_VIEWS_KEY || 'cgo_openmap_recent_views';
                try { localStorage.setItem(key, '[]'); } catch (e) { }
                renderRecentView();
                showToast('已清空全部最近浏览记录', 'info');
            });
        }

        // 实时搜索过滤
        const searchInput = container.querySelector('#recent-search-input');
        const clearBtn = container.querySelector('#recent-search-clear');
        const emptyState = container.querySelector('#recent-empty-state');
        const groupEls = container.querySelectorAll('.recent-group');

        function filterRecentCities() {
            const q = (searchInput.value || '').trim().toLowerCase();
            if (clearBtn) clearBtn.style.display = q ? 'flex' : 'none';
            let totalVisible = 0;
            groupEls.forEach(group => {
                const items = group.querySelectorAll('.city-compact-item');
                let groupVisible = 0;
                items.forEach(item => {
                    const keys = item.dataset.searchKeys || '';
                    const match = !q || keys.includes(q);
                    item.style.display = match ? 'flex' : 'none';
                    if (match) groupVisible++;
                });
                group.style.display = groupVisible > 0 ? '' : 'none';
                totalVisible += groupVisible;
            });
            if (emptyState) emptyState.style.display = totalVisible === 0 ? 'flex' : 'none';
        }

        if (searchInput) searchInput.addEventListener('input', filterRecentCities);
        if (clearBtn) {
            clearBtn.addEventListener('click', () => {
                if (searchInput) {
                    searchInput.value = '';
                    searchInput.focus();
                    filterRecentCities();
                }
            });
        }

        // 键盘支持
        container.querySelectorAll('.city-compact-item').forEach(item => {
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    const cityId = item.dataset.cityId;
                    if (cityId) window.enterCity(cityId);
                }
            });
        });

        if (currentViewMode === 'recent') calibrateCustomSvgEmblems(container);
    }

    /**
     * 门户初始化主函数
     */
    function initPortal() {
        const registry = window.CITY_REGISTRY || {};
        // 仅展示有效上线与更新中城市；标记隐藏、下架或 offline（不上线）的城市在所有门户视图中均不展示
        const cities = Object.values(registry).filter(city => !city.hidden && city.status !== 'delisted' && city.status !== 'offline');
        cachedCitiesList = cities;

        const countBadge = document.getElementById('city-count-badge');
        if (countBadge) {
            countBadge.textContent = `已收录 ${cities.length} 个城市`;
        }

        // 预先渲染各套视图
        renderTimeView(cities);
        renderAlphaView(cities);
        renderScoreView(cities);

        // 绑定 6 种视图切换按钮（地图 / 总览 / 字母排序 / 距离排序 / 评分排序 / 最近浏览）
        const mapBtn = document.getElementById('view-mode-map');
        const timeBtn = document.getElementById('view-mode-time');
        const alphaBtn = document.getElementById('view-mode-alpha');
        const distBtn = document.getElementById('view-mode-distance');
        const scoreBtn = document.getElementById('view-mode-score');
        const recentBtn = document.getElementById('view-mode-recent');

        if (mapBtn) mapBtn.addEventListener('click', () => updateViewModeUI('map'));
        if (timeBtn) timeBtn.addEventListener('click', () => updateViewModeUI('time'));
        if (alphaBtn) alphaBtn.addEventListener('click', () => updateViewModeUI('alpha'));
        if (distBtn) distBtn.addEventListener('click', () => updateViewModeUI('distance'));
        if (scoreBtn) scoreBtn.addEventListener('click', () => updateViewModeUI('score'));
        if (recentBtn) recentBtn.addEventListener('click', () => updateViewModeUI('recent'));

        // 初始化当前选中的视图（支持从 URL 参数或 shortcuts 中直达指定 tab）
        currentViewMode = resolveInitialViewMode();
        updateViewModeUI(currentViewMode);

        // 监听明暗主题切换与系统配色变化，保持浏览器顶栏/底栏 theme-color 与当前视图背景无缝衔接
        if (typeof MutationObserver === 'function') {
            new MutationObserver(syncThemeColorMeta).observe(document.documentElement, {
                attributes: true,
                attributeFilter: ['data-theme']
            });
        }
        if (typeof window.matchMedia === 'function') {
            const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
            if (typeof darkQuery.addEventListener === 'function') {
                darkQuery.addEventListener('change', syncThemeColorMeta);
            }
            const fsQuery = window.matchMedia(FULLSCREEN_MAP_QUERY);
            if (typeof fsQuery.addEventListener === 'function') {
                fsQuery.addEventListener('change', syncThemeColorMeta);
            }
        }

        // 监听浏览器前进/后退或 Hash 锚点变化切换对应视图
        window.addEventListener('popstate', () => {
            const mode = resolveInitialViewMode();
            if (mode !== currentViewMode) {
                updateViewModeUI(mode);
            }
        });

        // 为当前可见视图中的去 viewBox 自定义 SVG 图标执行边界校准
        calibrateCustomSvgEmblems(document);
    }

    // DOM 就绪后自启动
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initPortal);
    } else {
        initPortal();
    }

    window.PortalView = {
        initPortal,
        updateViewModeUI,
        renderTimeView,
        renderAlphaView,
        renderDistanceView,
        renderScoreView,
        renderRecentView,
        requestUserLocation,
        showToast
    };
})();
