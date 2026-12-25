/**
 * CGo OpenMap - 城市门户数据与元数据模块 (Portal Data)
 * 纯原生 ES6 实现，负责城市拼音/缩写元数据、地理坐标、球面大圆测距、Logo 矢量包装及最近访问历史持久化
 */
(function () {
    'use strict';

    // 规范化并包装城市徽标；优先使用 CGoUI 官方原生收录城市图标（已内置 42+ 座城市），缺失时回退自定义 SVG 或通用列车图标。
    const CGO_BUILTIN_CITY_ICONS = new Set([
        'beijing', 'changchun', 'dalian', 'fuzhou', 'hefei', 'qingdao', 'shanghai', 'shenyang',
        'changsha', 'changzhou', 'chengdu', 'chongqing', 'dongguan', 'foshan', 'guangzhou', 'guiyang',
        'hangzhou', 'harbin', 'hongkong', 'jinan', 'kaohsiung', 'kunming', 'lanzhou', 'nanchang',
        'nanjing', 'nanning', 'nantong', 'ningbo', 'shijiazhuang', 'shenzhen', 'suzhou', 'taipei',
        'taiyuan', 'taoyuan', 'tianjin', 'wenzhou', 'wuhan', 'wuhu', 'wuxi', 'xiamen',
        'xian', 'zhengzhou',
        // 常用别名兼容
        'xianggang', 'taibei', 'gaoxiong', 'haerbin', 'xi-an'
    ]);

    // 城市拼音元数据与快速检索缩写对照表
    const CITY_LETTER_DATA = {
        'beijing': { letter: 'B', pinyin: 'Beijing', zh: '北京', pyInitials: 'bj' },
        'changchun': { letter: 'C', pinyin: 'Changchun', zh: '长春', pyInitials: 'cc' },
        'chuanxi': { letter: 'C', pinyin: 'Chuanxi', zh: '川西', pyInitials: 'cx' },
        'chuzhou': { letter: 'C', pinyin: 'Chuzhou', zh: '滁州', pyInitials: 'cz' },
        'dalian': { letter: 'D', pinyin: 'Dalian', zh: '大连', pyInitials: 'dl' },
        'dubai': { letter: 'D', pinyin: 'Dubai', zh: '迪拜', pyInitials: 'db' },
        'fuzhou': { letter: 'F', pinyin: 'Fuzhou', zh: '福州', pyInitials: 'fz' },
        'guiyang': { letter: 'G', pinyin: 'Guiyang', zh: '贵阳', pyInitials: 'gy' },
        'hanoi': { letter: 'H', pinyin: 'Hanoi', zh: '河内', pyInitials: 'hn' },
        'harbin': { letter: 'H', pinyin: 'Harbin', zh: '哈尔滨', pyInitials: 'heb,hrb' },
        'hefei': { letter: 'H', pinyin: 'Hefei', zh: '合肥', pyInitials: 'hf' },
        'hohhot': { letter: 'H', pinyin: 'Hohhot', zh: '呼和浩特', pyInitials: 'hhht' },
        'honghe': { letter: 'H', pinyin: 'Honghe', zh: '红河', pyInitials: 'hh' },
        'hongkong': { letter: 'H', pinyin: 'Hong Kong (Xianggang)', zh: '香港', pyInitials: 'hk,xg' },
        'huaian': { letter: 'H', pinyin: 'Huai\'an', zh: '淮安', pyInitials: 'ha' },
        'huangshi': { letter: 'H', pinyin: 'Huangshi', zh: '黄石', pyInitials: 'hs' },
        'jiaxing': { letter: 'J', pinyin: 'Jiaxing', zh: '嘉兴', pyInitials: 'jx' },
        'jinan': { letter: 'J', pinyin: 'Jinan', zh: '济南', pyInitials: 'jn' },
        'jinhua': { letter: 'J', pinyin: 'Jinhua', zh: '金华', pyInitials: 'jh' },
        'lanzhou': { letter: 'L', pinyin: 'Lanzhou', zh: '兰州', pyInitials: 'lz' },
        'liaoyuan': { letter: 'L', pinyin: 'Liaoyuan', zh: '辽源', pyInitials: 'ly' },
        'lijiang': { letter: 'L', pinyin: 'Lijiang', zh: '丽江', pyInitials: 'lj' },
        'luoyang': { letter: 'L', pinyin: 'Luoyang', zh: '洛阳', pyInitials: 'ly' },
        'macau': { letter: 'M', pinyin: 'Macau (Aomen)', zh: '澳門', pyInitials: 'am,mo,mac' },
        'nanchang': { letter: 'N', pinyin: 'Nanchang', zh: '南昌', pyInitials: 'nc' },
        'nanjing': { letter: 'N', pinyin: 'Nanjing', zh: '南京', pyInitials: 'nj' },
        'nanping': { letter: 'N', pinyin: 'Nanping', zh: '南平', pyInitials: 'np' },
        'pyongyang': { letter: 'P', pinyin: 'Pyongyang', zh: '平壤', pyInitials: 'pr' },
        'qingdao': { letter: 'Q', pinyin: 'Qingdao', zh: '青岛', pyInitials: 'qd' },
        'saigon': { letter: 'H', pinyin: 'Ho Chi Minh City (Saigon)', zh: '胡志明市', pyInitials: 'hzm,sg' },
        'sanya': { letter: 'S', pinyin: 'Sanya', zh: '三亚', pyInitials: 'sy' },
        'shanghai': { letter: 'S', pinyin: 'Shanghai', zh: '上海', pyInitials: 'sh' },
        'shenzhen': { letter: 'S', pinyin: 'Shenzhen', zh: '深圳', pyInitials: 'sz' },
        'shenyang': { letter: 'S', pinyin: 'Shenyang', zh: '沈阳', pyInitials: 'sy' },
        'shijiazhuang': { letter: 'S', pinyin: 'Shijiazhuang', zh: '石家庄', pyInitials: 'sjz' },
        'singapore': { letter: 'S', pinyin: 'Singapore (Xinjiapo)', zh: '新加坡', pyInitials: 'xjp,sg' },
        'suzhou': { letter: 'S', pinyin: 'Suzhou', zh: '苏州', pyInitials: 'sz' },
        'sydney': { letter: 'S', pinyin: 'Sydney (Xini)', zh: '悉尼', pyInitials: 'xn,syd' },
        'taichung': { letter: 'T', pinyin: 'Taichung', zh: '台中', pyInitials: 'tc' },
        'taizhou': { letter: 'T', pinyin: 'Taizhou', zh: '台州', pyInitials: 'tz' },
        'taiyuan': { letter: 'T', pinyin: 'Taiyuan', zh: '太原', pyInitials: 'ty' },
        'tianshui': { letter: 'T', pinyin: 'Tianshui', zh: '天水', pyInitials: 'ts' },
        'wenshan': { letter: 'W', pinyin: 'Wenshan', zh: '文山', pyInitials: 'ws' },
        'urumqi': { letter: 'W', pinyin: 'Wulumuqi (Urumqi)', zh: '乌鲁木齐', pyInitials: 'wlmq,urumqi' },
        'wuhu': { letter: 'W', pinyin: 'Wuhu', zh: '芜湖', pyInitials: 'wh' },
        'xiamen': { letter: 'X', pinyin: 'Xiamen', zh: '厦门', pyInitials: 'xm' },
        'xiangxi': { letter: 'X', pinyin: 'Xiangxi', zh: '湘西', pyInitials: 'xx' },
        'yancheng': { letter: 'Y', pinyin: 'Yancheng', zh: '盐城', pyInitials: 'yc' },
        'yibin': { letter: 'Y', pinyin: 'Yibin', zh: '宜宾', pyInitials: 'yb' }
    };

    /**
     * 获取城市拼音与字母元数据
     */
    function getCityMeta(city) {
        if (!city) return { letter: '#', pinyin: '', zh: '', pyInitials: '' };
        const id = (city.id || '').toLowerCase();
        const matched = CITY_LETTER_DATA[id];
        if (matched) return matched;
        const letter = (city.id || '#')[0].toUpperCase();
        return {
            letter: letter >= 'A' && letter <= 'Z' ? letter : '#',
            pinyin: city.id || '',
            zh: city.name || '',
            pyInitials: (city.id || '').slice(0, 3)
        };
    }

    /**
     * 格式化包装城市官方徽标或降级显示
     */
    function formatCityLogoSvg(cityOrSvg) {
        if (!cityOrSvg) return '<cgo-icon name="train" size="22"></cgo-icon>';
        let cityId = '';
        let rawSvg = '';
        if (typeof cityOrSvg === 'object') {
            cityId = (cityOrSvg.id || '').toLowerCase();
            rawSvg = cityOrSvg.svglogo || '';
        } else if (typeof cityOrSvg === 'string') {
            rawSvg = cityOrSvg;
        }
        const hasBuiltin = (name) => {
            if (!name) return false;
            if (CGO_BUILTIN_CITY_ICONS.has(name)) return true;
            if (window.CGO && typeof window.CGO.iconList === 'function') {
                return window.CGO.iconList().includes(name);
            }
            return false;
        };

        if (cityId && hasBuiltin(cityId)) {
            return `<cgo-icon name="${cityId}" size="22"></cgo-icon>`;
        }
        if (!rawSvg || typeof rawSvg !== 'string' || !rawSvg.trim()) {
            return '<cgo-icon name="train" size="22"></cgo-icon>';
        }
        let svg = rawSvg.trim();
        // 移除 XML 声明及 DOCTYPE (如果有)
        svg = svg.replace(/<\?xml[\s\S]*?\?>/gi, '').replace(/<!DOCTYPE[\s\S]*?>/gi, '').trim();
        // 若收录时去除了 viewBox，根据坐标特征智能赋予初始视口 (1000 级 vs 100 级)
        if (!/viewBox\s*=/i.test(svg)) {
            const pathDMatch = svg.match(/\bd=["']([^"']+)["']/i);
            const pathD = pathDMatch ? pathDMatch[1] : '';
            const nums = pathD.match(/-?\d+(?:\.\d+)?/g);
            const isLarge = nums && nums.some(n => Math.abs(parseFloat(n)) > 150);
            const initVb = isLarge ? '0 0 1024 1024' : '0 0 100 100';
            svg = svg.replace(/<svg\b/i, `<svg viewBox="${initVb}"`);
        }
        // 统一设置 width="22" height="22" fill="currentColor"，并剥离写死的固定尺寸和填充色
        svg = svg.replace(/<svg\b([^>]*)>/i, (match, attrs) => {
            let cleanAttrs = attrs
                .replace(/\s+(width|height|fill)\s*=\s*["'][^"']*["']/gi, '')
                .trim();
            return `<svg width="22" height="22" fill="currentColor" ${cleanAttrs}>`;
        });
        return svg;
    }

    // 城市地理中心坐标库 (WGS84 纬度与经度，用于球面大圆距离计算)
    const CITY_GEO_COORDS = {
        'beijing': { lat: 39.9042, lng: 116.4074 },
        'shanghai': { lat: 31.2304, lng: 121.4737 },
        'shenyang': { lat: 41.8057, lng: 123.4315 },
        'qingdao': { lat: 36.0671, lng: 120.3826 },
        'hefei': { lat: 31.8206, lng: 117.2272 },
        'sydney': { lat: -33.8688, lng: 151.2093 },
        'hongkong': { lat: 22.3193, lng: 114.1694 },
        'shenzhen': { lat: 22.5431, lng: 114.0579 },
        'dalian': { lat: 38.9140, lng: 121.6147 },
        'changchun': { lat: 43.8171, lng: 125.3235 },
        'fuzhou': { lat: 26.0745, lng: 119.2965 },
        'lanzhou': { lat: 36.0611, lng: 103.8343 },
        'harbin': { lat: 45.8038, lng: 126.5349 },
        'hohhot': { lat: 40.8427, lng: 111.7500 },
        'honghe': { lat: 23.3667, lng: 103.3833 },
        'dubai': { lat: 25.2048, lng: 55.2708 },
        'guiyang': { lat: 26.6470, lng: 106.6302 },
        'shijiazhuang': { lat: 38.0428, lng: 114.5149 },
        'sanya': { lat: 18.2528, lng: 109.5120 },
        'nanping': { lat: 27.3299, lng: 118.1777 },
        'liaoyuan': { lat: 42.9026, lng: 125.1451 },
        'wenshan': { lat: 23.3692, lng: 104.2440 },
        'macau': { lat: 22.1987, lng: 113.5439 },
        'nanjing': { lat: 32.0603, lng: 118.7969 },
        'nanchang': { lat: 28.6820, lng: 115.8579 },
        'jiaxing': { lat: 30.7460, lng: 120.7555 },
        'tianshui': { lat: 34.5809, lng: 105.7249 },
        'huaian': { lat: 33.5597, lng: 119.0322 },
        'huangshi': { lat: 30.2201, lng: 115.0385 },
        'taizhou': { lat: 28.6564, lng: 121.4208 },
        'suzhou': { lat: 31.2989, lng: 120.5853 },
        'pyongyang': { lat: 39.0392, lng: 125.7625 },
        'yibin': { lat: 28.7601, lng: 104.6432 },
        'taichung': { lat: 24.1477, lng: 120.6736 },
        'hanoi': { lat: 21.0285, lng: 105.8542 },
        'yancheng': { lat: 33.3474, lng: 120.1636 },
        'xiangxi': { lat: 28.3121, lng: 109.7397 },
        'jinhua': { lat: 29.0791, lng: 119.6474 },
        'wuhu': { lat: 31.3528, lng: 118.4329 },
        'lijiang': { lat: 26.8550, lng: 100.2277 },
        'saigon': { lat: 10.8231, lng: 106.6297 },
        'chuanxi': { lat: 30.9882, lng: 103.6194 },
        'xiamen': { lat: 24.4798, lng: 118.0894 },
        'singapore': { lat: 1.3521, lng: 103.8198 },
        'jinan': { lat: 36.6512, lng: 117.1201 },
        'chuzhou': { lat: 32.3017, lng: 118.3166 },
        'luoyang': { lat: 34.6197, lng: 112.4540 },
        'urumqi': { lat: 43.8256, lng: 87.6168 },
        'taiyuan': { lat: 37.8706, lng: 112.5489 }
    };

    /**
     * Haversine 大圆距离公式 (单位：公里)
     */
    function calculateDistanceKm(lat1, lon1, lat2, lon2) {
        const R = 6371; // 地球半径 (km)
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a =
            Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    /**
     * 格式化人类易读距离
     */
    function formatDistance(distKm) {
        if (!Number.isFinite(distKm) || distKm === Infinity) return '距离未知';
        if (distKm < 1) {
            return `${Math.round(distKm * 1000)} m`;
        }
        if (distKm < 10) {
            return `${distKm.toFixed(1)} km`;
        }
        return `${Math.round(distKm).toLocaleString()} km`;
    }

    // 最近浏览存储键与记录管理
    const RECENT_VIEWS_KEY = 'cgo_openmap_recent_views';

    /**
     * 记录城市访问历史，保持最近访问置顶
     */
    function recordCityVisit(cityId) {
        if (!cityId) return;
        try {
            let recents = [];
            const raw = localStorage.getItem(RECENT_VIEWS_KEY);
            if (raw) {
                try { recents = JSON.parse(raw); } catch (e) { recents = []; }
            }
            if (!Array.isArray(recents)) recents = [];
            // 过滤掉同城旧记录，将最新点开的城市收入并置于第一位
            recents = recents.filter(item => item && item.id !== cityId);
            recents.unshift({ id: String(cityId), time: Date.now() });
            if (recents.length > 60) recents = recents.slice(0, 60);
            localStorage.setItem(RECENT_VIEWS_KEY, JSON.stringify(recents));
        } catch (e) { }
    }

    /**
     * 读取最近访问历史列表
     */
    function getRecentVisits() {
        try {
            const raw = localStorage.getItem(RECENT_VIEWS_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch (e) { }
        // 首次访问兜底：若本地有激活城市偏好，则作为初始访问记录收录
        const fallbackCity = localStorage.getItem('cgo_openmap_city');
        if (fallbackCity) {
            const initRecord = [{ id: fallbackCity, time: Date.now() - 3600000 }];
            try { localStorage.setItem(RECENT_VIEWS_KEY, JSON.stringify(initRecord)); } catch (e) { }
            return initRecord;
        }
        return [];
    }

    /**
     * 格式化相对时间
     */
    function formatRelativeTime(timestamp) {
        if (!timestamp) return '近期';
        const now = Date.now();
        const diff = Math.max(0, now - timestamp);
        const minute = 60 * 1000;
        const hour = 60 * minute;
        const day = 24 * hour;

        if (diff < minute) return '刚刚';
        if (diff < hour) return `${Math.floor(diff / minute)}分钟前`;
        if (diff < day) return `${Math.floor(diff / hour)}小时前`;
        const days = Math.floor(diff / day);
        if (days === 1) return '昨天';
        if (days === 2) return '前天';
        if (days < 7) return `${days}天前`;
        const weeks = Math.floor(days / 7);
        if (weeks < 4) return `${weeks}周前`;
        const months = Math.floor(days / 30);
        if (months < 12) return `${months}个月前`;
        return `${Math.floor(days / 365)}年前`;
    }

    // 城市车站总数缓存表（用于概览页面次级排序：车站规模从多到少）
    const CITY_STATION_COUNTS = {
        'beijing': 510,
        'beijing_plan': 848,
        'shanghai': 414,
        'shenzhen': 359,
        'qingdao': 262,
        'nanjing': 259,
        'suzhou': 278,
        'shenyang': 224,
        'hefei': 211,
        'changchun': 203,
        'sydney': 198,
        'singapore': 188,
        'xiamen': 169,
        'dalian': 156,
        'jinan': 145,
        'lanzhou': 140,
        'fuzhou': 106,
        'hongkong': 99,
        'shijiazhuang': 79,
        'harbin': 77,
        'pyongyang': 60,
        'yibin': 56,
        'taichung': 49,
        'hohhot': 45,
        'honghe': 23,
        'chuanxi': 36,
        'wuhu': 35,
        'jinhua': 31,
        'huangshi': 30,
        'tianshui': 29,
        'huaian': 23,
        'sanya': 22,
        'hanoi': 23,
        'jiaxing': 21,
        'yancheng': 17,
        'taizhou': 15,
        'macau': 15,
        'saigon': 14,
        'nanping': 10,
        'wenshan': 10,
        'liaoyuan': 8,
        'xiangxi': 6,
        'lijiang': 5,
        'chuzhou': 10,
        'luoyang': 33,
        'urumqi': 32,
        'taiyuan': 46,
        'dubai': 53,
        'guiyang': 112,
        'nanchang': 113
    };

    /**
     * 获取城市车站总数
     */
    function getCityStationCount(city) {
        if (!city) return 0;
        if (typeof city.stationCount === 'number') return city.stationCount;
        const id = (city.id || '').toLowerCase();
        return CITY_STATION_COUNTS[id] || 0;
    }

    // 城市质量客观评分缓存表（严格对齐 docs/QUALITY_STANDARDS.md 第七节 Ground Truth）
    const CITY_QUALITY_SCORES = {
        'beijing': { score: 115, grade: 'S', visual: 35, engineering: 35, maintenance: 30, bonus: 15 },
        'shenyang': { score: 109, grade: 'S', visual: 34, engineering: 35, maintenance: 30, bonus: 10 },
        'qingdao': { score: 109, grade: 'S', visual: 35, engineering: 34, maintenance: 30, bonus: 10 },
        'shanghai': { score: 107, grade: 'S', visual: 34, engineering: 35, maintenance: 30, bonus: 8 },
        'fuzhou': { score: 107, grade: 'S', visual: 34, engineering: 35, maintenance: 30, bonus: 8 },
        'hongkong': { score: 106, grade: 'S', visual: 33, engineering: 31, maintenance: 30, bonus: 12 },
        'suzhou': { score: 103, grade: 'S', visual: 33, engineering: 34, maintenance: 28, bonus: 8 },
        'sydney': { score: 101, grade: 'S', visual: 33, engineering: 33, maintenance: 30, bonus: 5 },
        'beijing_plan': { score: 100, grade: 'S', visual: 33, engineering: 34, maintenance: 28, bonus: 5 },
        'singapore': { score: 97, grade: 'S', visual: 32, engineering: 31, maintenance: 29, bonus: 5 },
        'dalian': { score: 95, grade: 'S', visual: 33, engineering: 32, maintenance: 27, bonus: 3 },
        'pyongyang': { score: 95, grade: 'S', visual: 33, engineering: 31, maintenance: 27, bonus: 4 },
        'shenzhen': { score: 94, grade: 'A', visual: 32, engineering: 29, maintenance: 28, bonus: 5 },
        'xiamen': { score: 93, grade: 'A', visual: 30, engineering: 31, maintenance: 28, bonus: 4 },
        'changchun': { score: 93, grade: 'A', visual: 32, engineering: 32, maintenance: 27, bonus: 2 },
        'nanjing': { score: 92, grade: 'A', visual: 31, engineering: 31, maintenance: 28, bonus: 2 },
        'lanzhou': { score: 90, grade: 'A', visual: 31, engineering: 34, maintenance: 24, bonus: 1 },
        'hohhot': { score: 89, grade: 'A', visual: 31, engineering: 31, maintenance: 24, bonus: 3 },
        'harbin': { score: 87, grade: 'A', visual: 31, engineering: 31, maintenance: 24, bonus: 1 },
        'taichung': { score: 87, grade: 'A', visual: 30, engineering: 31, maintenance: 24, bonus: 2 },
        'yibin': { score: 86, grade: 'A', visual: 30, engineering: 30, maintenance: 23, bonus: 3 },
        'hanoi': { score: 85, grade: 'A', visual: 30, engineering: 30, maintenance: 24, bonus: 1 },
        'macau': { score: 85, grade: 'A', visual: 30, engineering: 30, maintenance: 24, bonus: 1 },
        'jinhua': { score: 84, grade: 'A', visual: 30, engineering: 30, maintenance: 23, bonus: 1 },
        'wuhu': { score: 83, grade: 'A', visual: 29, engineering: 29, maintenance: 23, bonus: 2 },
        'saigon': { score: 82, grade: 'A', visual: 29, engineering: 29, maintenance: 23, bonus: 1 },
        'chuanxi': { score: 82, grade: 'A', visual: 29, engineering: 28, maintenance: 23, bonus: 2 },
        'jiaxing': { score: 80, grade: 'A', visual: 28, engineering: 28, maintenance: 23, bonus: 1 },
        'huaian': { score: 80, grade: 'A', visual: 28, engineering: 28, maintenance: 23, bonus: 1 },
        'hefei': { score: 79, grade: 'B', visual: 25, engineering: 27, maintenance: 24, bonus: 3 },
        'jinan': { score: 78, grade: 'B', visual: 25, engineering: 25, maintenance: 24, bonus: 4 },
        'huangshi': { score: 78, grade: 'B', visual: 27, engineering: 27, maintenance: 23, bonus: 1 },
        'tianshui': { score: 78, grade: 'B', visual: 27, engineering: 27, maintenance: 23, bonus: 1 },
        'taizhou': { score: 78, grade: 'B', visual: 27, engineering: 27, maintenance: 23, bonus: 1 },
        'sanya': { score: 78, grade: 'B', visual: 27, engineering: 27, maintenance: 23, bonus: 1 },
        'yancheng': { score: 78, grade: 'B', visual: 27, engineering: 27, maintenance: 23, bonus: 1 },
        'xiangxi': { score: 78, grade: 'B', visual: 27, engineering: 27, maintenance: 23, bonus: 1 },
        'lijiang': { score: 77, grade: 'B', visual: 27, engineering: 26, maintenance: 23, bonus: 1 },
        'nanping': { score: 76, grade: 'B', visual: 26, engineering: 26, maintenance: 23, bonus: 1 },
        'luoyang': { score: 76, grade: 'B', visual: 26, engineering: 26, maintenance: 23, bonus: 1 },
        'urumqi': { score: 79, grade: 'B', visual: 28, engineering: 27, maintenance: 23, bonus: 1 },
        'taiyuan': { score: 79, grade: 'B', visual: 28, engineering: 27, maintenance: 23, bonus: 1 },
        'honghe': { score: 78, grade: 'B', visual: 27, engineering: 27, maintenance: 23, bonus: 1 },
        'dubai': { score: 79, grade: 'B', visual: 28, engineering: 27, maintenance: 23, bonus: 1 },
        'guiyang': { score: 78, grade: 'B', visual: 27, engineering: 27, maintenance: 23, bonus: 1 },
        'liaoyuan': { score: 75, grade: 'B', visual: 26, engineering: 26, maintenance: 23, bonus: 0 },
        'wenshan': { score: 75, grade: 'B', visual: 26, engineering: 26, maintenance: 23, bonus: 0 },
        'chuzhou': { score: 72, grade: 'B', visual: 26, engineering: 24, maintenance: 22, bonus: 0 },
        'nanchang': { score: 79, grade: 'B', visual: 28, engineering: 28, maintenance: 21, bonus: 2 },
        'shijiazhuang': { score: 67, grade: 'C', visual: 25, engineering: 22, maintenance: 20, bonus: 0 }
    };

    /**
     * 获取城市客观质量评分与梯队等级
     */
    function getCityQualityScore(city) {
        if (!city) return null;
        if (city.qualityScore && typeof city.qualityScore.score === 'number') return city.qualityScore;
        const id = (city.id || '').toLowerCase();
        return CITY_QUALITY_SCORES[id] || null;
    }

    // 挂载全局与模块对象
    window.recordCityVisit = recordCityVisit;

    window.PortalData = {
        CGO_BUILTIN_CITY_ICONS,
        CITY_LETTER_DATA,
        CITY_GEO_COORDS,
        CITY_STATION_COUNTS,
        CITY_QUALITY_SCORES,
        RECENT_VIEWS_KEY,
        getCityMeta,
        getCityStationCount,
        getCityQualityScore,
        formatCityLogoSvg,
        calculateDistanceKm,
        formatDistance,
        recordCityVisit,
        getRecentVisits,
        formatRelativeTime
    };
})();
