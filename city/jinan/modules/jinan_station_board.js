/**
 * CGo OpenMap - 济南「泉城出行」车站信息板专属模块
 * (city/jinan/modules/jinan_station_board.js)
 *
 * 设计说明：
 * 1. 单模块、单页签：在车站信息板新增「泉城出行」独立选项卡，集中承载济南线网的四类
 *    专属内容——历史文旅名胜、运行时刻与预计进站、换乘走行与地面微循环接驳、
 *    站台立体结构与母婴室 / AED 设施；
 * 2. 按站裁剪：文旅词条、换乘走行、地面接驳均按车站 ID 命中；没有对应数据的车站
 *    自动隐藏该板块，运行时刻、站台结构与设施指南则给出通用兜底，页签不会留白；
 * 3. 诚信边界：时刻与行车间隔是参考值，进站倒计时按行车间隔推算并明确标注「非实时」；
 *    换乘耗时按换乘形式估算并标注依据；设施与公交以现场公示为准，不伪造精确数据；
 * 4. 纯原生前端：仅使用原生 ES6+、DOM API 与 CGoUI 的 <cgo-icon> 组件，不引入任何
 *    框架、打包器或后端服务；所有图标均为 CGoUI 矢量图标，不使用 Emoji；
 * 5. 主题适配：颜色全部走 --text-main / --text-light / --primary-color 等主题变量，
 *    亮色与暗色模式共用一套样式。
 *
 * 数据来源：city/jinan/data_station_board.js（随本模块通过 document.write 同步加载）。
 *
 * @event cgo:city-module-ready
 * @property {{ cityId: string, moduleId: string }} detail
 */
(function () {
    "use strict";

    const MODULE_ID = "jinan-station-guide";
    const TAB_ID = "jinan-guide";
    const STYLE_ID = "jn-station-guide-style";
    const DATA_KEY = "JINAN_STATION_BOARD_DATA";
    const DETAILS_KEY = "JINAN_STATION_DETAILS";
    const FULL_KEY = "JINAN_STATION_FULL";
    const API_TIME_URL = "https://app.jngdjt.cn:8080/v1/station/getStationTime?stationName=";
    const API_CACHE_TTL_MS = 15000;

    function ensureFullData() {
        if (typeof window !== "undefined" && typeof window.ensureJinanStationFull === "function") {
            return window.ensureJinanStationFull();
        }
        return Promise.resolve((typeof window !== "undefined" && window[FULL_KEY]) || null);
    }

    function fetchJinanStationTime(station) {
        if (!station || typeof fetch !== "function") return Promise.resolve(null);
        const store = typeof window !== "undefined"
            ? (window.__JINAN_STATION_TIME_CACHE__ || (window.__JINAN_STATION_TIME_CACHE__ = new Map()))
            : new Map();
        const now = Date.now();
        const cached = store.get(station);
        if (cached) {
            if (cached.promise) return cached.promise;
            if (now - cached.ts < API_CACHE_TTL_MS) return Promise.resolve(cached.data);
        }
        const promise = fetch(`${API_TIME_URL}${encodeURIComponent(station)}`, { cache: "no-store" })
            .then((response) => (response && response.ok ? response.json() : null))
            .then((payload) => {
                const valid = payload && payload.code === 200 && payload.data ? payload : null;
                if (valid) {
                    store.set(station, { ts: Date.now(), data: valid, promise: null });
                } else {
                    store.delete(station);
                }
                return valid;
            })
            .catch(() => {
                store.delete(station);
                return null;
            });
        store.set(station, { ts: now, data: cached ? cached.data : null, promise });
        return promise;
    }

    if (typeof window !== "undefined") {
        window.__JINAN_BOARD_SHARED__ = { ensureFullData, fetchJinanStationTime };
    }

    /**
     * 数据里允许出现的 CGoUI 图标白名单。写错名字时回退到 info，
     * 避免 <cgo-icon> 因找不到图标而渲染成空白。
     */
    const KNOWN_ICONS = new Set([
        "a11yplatform", "a11ytoilet", "aed", "arrow-right", "baby", "bus",
        "check-circle", "counter", "elevator", "escdown", "escup", "external",
        "gate", "help", "info", "jinan", "location", "luggage", "map", "plane",
        "plugin", "refresh", "route", "sparkle", "star", "ticket", "time",
        "tourist", "train", "transfer", "walk", "warning"
    ]);

    const STATION_TYPE_LABELS = {
        dot: "普通站",
        tsf: "换乘站",
        tsfo: "站外换乘站",
        diy: "接驳站",
        no: "未开通车站",
        rdot: "铁路车站"
    };

    /**
     * 没有车站级地面接驳数据时的通用兜底。只描述“站外设站台 / 停放区”，
     * 不写具体线路号，避免把未核实的信息当作官方接驳方案。
     */
    const DEFAULT_GROUND = [
        {
            icon: "bus",
            title: "地面公交接驳",
            desc: "站外设公交站台，可接驳周边片区；具体线路、班次与首末时间以现场站牌为准。"
        },
        {
            icon: "walk",
            title: "慢行接驳",
            desc: "站外设共享单车停放区，部分车站周边设非机动车停放点，以现场电子围栏与标识为准。"
        }
    ];

    /**
     * 没有车站级设施数据时的通用设施清单。母婴室等并非每站必设，
     * 因此位置文案写成“部分车站 / 可向客服中心咨询”，不虚构配置。
     */
    const DEFAULT_FACILITIES = [
        { icon: "counter", name: "客服中心", loc: "站厅层（以现场导向为准）" },
        { icon: "aed", name: "AED 除颤仪", loc: "站厅客服中心附近（以现场标识为准）" },
        { icon: "baby", name: "母婴关爱室", loc: "部分车站设于站厅层，可向客服中心咨询" },
        { icon: "a11ytoilet", name: "无障碍卫生间", loc: "站厅层（以现场导向为准）" },
        { icon: "elevator", name: "无障碍电梯", loc: "地面—站厅—站台（部分车站）" },
        { icon: "plugin", name: "共享充电宝", loc: "站厅层自助设备（以现场为准）" }
    ];

    /* ======================================================================
     * 基础工具
     * ==================================================================== */

    function esc(value) {
        return String(value === null || value === undefined ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    function safeColor(value) {
        const text = String(value === null || value === undefined ? "" : value).trim();
        return /^#[0-9a-f]{3,8}$/i.test(text) ? text : "var(--primary-color, #006098)";
    }

    function icon(name, size) {
        const safeName = KNOWN_ICONS.has(name) ? name : "info";
        const safeSize = Number.isFinite(Number(size)) && Number(size) > 0 ? Math.round(Number(size)) : 14;
        return `<cgo-icon name="${safeName}" size="${safeSize}"></cgo-icon>`;
    }

    function getData() {
        const data = typeof window !== "undefined" ? window[DATA_KEY] : null;
        return data && typeof data === "object" ? data : {};
    }

    function getLines() {
        let lines = typeof window !== "undefined" ? window.linesData : null;
        if (!Array.isArray(lines)) {
            try {
                if (typeof linesData !== "undefined") lines = linesData;
            } catch (err) {
                lines = null;
            }
        }
        return Array.isArray(lines) ? lines : [];
    }

    function getStations() {
        let stations = typeof window !== "undefined" ? window.stationsData : null;
        if (!stations || typeof stations !== "object") {
            try {
                if (typeof stationsData !== "undefined") stations = stationsData;
            } catch (err) {
                stations = null;
            }
        }
        return stations && typeof stations === "object" ? stations : {};
    }

    function stationName(stationId) {
        const station = getStations()[stationId];
        return station ? (station.cn || station.name || String(stationId)) : String(stationId || "");
    }

    /**
     * 交路安全地取线路全部车站 ID。优先使用引擎共享的交路模型；
     * 共享层尚未加载时回退到 stationIds + stationIds-wayN。
     */
    function lineStationIds(line) {
        if (!line) return [];
        const routing = typeof window !== "undefined" ? window.CGoLineRouting : null;
        if (routing && typeof routing.allStationIds === "function") {
            try {
                const ids = routing.allStationIds(line);
                if (Array.isArray(ids)) return ids;
            } catch (err) {
                // 交路模型异常时静默回退，不影响信息板其他模块
            }
        }
        const ids = Array.isArray(line.stationIds) ? line.stationIds.slice() : [];
        Object.keys(line).forEach((key) => {
            if (/^stationIds-way\d+$/.test(key) && Array.isArray(line[key])) {
                line[key].forEach((id) => {
                    if (!ids.includes(id)) ids.push(id);
                });
            }
        });
        return ids;
    }

    function lineById(lineId) {
        return getLines().find((line) => line && line.id === lineId) || null;
    }

    function stationLineIds(station) {
        if (!station) return [];
        const declared = Array.isArray(station.relatedLines) ? station.relatedLines.slice() : [];
        if (declared.length) return Array.from(new Set(declared));
        const sid = station.id;
        if (!sid) return [];
        return getLines()
            .filter((line) => lineStationIds(line).includes(sid))
            .map((line) => line.id);
    }

    function sortLines(lines) {
        const list = Array.isArray(lines) ? lines.filter(Boolean) : [];
        const sortIndex = typeof window !== "undefined" && typeof window.getLineSortIndex === "function"
            ? window.getLineSortIndex
            : null;
        if (!sortIndex) return list;
        return list.slice().sort((a, b) => {
            const ai = Number(sortIndex(a.id));
            const bi = Number(sortIndex(b.id));
            const av = Number.isFinite(ai) ? ai : 999;
            const bv = Number.isFinite(bi) ? bi : 999;
            return av - bv;
        });
    }

    function linesOfStation(station) {
        return sortLines(stationLineIds(station).map(lineById).filter(Boolean));
    }

    function visibleLinesOfStation(station, context) {
        const lines = linesOfStation(station);
        const active = normalizeLineName((context && context.lineInfo && context.lineInfo.name) || "");
        if (!active) return lines;
        const id = String((station && station.id) || "");
        const shared = /^JYB/i.test(id) || /^JN7/i.test(id)
            || id === "JN304" || id === "JN804" || id === "JN805";
        if (station && station.type === "tsf" && !shared) return lines;
        return lines.filter((line) => normalizeLineName(line.name) === active);
    }

    /* ======================================================================
     * 运行时刻推算
     * ==================================================================== */

    function parseHM(value) {
        const match = /^(\d{1,2}):(\d{2})$/.exec(String(value === null || value === undefined ? "" : value).trim());
        if (!match) return null;
        const hour = Number(match[1]);
        const minute = Number(match[2]);
        if (hour > 23 || minute > 59) return null;
        return hour * 60 + minute;
    }

    /**
     * 济南使用中国标准时间（UTC+8，无夏令时）。这里不依赖浏览器本地时区，
     * 避免异地用户看到错误的「首班 / 末班」判断。
     */
    function getJinanClock(date) {
        const shifted = new Date(date.getTime() + 8 * 60 * 60 * 1000);
        return {
            day: shifted.getUTCDay(),
            minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes() + shifted.getUTCSeconds() / 60
        };
    }

    function isPeakClock(clock) {
        if (clock.day === 0 || clock.day === 6) return false;
        return (clock.minutes >= 7 * 60 && clock.minutes < 9 * 60 + 30)
            || (clock.minutes >= 17 * 60 && clock.minutes < 19 * 60 + 30);
    }

    /**
     * 依据参考首末班与行车间隔推算下一班候车时间。
     * 只在“候车参考”语义下使用，界面会明确标注非实时数据。
     */
    function computeArrival(board, date) {
        if (!board) return null;
        const first = parseHM(board.first);
        const last = parseHM(board.last);
        const peak = Number(board.peak);
        const offPeak = Number(board.offPeak) || peak;
        if (first === null || last === null || !Number.isFinite(peak) || peak <= 0 || !Number.isFinite(offPeak) || offPeak <= 0) {
            return null;
        }
        const clock = getJinanClock(date);
        const minutes = clock.minutes;
        if (minutes < first) {
            return {
                state: "before",
                wait: Math.max(1, Math.ceil(first - minutes)),
                following: null,
                headway: peak,
                bar: 0
            };
        }
        if (minutes > last) {
            return { state: "closed", wait: null, following: null, headway: peak, bar: 0 };
        }
        const headway = isPeakClock(clock) ? peak : offPeak;
        const elapsed = minutes - first;
        let wait = headway - (elapsed % headway);
        if (wait < 0.5) wait = headway;
        if (minutes + wait > last) {
            return {
                state: "last",
                wait: Math.max(1, Math.ceil(last - minutes)),
                following: null,
                headway,
                bar: 100
            };
        }
        return {
            state: "running",
            wait: Math.max(1, Math.ceil(wait)),
            following: Math.ceil(wait + headway),
            headway,
            bar: Math.max(0, Math.min(100, ((headway - wait) / headway) * 100))
        };
    }

    function formatWait(totalMinutes) {
        const minutes = Math.max(0, Math.round(Number(totalMinutes) || 0));
        if (minutes < 60) return `${minutes} 分钟`;
        const hours = Math.floor(minutes / 60);
        const rest = minutes % 60;
        return rest ? `${hours} 小时 ${rest} 分` : `${hours} 小时`;
    }

    function arrivalView(board, date) {
        const result = computeArrival(board, date);
        if (!result) return null;
        if (result.state === "before") {
            // 离开班还早时，直接给首班时刻，避免出现「约 259 分钟」这种难以阅读的数字
            if (result.wait >= 60) {
                return {
                    stateText: "首班前",
                    stateClass: "is-idle",
                    num: board.first,
                    unit: "首班",
                    follow: `距首班约 ${formatWait(result.wait)}`,
                    bar: 0
                };
            }
            return {
                stateText: "首班前",
                stateClass: "is-idle",
                num: `约 ${result.wait}`,
                unit: "分钟后首班",
                follow: "",
                bar: 0
            };
        }
        if (result.state === "closed") {
            return {
                stateText: "已收班",
                stateClass: "is-closed",
                num: "—",
                unit: "今日运营已结束",
                follow: `次日首班 ${board.first}`,
                bar: 0
            };
        }
        if (result.state === "last") {
            return {
                stateText: "末班时段",
                stateClass: "is-last",
                num: `约 ${result.wait}`,
                unit: "分钟 · 末班前",
                follow: "",
                bar: 100
            };
        }
        return {
            stateText: "运营中",
            stateClass: "is-running",
            num: `约 ${result.wait}`,
            unit: "分钟",
            follow: `后续约 ${result.following} 分钟`,
            bar: result.bar
        };
    }

    /* ======================================================================
     * 站级时刻表（济阳线等精确班次）
     * ==================================================================== */

    function formatMinutes(totalMinutes) {
        const minutes = ((Math.round(Number(totalMinutes) || 0) % 1440) + 1440) % 1440;
        const hour = Math.floor(minutes / 60);
        const minute = minutes % 60;
        return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    }

    function formatDirection(direction) {
        const text = String(direction === null || direction === undefined ? "" : direction)
            .trim()
            .replace(/方向$/, "");
        return text ? `往${text}` : "";
    }

    /**
     * 解析 "0603/0617/..." 或 ["0603","0617",...] 形式的站级时刻。
     * 支持 0603 与 06:03 两种写法；非法项直接跳过，避免脏数据导致整卡失败。
     */
    function parseTimetableTimes(raw) {
        const text = Array.isArray(raw) ? raw.join("/") : String(raw === null || raw === undefined ? "" : raw);
        const seen = new Set();
        return text.split("/")
            .map((value) => value.trim())
            .filter(Boolean)
            .map((value) => {
                const match = /^(\d{1,2}):?(\d{2})$/.exec(value);
                if (!match) return null;
                const hour = Number(match[1]);
                const minute = Number(match[2]);
                if (!Number.isInteger(hour) || !Number.isInteger(minute) || hour > 23 || minute > 59) return null;
                return { value, minutes: hour * 60 + minute };
            })
            .filter((item) => item && !seen.has(item.minutes) && seen.add(item.minutes))
            .sort((a, b) => a.minutes - b.minutes);
    }

    function timetableView(entry, date) {
        const list = parseTimetableTimes(entry && entry.times);
        if (!list.length) return null;
        const clock = getJinanClock(date).minutes;
        const first = list[0];
        const last = list[list.length - 1];
        const firstText = formatMinutes(first.minutes);
        const lastText = formatMinutes(last.minutes);
        const kindLabel = entry.kind === "departure" ? "预计发车" : "预计到站";

        let index = list.findIndex((item) => item.minutes >= clock);
        let state = "running";
        let next = null;
        let wait = null;
        let bar = 0;

        if (index === -1) {
            state = "closed";
        } else if (clock < first.minutes) {
            state = "before";
            next = first;
            wait = first.minutes - clock;
        } else {
            next = list[index];
            wait = next.minutes - clock;
            const previous = index > 0 ? list[index - 1].minutes : next.minutes - 10;
            const span = next.minutes - previous;
            bar = span > 0 ? Math.max(0, Math.min(100, ((clock - previous) / span) * 100)) : 0;
        }

        let stateText = "运营中";
        let stateClass = "is-running";
        let num = "—";
        let unit = "今日班次已结束";
        let follow = `次日首班 ${firstText}`;

        if (state === "before") {
            stateText = "首班前";
            stateClass = "is-idle";
            num = firstText;
            unit = kindLabel;
            follow = `距首班约 ${formatWait(wait)}`;
            bar = 0;
        } else if (state === "running") {
            const isLast = index === list.length - 1;
            const soon = wait <= 2;
            stateText = isLast ? "末班车" : soon ? (entry.kind === "departure" ? "即将发车" : "即将到站") : "运营中";
            stateClass = isLast || soon ? "is-last" : "is-running";
            num = formatMinutes(next.minutes);
            unit = kindLabel;
            follow = wait <= 0.75
                ? (entry.kind === "departure" ? "即将发车" : "即将到站")
                : `约 ${formatWait(wait)}后`;
        } else {
            bar = 100;
        }

        const upcomingStart = state === "running" ? index + 1 : 1;
        const upcoming = state === "closed"
            ? []
            : list.slice(upcomingStart, upcomingStart + 3).map((item) => formatMinutes(item.minutes));
        const upcomingText = state === "closed"
            ? "今日班次已结束"
            : upcoming.length
                ? `后续：${upcoming.join(" · ")}`
                : "后续班次已无";

        return {
            stateText,
            stateClass,
            num,
            unit,
            follow,
            bar,
            firstText,
            lastText,
            total: list.length,
            kindLabel,
            upcoming,
            upcomingText
        };
    }

    /* ======================================================================
     * 数据选取
     * ==================================================================== */

    function timetableOf(station) {
        const entry = station && getData().stations ? getData().stations[station.id] : null;
        return entry && Array.isArray(entry.timetable)
            ? entry.timetable.filter((item) => item && item.times)
            : [];
    }

    function detailsOf(station) {
        const all = typeof window !== "undefined" ? window[DETAILS_KEY] : null;
        const entry = all && all.stations && station ? all.stations[station.id] : null;
        return entry && typeof entry === "object" ? entry : {};
    }

    function normalizeStationLabel(value) {
        return String(value || "")
            .replace(/[（）()]/g, "")
            .replace(/云巴线|云巴|济阳线|万象城/g, "")
            .replace(/\s+/g, "")
            .trim();
    }

    function apiStationName(value) {
        return String(value || "").replace(/[（(][^）)]*[）)]/g, "").trim();
    }

    function primaryLineName(station) {
        const id = String((station && station.id) || "");
        if (/^JYB/i.test(id)) return "云巴线";
        if (/^JN7/i.test(id)) return "济阳线";
        const match = /^JN(\d)/i.exec(id);
        return match ? `${Number(match[1])}号线` : "";
    }

    function fullOf(station) {
        const all = typeof window !== "undefined" ? window[FULL_KEY] : null;
        const stations = all && all.stations;
        if (!stations || !station) return null;
        const name = stationName(station.id);
        const variants = [name, name.replace(/站$/, "")]
            .map(normalizeStationLabel)
            .filter(Boolean);
        const lineNames = [primaryLineName(station)]
            .concat(linesOfStation(station).map((line) => line.name))
            .filter((lineName, index, list) => lineName && list.indexOf(lineName) === index);
        for (const lineName of lineNames) {
            const keys = Object.keys(stations).filter((key) => key.split("|")[0] === lineName);
            for (const key of keys) {
                const stationPart = key.split("|")[1] || "";
                const normalized = normalizeStationLabel(stationPart);
                if (variants.includes(normalized) || variants.includes(normalized.replace(/站$/, ""))) {
                    return stations[key];
                }
            }
        }
        const suffix = Object.keys(stations).find((key) => {
            const normalized = normalizeStationLabel(key.split("|")[1] || "");
            return variants.includes(normalized) || variants.includes(normalized.replace(/站$/, ""));
        });
        return suffix ? stations[suffix] : null;
    }

    function normalizeLineName(value) {
        const name = String(value || "").trim();
        if (/^云巴/i.test(name)) return "云巴线";
        // 6号线分段运营：接口返回「6号线(东段)」「6号线(西段)」，城市侧统一记为 6号线
        if (/^6号线\s*[（(]\s*[东西]段\s*[）)]$/.test(name)) return "6号线";
        return name;
    }

    function lineAccent(lineName) {
        const target = normalizeLineName(lineName);
        const matched = getLines().find((item) => item && normalizeLineName(item.name) === target);
        return (matched && safeColor(matched.color)) || "var(--primary-color, #006098)";
    }

    function allowedLineNamesOf(station, activeLine) {
        if (!station) return [];
        const id = String(station.id || "");
        const normalizedActive = normalizeLineName(activeLine);
        if (station.type !== "tsf" && normalizedActive) return [normalizedActive];
        if (station.type === "tsf") {
            const members = linesOfStation(station)
                .map((line) => normalizeLineName(line.name))
                .filter(Boolean);
            if (members.length) return members;
        }
        if (id === "JN304") return ["3号线", "6号线"];
        const lineMembers = linesOfStation(station)
            .map((line) => normalizeLineName(line.name))
            .filter(Boolean);
        if (lineMembers.length) return lineMembers;
        if (/^JYB/i.test(id)) return ["云巴线"];
        if (/^JN7/i.test(id)) return ["济阳线"];
        if (id === "JN804" || id === "JN805") return ["8号线"];
        if (station.type !== "tsf") {
            const primary = primaryLineName(station);
            return primary ? [primary] : [];
        }
        return [];
    }

    function fullRecordsOf(station, activeLine) {
        const all = typeof window !== "undefined" ? window[FULL_KEY] : null;
        const stations = all && all.stations;
        if (!stations || !station) return [];
        const name = stationName(station.id);
        const variants = [name, name.replace(/站$/, "")]
            .map(normalizeStationLabel)
            .filter(Boolean);
        const allowed = allowedLineNamesOf(station, activeLine);
        const allowedLines = allowed.length ? allowed : null;
        return Object.values(stations).filter((record) => {
            if (!record || !Array.isArray(record.directions) || !record.directions.length) return false;
            if (allowedLines && !allowedLines.includes(record.line)) return false;
            const normalized = normalizeStationLabel(record.name || "");
            return variants.includes(normalized) || variants.includes(normalized.replace(/站$/, ""));
        });
    }

    function heritageOf(station) {
        const entry = station && getData().stations ? getData().stations[station.id] : null;
        return entry && Array.isArray(entry.heritage) ? entry.heritage : [];
    }

    function groundOf(station) {
        const entry = station && getData().stations ? getData().stations[station.id] : null;
        return entry && Array.isArray(entry.ground) ? entry.ground : DEFAULT_GROUND;
    }

    function facilitiesOf(station) {
        const entry = station && getData().stations ? getData().stations[station.id] : null;
        return entry && Array.isArray(entry.facilities) ? entry.facilities : DEFAULT_FACILITIES;
    }

    function transferOf(station) {
        const transfers = getData().transfers;
        if (!station || !transfers) return null;
        return transfers[station.id] || null;
    }

    function platformOf(line, station) {
        if (!line) return null;
        const entry = station && getData().stations ? getData().stations[station.id] : null;
        if (entry && entry.platform && entry.platform[line.id]) {
            return entry.platform[line.id];
        }
        const board = getData().lines ? getData().lines[line.id] : null;
        if (board && board.platform) return board.platform;
        return null;
    }

    /**
     * 读取站外换乘配置。VIRTUAL_FREE_TRANSFER_MAP 在经典脚本里是顶层 const，
     * 不会挂到 window 上，因此先按标识符探测，再兼容 window 属性写法。
     */
    function virtualPartnersOf(station) {
        if (!station || !station.id) return [];
        let map = null;
        try {
            if (typeof VIRTUAL_FREE_TRANSFER_MAP !== "undefined") map = VIRTUAL_FREE_TRANSFER_MAP;
        } catch (err) {
            map = null;
        }
        if (!map && typeof window !== "undefined") map = window.VIRTUAL_FREE_TRANSFER_MAP;
        const partners = map && Array.isArray(map[station.id]) ? map[station.id] : [];
        return partners.filter((id) => id && id !== station.id);
    }

    /* ======================================================================
     * 样式（只注入一次）
     * ==================================================================== */

    const STYLE_TEXT = `
.jn-guide {
    --jn-radius: 12px;
    --jn-gap: 10px;
    --jn-line: var(--primary-color, #006098);
    display: flex;
    flex-direction: column;
    gap: var(--jn-gap);
    padding: 2px 0 4px;
    color: var(--text-main);
    font-size: 12px;
    line-height: 1.5;
}
.jn-guide * { box-sizing: border-box; }
.jn-guide cgo-icon { flex: 0 0 auto; }

.jn-hero {
    position: relative;
    overflow: hidden;
    padding: 13px 14px 12px;
    border: 1px solid var(--border-color, rgba(127, 127, 127, 0.22));
    border-radius: var(--jn-radius);
    background: var(--card-sub-bg, rgba(127, 127, 127, 0.07));
    background:
        radial-gradient(120% 140% at 100% 0%, color-mix(in srgb, var(--primary-color, #006098) 16%, transparent), transparent 62%),
        var(--card-sub-bg, rgba(127, 127, 127, 0.07));
}
.jn-hero::after {
    content: "JINAN";
    position: absolute;
    right: -4px;
    bottom: -12px;
    font-size: 44px;
    font-weight: 800;
    letter-spacing: 0.08em;
    line-height: 1;
    color: var(--primary-color, #006098);
    opacity: 0.06;
    pointer-events: none;
}
.jn-hero__eyebrow {
    display: flex;
    align-items: center;
    gap: 5px;
    color: var(--text-light);
    font-size: 9.5px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
}
.jn-hero__eyebrow cgo-icon { color: var(--primary-color); }
.jn-hero__title {
    position: relative;
    z-index: 1;
    margin-top: 5px;
    font-size: 16px;
    font-weight: 750;
    letter-spacing: 0.01em;
}
.jn-hero__sub {
    position: relative;
    z-index: 1;
    margin-top: 3px;
    color: var(--text-light);
    font-size: 10.5px;
}
.jn-hero__chips {
    position: relative;
    z-index: 1;
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
    margin-top: 9px;
}
.jn-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 7px;
    border: 1px solid var(--border-color);
    border-radius: 999px;
    background: var(--control-bg, transparent);
    color: var(--text-main);
    font-size: 9.5px;
}
.jn-chip--ghost { color: var(--text-light); border-style: dashed; }
.jn-chip__dot {
    flex: 0 0 auto;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background: var(--jn-line);
}

.jn-card {
    padding: 11px 12px;
    border: 1px solid var(--border-color);
    border-radius: var(--jn-radius);
    background: var(--card-sub-bg, rgba(127, 127, 127, 0.06));
}
.jn-card__head {
    display: flex;
    align-items: center;
    gap: 6px;
    min-height: 20px;
    margin-bottom: 8px;
}
.jn-card__icon {
    display: inline-flex;
    align-items: center;
    color: var(--primary-color);
}
.jn-card__title {
    font-size: 12.5px;
    font-weight: 700;
    letter-spacing: 0.01em;
}
.jn-card__hint {
    margin-left: auto;
    color: var(--text-light);
    font-size: 9.5px;
}
.jn-hint {
    display: flex;
    align-items: flex-start;
    gap: 5px;
    margin-top: 8px;
    padding-top: 7px;
    border-top: 1px dashed var(--divider);
    color: var(--text-light);
    font-size: 10px;
    line-height: 1.5;
}
.jn-hint cgo-icon { margin-top: 1px; }
.jn-empty {
    padding: 10px;
    color: var(--text-light);
    text-align: center;
    font-size: 10.5px;
}

.jn-refresh {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
    padding: 3px 7px;
    border: 1px solid var(--border-color);
    border-radius: 999px;
    background: var(--control-bg, transparent);
    color: var(--text-light);
    font-size: 9.5px;
    cursor: pointer;
}
.jn-refresh:hover {
    color: var(--primary-color);
    border-color: var(--primary-color);
}
.jn-refresh:focus-visible {
    outline: 2px solid var(--focus-ring, var(--primary-color));
    outline-offset: 2px;
}
.jn-refresh.is-busy cgo-icon { animation: jn-spin 0.7s linear; }
@keyframes jn-spin { to { transform: rotate(360deg); } }

.jn-intro__text {
    color: var(--text-main);
    font-size: 11.5px;
    line-height: 1.65;
}
.jn-intro__loc {
    display: flex;
    align-items: flex-start;
    gap: 5px;
    margin-top: 7px;
    padding-top: 7px;
    border-top: 1px dashed var(--divider);
    color: var(--text-light);
    font-size: 10px;
    line-height: 1.5;
}
.jn-intro__loc cgo-icon { margin-top: 1px; }

.jn-exits {
    display: grid;
    grid-template-columns: 1fr;
    gap: 5px;
}
.jn-exit {
    display: flex;
    align-items: flex-start;
    gap: 7px;
    padding: 6px 8px;
    border: 1px solid var(--border-color);
    border-radius: 7px;
    background: var(--control-bg, transparent);
}
.jn-exit__code {
    flex: 0 0 auto;
    min-width: 22px;
    min-height: 22px;
    padding: 0 6px;
    border: 1px solid color-mix(in srgb, var(--primary-color) 28%, var(--border-color));
    border-radius: 6px;
    background: color-mix(in srgb, var(--primary-color) 8%, transparent);
    color: var(--primary-color);
    font-size: 10px;
    font-weight: 700;
    line-height: 20px;
    text-align: center;
    white-space: nowrap;
}
.jn-exit__desc {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;
    color: var(--text-light);
    font-size: 10px;
    line-height: 1.45;
}
.jn-exit__meta {
    color: var(--text-light);
    opacity: 0.82;
    font-size: 9px;
    line-height: 1.5;
}
.jn-exit__meta strong {
    color: var(--text-main);
    font-weight: 700;
}
.jn-facility-trigger {
    position: relative;
    display: block;
    width: 100%;
    padding: 0;
    border: 0;
    border-radius: 10px;
    overflow: hidden;
    background: transparent;
    cursor: zoom-in;
    text-align: left;
}
.jn-facility-trigger img {
    display: block;
    width: 100%;
    height: auto;
}
.jn-facility-trigger__hint {
    position: absolute;
    right: 8px;
    bottom: 8px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 4px 7px;
    border-radius: 999px;
    background: rgba(0, 0, 0, 0.58);
    color: #fff;
    font-size: 9px;
    line-height: 1;
    pointer-events: none;
}
.jn-image-viewer {
    position: fixed;
    inset: 0;
    z-index: 10000;
    display: none;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(0, 0, 0, 0.88);
}
.jn-image-viewer.is-open {
    display: flex;
}
.jn-image-viewer img {
    display: block;
    max-width: 96vw;
    max-height: 92vh;
    object-fit: contain;
    border-radius: 8px;
    box-shadow: 0 18px 60px rgba(0, 0, 0, 0.45);
}
.jn-image-viewer__close {
    position: absolute;
    top: 14px;
    right: 14px;
    width: 34px;
    height: 34px;
    border: 1px solid rgba(255, 255, 255, 0.35);
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.45);
    color: #fff;
    font-size: 20px;
    line-height: 1;
    cursor: pointer;
}

.jn-heritage { display: flex; flex-direction: column; gap: 7px; }
.jn-heritage__item {
    --jn-accent: var(--primary-color);
    padding: 8px 9px 8px 10px;
    border: 1px solid var(--border-color);
    border-left: 3px solid var(--jn-accent);
    border-radius: 8px;
    background: var(--control-bg, transparent);
}
.jn-heritage__item.is-red { --jn-accent: var(--danger-text, #c62828); }
.jn-heritage__top {
    display: flex;
    align-items: flex-start;
    gap: 8px;
}
.jn-heritage__name {
    font-size: 12px;
    font-weight: 650;
    line-height: 1.45;
}
.jn-tag {
    flex: 0 0 auto;
    margin-left: auto;
    padding: 1px 6px;
    border: 1px solid var(--border-color);
    border-radius: 999px;
    background: var(--card-sub-bg, rgba(127, 127, 127, 0.08));
    color: var(--text-light);
    font-size: 9px;
    white-space: nowrap;
}
.jn-tag.is-red {
    color: var(--danger-text, #c62828);
    border-color: color-mix(in srgb, var(--danger-text, #c62828) 40%, var(--border-color));
    background: color-mix(in srgb, var(--danger-text, #c62828) 9%, transparent);
}
.jn-heritage__desc {
    margin-top: 4px;
    color: var(--text-light);
    font-size: 11px;
    line-height: 1.55;
}
.jn-access {
    display: flex;
    align-items: flex-start;
    gap: 5px;
    margin-top: 5px;
    color: var(--text-light);
    font-size: 10px;
    line-height: 1.45;
}
.jn-access cgo-icon {
    margin-top: 1px;
    color: var(--jn-accent);
}

.jn-service { display: flex; flex-direction: column; gap: 7px; }
.jn-line {
    position: relative;
    overflow: hidden;
    padding: 9px 10px 8px 13px;
    border: 1px solid var(--border-color);
    border-radius: 9px;
    background: var(--control-bg, transparent);
}
.jn-line::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 3px;
    background: var(--jn-line);
}
.jn-line__head {
    display: flex;
    align-items: center;
    gap: 6px;
}
.jn-line__dot {
    flex: 0 0 auto;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--jn-line);
}
.jn-line__name {
    font-size: 11.5px;
    font-weight: 700;
}
.jn-line__state {
    margin-left: auto;
    padding: 1px 6px;
    border: 1px solid transparent;
    border-radius: 999px;
    font-size: 9px;
    white-space: nowrap;
}
.jn-line__state.is-running {
    color: var(--success-text, #298341);
    border-color: color-mix(in srgb, var(--success-text, #298341) 35%, transparent);
    background: color-mix(in srgb, var(--success-text, #298341) 10%, transparent);
}
.jn-line__state.is-idle {
    color: var(--info-text, #006098);
    border-color: color-mix(in srgb, var(--info-text, #006098) 35%, transparent);
    background: color-mix(in srgb, var(--info-text, #006098) 10%, transparent);
}
.jn-line__state.is-last {
    color: var(--warning-text, #9f6607);
    border-color: color-mix(in srgb, var(--warning-text, #9f6607) 38%, transparent);
    background: color-mix(in srgb, var(--warning-text, #9f6607) 12%, transparent);
}
.jn-line__state.is-closed {
    color: var(--text-light);
    border-color: var(--border-color);
    background: color-mix(in srgb, var(--text-light) 10%, transparent);
}
.jn-count {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 2px 5px;
    margin-top: 6px;
}
.jn-count__num {
    color: var(--jn-line);
    font-size: 23px;
    font-weight: 750;
    line-height: 1;
    letter-spacing: -0.01em;
    font-variant-numeric: tabular-nums;
}
.jn-count__unit {
    color: var(--text-light);
    font-size: 10px;
}
.jn-count__follow {
    margin-left: auto;
    color: var(--text-light);
    font-size: 10px;
    font-variant-numeric: tabular-nums;
}
.jn-progress {
    height: 3px;
    margin-top: 7px;
    border-radius: 999px;
    background: var(--divider);
    overflow: hidden;
}
.jn-progress__bar {
    display: block;
    width: 0;
    height: 100%;
    border-radius: inherit;
    background: var(--jn-line);
    transition: width 0.45s ease;
}
.jn-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 3px 9px;
    margin-top: 6px;
    color: var(--text-light);
    font-size: 10px;
    font-variant-numeric: tabular-nums;
}
.jn-tt__upcoming {
    margin-top: 6px;
    padding-top: 6px;
    border-top: 1px dashed var(--divider);
    color: var(--text-light);
    font-size: 9.5px;
    line-height: 1.45;
    font-variant-numeric: tabular-nums;
}

.jn-transfer {
    padding: 9px 10px;
    border: 1px solid var(--border-color);
    border-radius: 9px;
    background: var(--control-bg, transparent);
}
.jn-transfer + .jn-transfer { margin-top: 7px; }
.jn-transfer.is-virtual { border-left: 3px solid var(--warning-text, #9f6607); }
.jn-transfer__top {
    display: flex;
    align-items: center;
    gap: 6px;
}
.jn-transfer__mode {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    color: var(--primary-color);
    font-size: 10px;
    font-weight: 650;
}
.jn-transfer.is-virtual .jn-transfer__mode { color: var(--warning-text, #9f6607); }
.jn-transfer__time {
    margin-left: auto;
    color: var(--text-main);
    font-size: 12px;
    font-weight: 750;
    font-variant-numeric: tabular-nums;
}
.jn-transfer__from {
    margin-top: 3px;
    color: var(--text-light);
    font-size: 10px;
}
.jn-transfer__route {
    margin-top: 3px;
    color: var(--text-light);
    font-size: 11px;
    line-height: 1.5;
}
.jn-transfer__basis {
    display: flex;
    align-items: center;
    gap: 3px;
    margin-top: 4px;
    color: var(--text-light);
    font-size: 9px;
    opacity: 0.9;
}

.jn-ground {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: 6px;
}
.jn-ground__item {
    display: flex;
    gap: 6px;
    padding: 7px 8px;
    border: 1px solid var(--border-color);
    border-radius: 8px;
    background: var(--control-bg, transparent);
}
.jn-ground__icon {
    margin-top: 1px;
    color: var(--primary-color);
}
.jn-ground__title {
    font-size: 11px;
    font-weight: 650;
}
.jn-ground__desc {
    margin-top: 2px;
    color: var(--text-light);
    font-size: 10px;
    line-height: 1.45;
}

.jn-platform {
    padding: 9px 10px;
    border: 1px solid var(--border-color);
    border-radius: 9px;
    background: var(--control-bg, transparent);
}
.jn-platform + .jn-platform { margin-top: 7px; }
.jn-platform__head {
    display: flex;
    align-items: center;
    gap: 6px;
}
.jn-platform__line {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 10.5px;
    font-weight: 650;
}
.jn-platform__type {
    margin-left: auto;
    color: var(--text-light);
    font-size: 9.5px;
}
.jn-platform__visual {
    margin: 7px 0 6px;
    padding: 4px;
    border: 1px solid var(--divider);
    border-radius: 8px;
    background: var(--card-sub-bg, rgba(127, 127, 127, 0.05));
}
.jn-platform__svg {
    display: block;
    width: 100%;
    height: auto;
}
.jn-svg-concourse { fill: var(--divider); opacity: 0.65; }
.jn-svg-track { fill: var(--text-main); opacity: 0.20; }
.jn-svg-platform {
    fill: var(--jn-line);
    opacity: 0.22;
    stroke: var(--jn-line);
    stroke-width: 1.2;
}
.jn-svg-shaft {
    fill: none;
    stroke: var(--jn-line);
    stroke-width: 1.2;
    stroke-dasharray: 3 2;
    opacity: 0.85;
}
.jn-svg-label {
    fill: var(--text-light);
    font-family: var(--font-cn, sans-serif);
    font-size: 8px;
}
.jn-svg-label--platform {
    fill: var(--text-main);
    font-weight: 600;
}
.jn-svg-label--tiny { font-size: 7px; }
.jn-stack { display: flex; flex-direction: column; gap: 3px; }
.jn-stack__row {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    color: var(--text-light);
    font-size: 9.5px;
}
.jn-stack__dot {
    flex: 0 0 auto;
    width: 6px;
    height: 6px;
    margin-top: 4px;
    border-radius: 50%;
    background: var(--jn-line);
}
.jn-tip {
    display: flex;
    align-items: flex-start;
    gap: 5px;
    margin-top: 5px;
    color: var(--text-light);
    font-size: 10px;
    line-height: 1.45;
}
.jn-tip cgo-icon {
    margin-top: 1px;
    color: var(--primary-color);
}

.jn-facilities {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: 6px;
}
.jn-facility {
    display: flex;
    gap: 6px;
    padding: 7px 8px;
    border: 1px solid var(--border-color);
    border-radius: 8px;
    background: var(--control-bg, transparent);
}
.jn-facility__icon {
    margin-top: 1px;
    color: var(--primary-color);
}
.jn-facility__name {
    font-size: 10.5px;
    font-weight: 650;
}
.jn-facility__loc {
    margin-top: 2px;
    color: var(--text-light);
    font-size: 9.5px;
    line-height: 1.4;
}

.jn-note {
    display: flex;
    align-items: flex-start;
    gap: 6px;
    padding: 8px 10px;
    border: 1px dashed var(--border-color);
    border-radius: 8px;
    background: var(--card-sub-bg, rgba(127, 127, 127, 0.05));
    color: var(--text-light);
    font-size: 9px;
    line-height: 1.55;
}
.jn-note cgo-icon { margin-top: 1px; }
.jn-note__meta { margin-top: 3px; opacity: 0.8; }

@media (max-width: 520px) {
    .jn-ground,
    .jn-facilities { grid-template-columns: 1fr; }
    .jn-hero__title { font-size: 15px; }
    .jn-count__num { font-size: 21px; }
}
@media (prefers-reduced-motion: reduce) {
    .jn-progress__bar { transition: none; }
    .jn-refresh.is-busy cgo-icon { animation: none; }
}
`;

    function ensureStyles() {
        if (typeof document === "undefined" || !document.head) return;
        if (document.getElementById(STYLE_ID)) return;
        const style = document.createElement("style");
        style.id = STYLE_ID;
        style.textContent = STYLE_TEXT;
        document.head.appendChild(style);
    }

    /* ======================================================================
     * 渲染
     * ==================================================================== */

    function section(inner) {
        return `<section class="jn-card">${inner}</section>`;
    }

    function cardHead(iconName, title, extra) {
        return `<div class="jn-card__head">
            <span class="jn-card__icon">${icon(iconName, 15)}</span>
            <span class="jn-card__title">${esc(title)}</span>
            ${extra || ""}
        </div>`;
    }

    function firstLastRows(records) {
        return records.map((record) => {
            const accent = safeColor(record.lineColor || lineAccent(record.line));
            const label = records.length > 1
                ? `<div style="display:flex;align-items:center;gap:5px;font-size:10px;font-weight:700;color:${accent};margin:2px 0 0"><span style="width:6px;height:6px;border-radius:50%;background:${accent}"></span>${esc(record.line)}</div>`
                : "";
            const rows = (record.directions || []).map((direction) => `<div style="display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px solid var(--border-color)">
                <span style="flex:0 0 62px;font-size:11px;color:var(--text-light);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">往${esc(direction.direction || "")}</span>
                <span style="font-size:11px;color:var(--text-main)">首班 <strong>${esc(direction.first || "—")}</strong></span>
                <span style="margin-left:auto;font-size:11px;color:var(--text-main)">末班 <strong>${esc(direction.last || "—")}</strong></span>
            </div>`).join("");
            return `${label}${rows}`;
        }).join("");
    }

    function renderFirstLast(station, context) {
        const activeLine = (context && context.lineInfo && context.lineInfo.name) || "";
        const records = fullRecordsOf(station, activeLine);
        const allowedLines = records.length
            ? records.map((record) => record.line)
            : allowedLineNamesOf(station, activeLine);
        const name = apiStationName(stationName(station.id));
        const fallback = records.length ? firstLastRows(records) : `<div style="font-size:11px;color:var(--text-light)">正在获取首末班时间…</div>`;
        return section(cardHead("time", "站点首末班车时间", `<span class="jn-card__hint">济南地铁 APP 实时</span>`)
            + `<div data-jn-firstlast-root data-jn-firstlast-station="${esc(name)}" data-jn-firstlast-lines="${esc(allowedLines.join("|"))}" style="margin-top:2px">${fallback}</div>`);
    }

    function renderHero(station, context) {
        const lines = visibleLinesOfStation(station, context);
        const heritageCount = heritageOf(station).length;
        const typeLabel = STATION_TYPE_LABELS[station.type] || "车站";
        const chips = lines.map((line) => `<span class="jn-chip"><span class="jn-chip__dot" style="--jn-line:${safeColor(line.color)}"></span>${esc(line.name || "线路")}</span>`).join("");
        const stats = [];
        if (lines.length) stats.push(`${lines.length} 条线路`);
        if (heritageCount) stats.push(`文旅 ${heritageCount} 处`);
        stats.push(typeLabel);
        return `<div class="jn-hero">
            <div class="jn-hero__eyebrow">${icon("jinan", 14)}<span>泉城出行 · JINAN METRO</span></div>
            <div class="jn-hero__title">${esc(station.cn || station.name || "当前车站")}</div>
            <div class="jn-hero__sub">${esc(stats.join(" · "))}</div>
            <div class="jn-hero__chips">${chips}${lines.length ? "" : '<span class="jn-chip jn-chip--ghost">线路信息待补充</span>'}</div>
        </div>`;
    }

    function renderIntro(station) {
        const details = detailsOf(station);
        const intro = details.intro ? String(details.intro).trim() : "";
        const location = details.location ? String(details.location).trim() : "";
        if (!intro && !location) return "";
        const introHtml = intro ? `<div class="jn-intro__text">${esc(intro)}</div>` : "";
        const locationHtml = location
            ? `<div class="jn-intro__loc">${icon("location", 11)}<span>${esc(location)}</span></div>`
            : "";
        return section(cardHead("info", "车站简介", `<span class="jn-card__hint">市开放数据</span>`) + introHtml + locationHtml);
    }

    /**
     * 换乘站各线路的 FULL 记录各自只带本线的出入口（如王府庄：1号线 D/E/F口、2号线 A口）。
     * 只取 fullOf() 的“主线路”一条会漏掉其他线路的出口，这里按出入口编号合并全部线路的记录；
     * 完全没有 APP 出入口数据时，才退回市开放数据的 details.exits。
     */
    function exitsOfStation(station) {
        const merged = [];
        const index = new Map();
        const normalizeCode = (code) => {
            const s = String(code || "").trim();
            if (/^[—\-－_]+$/.test(s)) return "出入口";
            return s.endsWith("出入口") ? s : s.replace(/口$/, "");
        };
        const keyOf = (code) => normalizeCode(code).replace(/\s+/g, "").toUpperCase() || "?";
        const sortExits = (list) => list.slice().sort((x, y) => String(x.code || "").localeCompare(String(y.code || ""), "zh-Hans-CN", { numeric: true }));
        const add = (raw) => {
            const key = keyOf(raw.code);
            const prev = index.get(key);
            if (prev) {
                if (raw.desc && (!prev.desc || raw.extra.length > prev.extra.length)) prev.desc = raw.desc;
                if (raw.extra.length > prev.extra.length) prev.extra = raw.extra;
                return;
            }
            const code = normalizeCode(raw.code || "?") || "?";
            const item = { code, desc: raw.desc || "", extra: raw.extra || [] };
            index.set(key, item);
            merged.push(item);
        };
        const records = typeof fullRecordsOf === "function" ? (fullRecordsOf(station, "") || []) : [];
        records.forEach((record) => {
            (record && Array.isArray(record.exits) ? record.exits : []).forEach((item) => {
                const fields = (item.fields || []).filter((field) => field.value);
                const main = fields.find((field) => field.name === "出入口信息") || fields[0] || {};
                add({
                    code: item.code,
                    desc: main.value || "",
                    extra: fields.filter((field) => field !== main).map((field) => ({
                        name: field.name || "信息",
                        value: field.value,
                    })),
                });
            });
        });
        if (merged.length) return sortExits(merged);
        const details = detailsOf(station);
        if (details && Array.isArray(details.exits)) details.exits.forEach((item) => {
            if (item && (item.code || item.desc)) add({ code: item.code, desc: item.desc || "", extra: [] });
        });
        return sortExits(merged);
    }

    function renderExitsInner(station) {
        const exits = exitsOfStation(station);
        if (!exits.length) return "";
        const seen = new Set();
        const list = exits.map((item) => {
            const code = String(item.code || "?").trim() || "?";
            const desc = String(item.desc || "").trim() || "位置以现场导向为准";
            const extra = Array.isArray(item.extra) ? item.extra.filter(Boolean) : [];
            const key = `${code}|${desc}|${extra.map((line) => `${line.name}:${line.value}`).join("|")}`;
            if (seen.has(key)) return "";
            seen.add(key);
            const extraHtml = extra.length
                ? `<div class="jn-exit__meta">${extra.map((line) => `<div><strong>${esc(line.name)}：</strong>${esc(line.value)}</div>`).join("")}</div>`
                : "";
            return `<div class="jn-exit">
                <span class="jn-exit__code">${esc(code)}</span>
                <span class="jn-exit__desc"><span>${esc(desc)}</span>${extraHtml}</span>
            </div>`;
        }).filter(Boolean).join("");
        if (!list) return "";
        const hint = `<div class="jn-hint">${icon("info", 11)}<span>出入口编号与位置来自济南地铁 APP，具体以车站现场导向标识为准。</span></div>`;
        return section(cardHead("gate", "出入口信息", `<span class="jn-card__hint">${exits.length} 个</span>`) + `<div class="jn-exits">${list}</div>` + hint);
    }

    function renderExits(station) {
        const hasFull = Boolean(typeof window !== "undefined" && window[FULL_KEY] && window[FULL_KEY].stations);
        return `<div data-jn-exits-root${hasFull ? ' data-jn-full="1"' : ""}>${renderExitsInner(station)}</div>`;
    }

    function renderHeritage(station) {
        const items = heritageOf(station);
        if (!items.length) return "";
        const list = items.map((item) => {
            const isRed = Boolean(item.red);
            const access = item.access
                ? `<div class="jn-access">${icon("walk", 11)}<span>${esc(item.access)}</span></div>`
                : "";
            return `<article class="jn-heritage__item${isRed ? " is-red" : ""}">
                <div class="jn-heritage__top">
                    <span class="jn-heritage__name">${esc(item.name)}</span>
                    <span class="jn-tag${isRed ? " is-red" : ""}">${esc(item.category || (isRed ? "红色旅游" : "文旅"))}</span>
                </div>
                ${item.desc ? `<div class="jn-heritage__desc">${esc(item.desc)}</div>` : ""}
                ${access}
            </article>`;
        }).join("");
        return section(cardHead("tourist", "历史文旅与名胜指引", `<span class="jn-card__hint">${items.length} 处</span>`) + `<div class="jn-heritage">${list}</div>`);
    }

    function serviceCard(line, board, view) {
        return `<div class="jn-line" data-jn-service-line="${esc(line.id)}" style="--jn-line:${safeColor(board.color || line.color)}">
            <div class="jn-line__head">
                <span class="jn-line__dot"></span>
                <span class="jn-line__name">${esc(line.name || board.name || "线路")}</span>
                <span class="jn-line__state ${view.stateClass}" data-jn-state>${esc(view.stateText)}</span>
            </div>
            <div class="jn-count">
                <span class="jn-count__num" data-jn-num>${esc(view.num)}</span>
                <span class="jn-count__unit" data-jn-unit>${esc(view.unit)}</span>
                <span class="jn-count__follow" data-jn-follow>${esc(view.follow)}</span>
            </div>
            <div class="jn-progress" aria-hidden="true"><span class="jn-progress__bar" data-jn-bar style="width:${Number(view.bar) || 0}%"></span></div>
            <div class="jn-meta">
                <span>首班 ${esc(board.first)} 前后</span>
                <span>末班 ${esc(board.last)} 前后</span>
                <span>高峰约 ${esc(board.peak)} 分钟/班</span>
                <span>平峰约 ${esc(board.offPeak)} 分钟/班</span>
            </div>
        </div>`;
    }

    function timetableCard(station, entry, index, view) {
        const line = lineById(entry.lineId) || linesOfStation(station)[0] || {};
        const lineName = line.name || "线路";
        const direction = formatDirection(entry.direction);
        const title = direction ? `${lineName} · ${direction}` : lineName;
        return `<div class="jn-line jn-tt" data-jn-station="${esc(station.id)}" data-jn-tt-index="${index}" style="--jn-line:${safeColor(line.color)}">
            <div class="jn-line__head">
                <span class="jn-line__dot"></span>
                <span class="jn-line__name">${esc(title)}</span>
                <span class="jn-line__state ${view.stateClass}" data-jn-state>${esc(view.stateText)}</span>
            </div>
            <div class="jn-count">
                <span class="jn-count__num" data-jn-num>${esc(view.num)}</span>
                <span class="jn-count__unit" data-jn-unit>${esc(view.unit)}</span>
                <span class="jn-count__follow" data-jn-follow>${esc(view.follow)}</span>
            </div>
            <div class="jn-progress" aria-hidden="true"><span class="jn-progress__bar" data-jn-bar style="width:${Number(view.bar) || 0}%"></span></div>
            <div class="jn-meta">
                <span>首班 ${esc(view.firstText)}</span>
                <span>末班 ${esc(view.lastText)}</span>
                <span>共 ${esc(view.total)} 班</span>
            </div>
            <div class="jn-tt__upcoming" data-jn-tt-upcoming>${esc(view.upcomingText)}</div>
        </div>`;
    }

    function renderTimetableService(station, entries) {
        const now = new Date();
        const cards = [];
        const notes = [];
        entries.forEach((entry, index) => {
            const view = timetableView(entry, now);
            if (!view) return;
            cards.push(timetableCard(station, entry, index, view));
            if (entry.note) notes.push(entry.note);
        });
        if (!cards.length) return "";
        const head = cardHead(
            "time",
            "运行时刻与预计进站",
            `<button type="button" class="jn-refresh" data-jn-refresh aria-label="刷新预计进站时间">${icon("refresh", 12)}<span>刷新</span></button>`
        );
        const hint = `<div class="jn-hint">${icon("info", 11)}<span>站级时刻为预计到站 / 发车时间；倒计时按济南时间实时推算，实际以站台电子屏与车站公告为准。</span></div>`;
        const noteHtml = notes.length
            ? `<div class="jn-hint">${icon("warning", 11)}<span>${notes.map((note) => esc(note)).join("；")}</span></div>`
            : "";
        return section(head + `<div class="jn-service">${cards.join("")}</div>` + hint + noteHtml);
    }

    function nextTrainOf(direction, date) {
        const clock = getJinanClock(date).minutes;
        const all = [];
        (direction.sections || []).forEach((section) => {
            (section.times || []).forEach((time) => {
                const minutes = parseHM(time);
                if (minutes !== null) all.push({ time, minutes });
            });
        });
        all.sort((a, b) => a.minutes - b.minutes);
        const next = all.find((item) => item.minutes >= clock);
        if (!next) return null;
        return {
            time: next.time,
            wait: Math.max(1, Math.ceil(next.minutes - clock)),
        };
    }

    function fullTimetableHtml(station) {
        const full = fullOf(station);
        const directions = full && Array.isArray(full.directions)
            ? full.directions.filter((item) => item && Array.isArray(item.sections) && item.sections.length)
            : [];
        if (!directions.length) return "";
        const now = new Date();
        const cards = directions.map((direction) => {
            const times = direction.sections.reduce((total, section) => total + (section.times || []).length, 0);
            const next = nextTrainOf(direction, now);
            const nextText = next ? `下一班 ${next.wait} 分钟 · ${next.time}` : "今日已收班";
            const sections = direction.sections.map((section) => `<div class="jn-meta" style="display:block;margin-top:8px">
                <strong>${esc(section.name || "")}</strong>
                <div style="line-height:1.9;word-break:normal">${(section.times || []).map((time) => `<span style="display:inline-block;min-width:54px;font-variant-numeric:tabular-nums">${esc(time)}</span>`).join("")}</div>
            </div>`).join("");
            return `<div class="jn-line jn-tt">
                <div class="jn-line__head">
                    <span class="jn-line__dot"></span>
                    <span class="jn-line__name">${esc(full.line)} · 往${esc(direction.direction || "")}</span>
                    <span class="jn-line__state">${esc(nextText)}</span>
                </div>
                <div class="jn-meta">
                    <span>首班 ${esc(direction.first || "—")}</span>
                    <span>末班 ${esc(direction.last || "—")}</span>
                    <span>共 ${times} 班</span>
                </div>
                ${sections}
            </div>`;
        }).join("");
        const hint = `<div class="jn-hint">${icon("info", 11)}<span>站级时刻来自济南地铁 APP，按「首班车-12:00 / 12:00-18:00 / 18:00-末班车」分节；实际以站台电子屏与车站公告为准。</span></div>`;
        return section(cardHead("time", "全站运行时刻", `<span class="jn-card__hint">${directions.length} 个方向</span>`) + `<div class="jn-service">${cards}</div>` + hint);
    }

    function renderService(station) {
        const fullHtml = fullTimetableHtml(station);
        if (fullHtml) return fullHtml;
        const timetable = timetableOf(station);
        if (timetable.length) {
            const timetableHtml = renderTimetableService(station, timetable);
            if (timetableHtml) return timetableHtml;
        }

        const lines = linesOfStation(station);
        const now = new Date();
        const cards = [];
        let missing = 0;
        lines.forEach((line) => {
            const board = getData().lines ? getData().lines[line.id] : null;
            if (!board || !board.first || !board.last) {
                missing += 1;
                return;
            }
            const view = arrivalView(board, now);
            if (!view) {
                missing += 1;
                return;
            }
            cards.push(serviceCard(line, board, view));
        });
        const head = cardHead(
            "time",
            "运行时刻与预计进站",
            cards.length
                ? `<button type="button" class="jn-refresh" data-jn-refresh aria-label="刷新预计进站时间">${icon("refresh", 12)}<span>刷新</span></button>`
                : `<span class="jn-card__hint">${missing ? "时刻待补充" : ""}</span>`
        );
        const body = cards.length
            ? `<div class="jn-service">${cards.join("")}</div>`
            : `<div class="jn-empty">本站线路时刻数据待补充，请以车站公告与站台电子屏为准。</div>`;
        const hint = `<div class="jn-hint">${icon("info", 11)}<span>按当前时刻与参考行车间隔推算，仅供候车参考，非实时到站数据；实际以站台电子屏与车站公告为准。</span></div>`;
        return section(head + body + hint);
    }

    function transferCard(info) {
        return `<div class="jn-transfer${info.virtual ? " is-virtual" : ""}">
            <div class="jn-transfer__top">
                <span class="jn-transfer__mode">${icon(info.virtual ? "warning" : "transfer", 12)}${esc(info.mode)}</span>
                <span class="jn-transfer__time">${esc(info.minutes)}</span>
            </div>
            <div class="jn-transfer__from">${esc(info.from)}</div>
            <div class="jn-transfer__route">${esc(info.route)}</div>
            ${info.basis ? `<div class="jn-transfer__basis">${icon("info", 10)}${esc(info.basis)}</div>` : ""}
        </div>`;
    }

    function renderTransfer(station) {
        const lines = linesOfStation(station);
        const transfer = transferOf(station);
        const partners = virtualPartnersOf(station);
        if (lines.length < 2 && !partners.length) return "";
        const blocks = [];
        if (lines.length >= 2) {
            const names = lines.map((line) => line.name).filter(Boolean).join(" ⇄ ");
            const mode = transfer && transfer.mode ? transfer.mode : "站内换乘";
            const minutes = transfer && transfer.minutes ? `${transfer.minutes} 分钟` : "以现场指引为准";
            const route = transfer && transfer.route
                ? transfer.route
                : "两线共用车站，按站内导向换乘；走行耗时以现场指引为准。";
            const basis = transfer && transfer.basis ? transfer.basis : "";
            blocks.push(transferCard({ mode, minutes, route, basis, from: names, virtual: false }));
        }
        const currentName = stationName(station.id);
        if (currentName.includes("济南东站")) {
            blocks.push(transferCard({
                mode: "站外换乘 · 不免费",
                minutes: "需另行购票",
                route: "3、6 号线与济阳线济南东站为独立站厅，出站换乘需重新购票、安检，不能享受免费站外换乘。",
                basis: "济南东站 3/6 号线 ↔ 济阳线不免费",
                from: "3/6 号线 ⇄ 济阳线",
                virtual: true
            }));
        }
        if (partners.length) {
            const virtual = transfer && transfer.virtual ? transfer.virtual : {};
            const names = partners.map((id) => stationName(id)).filter(Boolean).join(" / ");
            blocks.push(transferCard({
                mode: virtual.mode || "出站换乘",
                minutes: virtual.minutes ? `${virtual.minutes} 分钟` : "以现场指引为准",
                route: virtual.route || "需出站步行换乘，以现场导向为准。",
                basis: virtual.basis || "",
                from: `换乘至 ${names}`,
                virtual: true
            }));
        }
        const hint = `<div class="jn-hint">${icon("info", 11)}<span>换乘走行耗时为按换乘形式给出的估算区间，未逐站实测；站外换乘需重新安检，请预留充足时间。</span></div>`;
        return section(cardHead("transfer", "换乘详情与走行耗时", `<span class="jn-card__hint">${lines.length >= 2 ? `${lines.length} 条线路` : "站外换乘"}</span>`) + blocks.join("") + hint);
    }

    function renderGround(station) {
        const items = groundOf(station);
        if (!items.length) return "";
        const list = items.map((item) => `<div class="jn-ground__item">
            <span class="jn-ground__icon">${icon(item.icon || "bus", 14)}</span>
            <div>
                <div class="jn-ground__title">${esc(item.title)}</div>
                <div class="jn-ground__desc">${esc(item.desc)}</div>
            </div>
        </div>`).join("");
        const hint = `<div class="jn-hint">${icon("info", 11)}<span>地面公交线路、班次与共享单车停放区以站外站牌和现场电子围栏为准。</span></div>`;
        return section(cardHead("bus", "地面接驳与微循环", `<span class="jn-card__hint">${items.length} 项</span>`) + `<div class="jn-ground">${list}</div>` + hint);
    }

    function platformSvg(kind, label) {
        const safeLabel = esc(label || "站台");
        const head = `<svg class="jn-platform__svg" viewBox="0 0 320 104" role="img" aria-label="${safeLabel}示意图" xmlns="http://www.w3.org/2000/svg">`;
        const concourse = `<rect x="10" y="8" width="300" height="20" rx="4" class="jn-svg-concourse"/><text x="18" y="22" class="jn-svg-label">站厅层</text>`;
        const shaft = `<rect x="142" y="28" width="36" height="24" rx="3" class="jn-svg-shaft"/><text x="160" y="44" text-anchor="middle" class="jn-svg-label jn-svg-label--tiny">楼扶梯</text>`;
        if (kind === "side") {
            return head + concourse + shaft
                + `<rect x="12" y="54" width="76" height="30" rx="4" class="jn-svg-platform"/>`
                + `<text x="50" y="73" text-anchor="middle" class="jn-svg-label jn-svg-label--platform">侧式站台</text>`
                + `<rect x="96" y="62" width="128" height="14" rx="3" class="jn-svg-track"/>`
                + `<text x="160" y="58" text-anchor="middle" class="jn-svg-label jn-svg-label--tiny">轨道</text>`
                + `<rect x="232" y="54" width="76" height="30" rx="4" class="jn-svg-platform"/>`
                + `<text x="270" y="73" text-anchor="middle" class="jn-svg-label jn-svg-label--platform">侧式站台</text>`
                + `</svg>`;
        }
        return head + concourse + shaft
            + `<rect x="12" y="62" width="118" height="14" rx="3" class="jn-svg-track"/>`
            + `<rect x="190" y="62" width="118" height="14" rx="3" class="jn-svg-track"/>`
            + `<rect x="130" y="54" width="60" height="30" rx="4" class="jn-svg-platform"/>`
            + `<text x="160" y="73" text-anchor="middle" class="jn-svg-label jn-svg-label--platform">岛式站台</text>`
            + `<text x="70" y="58" text-anchor="middle" class="jn-svg-label jn-svg-label--tiny">轨道</text>`
            + `<text x="250" y="58" text-anchor="middle" class="jn-svg-label jn-svg-label--tiny">轨道</text>`
            + `</svg>`;
    }

    function platformCard(line, platform) {
        const kind = platform.kind === "side" ? "side" : "island";
        const levels = Array.isArray(platform.levels) ? platform.levels : [];
        const levelHtml = levels.map((level) => `<div class="jn-stack__row"><span class="jn-stack__dot"></span><span>${esc(level)}</span></div>`).join("");
        return `<div class="jn-platform" style="--jn-line:${safeColor(line.color)}">
            <div class="jn-platform__head">
                <span class="jn-platform__line"><span class="jn-line__dot"></span>${esc(line.name || "线路")}</span>
                <span class="jn-platform__type">${esc(platform.type || (kind === "side" ? "侧式站台" : "岛式站台"))}</span>
            </div>
            <div class="jn-platform__visual">${platformSvg(kind, platform.type)}</div>
            ${levelHtml ? `<div class="jn-stack">${levelHtml}</div>` : ""}
            ${platform.access ? `<div class="jn-tip">${icon("elevator", 12)}<span>${esc(platform.access)}</span></div>` : ""}
            ${platform.bestDoor ? `<div class="jn-tip">${icon("train", 12)}<span>${esc(platform.bestDoor)}</span></div>` : ""}
        </div>`;
    }

    function renderPlatform(station) {
        const full = fullOf(station);
        if (!full || !full.imageUrl) return "";
        if (full.line === "云巴线" || primaryLineName(station) === "云巴线") return "";
        const title = `${full.name}站内设施图`;
        return section(cardHead("a11yplatform", "车站层级图", `<span class="jn-card__hint">济南地铁 APP 原图 · 点击查看大图</span>`)
            + `<div class="jn-line" style="padding:8px"><button type="button" class="jn-facility-trigger" data-jn-facility-image="${esc(full.imageUrl)}" data-jn-facility-title="${esc(title)}" aria-label="查看${esc(title)}大图"><img src="${esc(full.imageUrl)}" alt="${esc(title)}" loading="lazy"><span class="jn-facility-trigger__hint">${icon("search", 12)}<span>点击查看大图</span></span></button></div>`);
    }

    function renderFacilities(station) {
        const items = facilitiesOf(station);
        if (!items.length) return "";
        const list = items.map((item) => `<div class="jn-facility">
            <span class="jn-facility__icon">${icon(item.icon || "info", 14)}</span>
            <div>
                <div class="jn-facility__name">${esc(item.name)}</div>
                <div class="jn-facility__loc">${esc(item.loc)}</div>
            </div>
        </div>`).join("");
        const hint = `<div class="jn-hint">${icon("info", 11)}<span>母婴室、AED 与无障碍设施的位置以车站现场公示、导向标识和客服中心指引为准。</span></div>`;
        return section(cardHead("aed", "母婴与应急设施指南", `<span class="jn-card__hint">${items.length} 项</span>`) + `<div class="jn-facilities">${list}</div>` + hint);
    }

    function renderNote() {
        const meta = getData().meta || {};
        const note = "所有站点信息均来自济南地铁APP及市开放数据，具体请以车站导向标识及信息为准";
        const updated = meta.updated ? `<div class="jn-note__meta">数据整理：${esc(meta.updated)}</div>` : "";
        return `<div class="jn-note">${icon("info", 12)}<div><div>${esc(note)}</div>${updated}</div></div>`;
    }

    function shouldRender(context) {
        return Boolean(context && context.station);
    }

    function render(context) {
        const station = context && context.station;
        if (!station) return "";
        ensureStyles();
        return `<div class="jn-guide" data-jn-guide>
            ${renderHero(station, context)}
            ${renderIntro(station)}
            ${renderFirstLast(station, context)}
            ${renderHeritage(station)}
            ${renderExits(station)}
            ${renderPlatform(station)}
            ${renderNote()}
        </div>`;
    }

    /* ======================================================================
     * 挂载后：候车时间滚动刷新
     * ==================================================================== */

    function findPane(infoPanel, context) {
        const index = context && context.tabIndex;
        if (index === undefined || index === null) return infoPanel;
        if (!infoPanel || typeof infoPanel.querySelector !== "function") return infoPanel;
        return infoPanel.querySelector(`.tab-pane[data-tab-index="${String(index).replace(/"/g, '\\"')}"]`) || infoPanel;
    }

    function applyServiceView(card, view) {
        const stateEl = card.querySelector("[data-jn-state]");
        if (stateEl) {
            stateEl.textContent = view.stateText;
            stateEl.className = `jn-line__state ${view.stateClass}`;
        }
        const numEl = card.querySelector("[data-jn-num]");
        if (numEl) numEl.textContent = view.num;
        const unitEl = card.querySelector("[data-jn-unit]");
        if (unitEl) unitEl.textContent = view.unit;
        const followEl = card.querySelector("[data-jn-follow]");
        if (followEl) followEl.textContent = view.follow;
        const barEl = card.querySelector("[data-jn-bar]");
        if (barEl) barEl.style.width = `${Number(view.bar) || 0}%`;
    }

    function updateAll(host) {
        if (!host || typeof host.querySelectorAll !== "function") return;
        const now = new Date();
        host.querySelectorAll("[data-jn-service-line]").forEach((lineEl) => {
            const lineId = lineEl.getAttribute("data-jn-service-line");
            const board = getData().lines ? getData().lines[lineId] : null;
            if (!board) return;
            const view = arrivalView(board, now);
            if (view) applyServiceView(lineEl, view);
        });
        host.querySelectorAll("[data-jn-tt-index]").forEach((card) => {
            const stationId = card.getAttribute("data-jn-station");
            const index = Number(card.getAttribute("data-jn-tt-index"));
            const stationData = stationId && getData().stations ? getData().stations[stationId] : null;
            const entry = stationData && Array.isArray(stationData.timetable) ? stationData.timetable[index] : null;
            if (!entry) return;
            const view = timetableView(entry, now);
            if (!view) return;
            applyServiceView(card, view);
            const upcomingEl = card.querySelector("[data-jn-tt-upcoming]");
            if (upcomingEl) upcomingEl.textContent = view.upcomingText;
        });
    }

    function closeFacilityViewer() {
        const viewer = document.getElementById("jn-facility-viewer");
        if (!viewer) return;
        viewer.classList.remove("is-open");
        document.body.style.overflow = "";
    }

    function openFacilityViewer(src, title, fallback) {
        if (!src) return;
        let viewer = document.getElementById("jn-facility-viewer");
        if (!viewer) {
            viewer = document.createElement("div");
            viewer.id = "jn-facility-viewer";
            viewer.className = "jn-image-viewer";
            viewer.innerHTML = `<button type="button" class="jn-image-viewer__close" aria-label="关闭大图">×</button><img alt="">`;
            document.body.appendChild(viewer);
            viewer.addEventListener("click", (event) => {
                if (event.target === viewer) closeFacilityViewer();
            });
            viewer.querySelector(".jn-image-viewer__close").addEventListener("click", closeFacilityViewer);
            document.addEventListener("keydown", (event) => {
                if (event.key === "Escape") closeFacilityViewer();
            });
        }
        const image = viewer.querySelector("img");
        image.dataset.fallback = fallback || "";
        image.onerror = () => {
            image.onerror = null;
            if (image.dataset.fallback) image.src = image.dataset.fallback;
        };
        image.src = src;
        image.alt = title || "站内设施图";
        viewer.classList.add("is-open");
        document.body.style.overflow = "hidden";
    }

    function apiFirstLastRows(lines) {
        return lines.map((line) => {
            const accent = lineAccent(line.lineName);
            const dirs = (line.lineDirectionDetailList || []).map((direction) => {
                const times = [];
                (direction.timeDetails || []).forEach((sectionItem) => {
                    (sectionItem.detailList || []).forEach((time) => {
                        if (parseHM(time) !== null) times.push(time);
                    });
                });
                times.sort((a, b) => parseHM(a) - parseHM(b));
                return times.length
                    ? { direction: direction.direction, first: times[0], last: times[times.length - 1] }
                    : null;
            }).filter(Boolean);
            if (!dirs.length) return "";
            const label = lines.length > 1
                ? `<div style="display:flex;align-items:center;gap:5px;font-size:10px;font-weight:700;color:${accent};margin:2px 0 0"><span style="width:6px;height:6px;border-radius:50%;background:${accent}"></span>${esc(line.lineName)}</div>`
                : "";
            return label + dirs.map((direction) => `<div style="display:flex;align-items:center;gap:8px;padding:5px 0;border-top:1px solid var(--border-color)">
                <span style="flex:0 0 62px;font-size:11px;color:var(--text-light);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">往${esc(direction.direction || "")}</span>
                <span style="font-size:11px;color:var(--text-main)">首班 <strong>${esc(direction.first)}</strong></span>
                <span style="margin-left:auto;font-size:11px;color:var(--text-main)">末班 <strong>${esc(direction.last)}</strong></span>
            </div>`).join("");
        }).filter(Boolean).join("");
    }

    async function hydrateFirstLast(root) {
        if (!root || root.dataset.jnFirstLastBound === "1") return;
        root.dataset.jnFirstLastBound = "1";
        const name = root.getAttribute("data-jn-firstlast-station");
        if (!name) return;
        try {
            const payload = await fetchJinanStationTime(name);
            if (!root.isConnected || !payload || payload.code !== 200 || !payload.data) return;
            const allowed = (root.getAttribute("data-jn-firstlast-lines") || "").split("|").filter(Boolean);
            const lines = (payload.data.stationTimeLines || [])
                .map((line) => Object.assign({}, line, { lineName: normalizeLineName(line.lineName) }))
                .filter((line) => allowed.includes(line.lineName));
            if (!lines.length) return;
            const rows = apiFirstLastRows(lines);
            if (rows) {
                root.innerHTML = rows;
                root.dataset.jnApi = "1";
            }
        } catch (err) {
            // 保留静态首末班兜底
        }
    }

    function onMounted(infoPanel, context) {
        ensureStyles();
        const pane = findPane(infoPanel, context);
        if (!pane || typeof pane.querySelector !== "function") return;
        const host = pane.querySelector("[data-jn-guide]");
        if (!host || host.dataset.jnBound === "1") return;
        host.dataset.jnBound = "1";
        updateAll(host);
        host.querySelectorAll("[data-jn-firstlast-root]").forEach((root) => hydrateFirstLast(root));

        const exitsRoot = host.querySelector("[data-jn-exits-root]");
        if (!(exitsRoot && exitsRoot.dataset.jnFull === "1")) {
            ensureFullData().then(() => {
                if (!host.isConnected) return;
                const station = context && context.station;
                if (!station) return;
                const flRoot = host.querySelector("[data-jn-firstlast-root]");
                if (flRoot && flRoot.dataset.jnApi !== "1") {
                    const records = fullRecordsOf(station, (context.lineInfo && context.lineInfo.name) || "");
                    if (records.length) {
                        flRoot.innerHTML = firstLastRows(records);
                    }
                }
                if (exitsRoot) {
                    const nextExitsHtml = renderExitsInner(station);
                    if (nextExitsHtml) exitsRoot.innerHTML = nextExitsHtml;
                    exitsRoot.dataset.jnFull = "1";
                }
            });
        }

        host.querySelectorAll("[data-jn-refresh]").forEach((button) => {
            button.addEventListener("click", (event) => {
                event.stopPropagation();
                updateAll(host);
                button.classList.add("is-busy");
                window.setTimeout(() => button.classList.remove("is-busy"), 700);
            });
        });

        host.querySelectorAll("[data-jn-facility-image]").forEach((button) => {
            button.addEventListener("click", (event) => {
                event.preventDefault();
                event.stopPropagation();
                openFacilityViewer(
                    button.getAttribute("data-jn-facility-image"),
                    button.getAttribute("data-jn-facility-title"),
                    button.getAttribute("data-jn-facility-fallback")
                );
            });
        });

        const timer = window.setInterval(() => {
            if (!host.isConnected) {
                window.clearInterval(timer);
                return;
            }
            if (typeof document !== "undefined" && document.hidden) return;
            updateAll(host);
        }, 15000);
    }

    /* ======================================================================
     * 注册
     * ==================================================================== */

    function register() {
        const board = typeof window !== "undefined" ? window.StationBoard : null;
        if (!board || typeof board.registerModule !== "function") {
            register._tries = (register._tries || 0) + 1;
            if (register._tries < 40 && typeof window !== "undefined" && typeof window.setTimeout === "function") {
                window.setTimeout(register, 50);
            } else if (typeof console !== "undefined" && console.warn) {
                console.warn("[jinan_station_board] StationBoard 尚未就绪，济南「泉城出行」模块未注册。");
            }
            return;
        }
        if (typeof board.getModule === "function" && board.getModule(MODULE_ID)) return;
        board.registerModule({
            id: MODULE_ID,
            name: "济南泉城出行指南",
            targetTab: TAB_ID,
            order: 10,
            enabled: true,
            shouldRender,
            render,
            onMounted
        });
        try {
            document.dispatchEvent(new CustomEvent("cgo:city-module-ready", {
                detail: { cityId: "jinan", moduleId: MODULE_ID }
            }));
        } catch (err) {
            // 事件派发失败不影响模块注册
        }
    }

    ensureStyles();
    register();
})();

/* ======================================================================
 * 线路选项卡「下一班车」模块
 * 渲染位置紧接「上一站 / 下一站」之后，展示当前线路两个方向的
 * 下一班预计分钟数；数据来自 data_station_full.js。
 * ==================================================================== */
(function () {
    const NEXT_MODULE_ID = "jinan-next-train";

    const esc = (text) => String(text == null ? "" : text).replace(/[&<>"']/g, (ch) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));

    function parseHM(value) {
        const match = /^(\d{1,2}):(\d{2})$/.exec(String(value || "").trim());
        if (!match) return null;
        const hour = Number(match[1]);
        const minute = Number(match[2]);
        if (hour > 23 || minute > 59) return null;
        return hour * 60 + minute;
    }

    function jinanMinutes() {
        const shifted = new Date(Date.now() + 8 * 60 * 60 * 1000);
        return shifted.getUTCHours() * 60 + shifted.getUTCMinutes() + shifted.getUTCSeconds() / 60;
    }

    function nextTrain(direction) {
        const all = [];
        (direction.sections || []).forEach((section) => {
            (section.times || []).forEach((time) => {
                const minutes = parseHM(time);
                if (minutes !== null) all.push({ time, minutes });
            });
        });
        all.sort((a, b) => a.minutes - b.minutes);
        const now = jinanMinutes();
        const next = all.find((item) => item.minutes >= now);
        if (!next) return null;
        return { time: next.time, wait: Math.max(1, Math.ceil(next.minutes - now)) };
    }

    function stationName(context) {
        const station = context.station || {};
        if (station.cn || station.name) return station.cn || station.name;
        const data = window.stationsData || {};
        const entry = data[station.id];
        return entry ? (entry.cn || entry.name || String(station.id || "")) : String(station.id || "");
    }

    function normalizeLabel(value) {
        return String(value || "")
            .replace(/[（）()]/g, "")
            .replace(/云巴线|云巴|济阳线|万象城/g, "")
            .replace(/\s+/g, "")
            .trim();
    }

    function normalizeLineName(value) {
        const name = String(value || "").trim();
        if (/^云巴/i.test(name)) return "云巴线";
        // 6号线分段运营：接口返回「6号线(东段)」「6号线(西段)」，城市侧统一记为 6号线
        if (/^6号线\s*[（(]\s*[东西]段\s*[）)]$/.test(name)) return "6号线";
        return name;
    }

    function apiStationName(value) {
        return String(value || "").replace(/[（(][^）)]*[）)]/g, "").trim();
    }

    function allowedLinesOf(context) {
        const station = (context && context.station) || {};
        const active = normalizeLineName((context && context.lineInfo && context.lineInfo.name) || "");
        const id = String(station.id || "");
        if (station.type !== "tsf" && active) return [active];
        if (station.type === "tsf") {
            const members = (window.linesData || [])
                .filter((line) => Array.isArray(line.stationIds) && line.stationIds.includes(id))
                .map((line) => normalizeLineName(line.name))
                .filter(Boolean);
            if (members.length) return members;
        }
        if (/^JYB/i.test(id)) return ["云巴线"];
        if (/^JN7/i.test(id)) return ["济阳线"];
        if (id === "JN304") return ["3号线", "6号线"];
        if (id === "JN804" || id === "JN805") return ["8号线"];
        if (station.type !== "tsf") {
            const match = /^JN(\d)/i.exec(id);
            if (match) return [`${Number(match[1])}号线`];
        }
        return active ? [active] : [];
    }

    function fullListOf(context) {
        const all = window.JINAN_STATION_FULL && window.JINAN_STATION_FULL.stations;
        if (!all) return [];
        const name = stationName(context);
        const variants = [name, name.replace(/站$/, "")]
            .map(normalizeLabel)
            .filter(Boolean);
        const active = normalizeLineName((context && context.lineInfo && context.lineInfo.name) || "");
        const allowed = allowedLinesOf(context);
        const allowedLines = allowed.length ? allowed : null;
        const records = [];
        for (const [key, value] of Object.entries(all)) {
            const normalized = normalizeLabel(key.split("|")[1] || "");
            if (!variants.includes(normalized) && !variants.includes(normalized.replace(/站$/, ""))) continue;
            if (!value || !Array.isArray(value.directions) || !value.directions.length) continue;
            if (allowedLines && !allowedLines.includes(value.line)) continue;
            records.push(value);
        }
        records.sort((a, b) => {
            const aActive = a.line === active ? 1 : 0;
            const bActive = b.line === active ? 1 : 0;
            return bActive - aActive;
        });
        return records;
    }

    function lineColor(lineName) {
        const target = normalizeLineName(lineName);
        const lines = window.linesData || [];
        const line = lines.find((item) => item && normalizeLineName(item.name) === target);
        return (line && line.color) || "var(--primary-color)";
    }

    function rowsHtml(directions, accent) {
        return directions.map((direction) => {
            const next = nextTrain(direction);
            const wait = next ? next.wait : null;
            const time = next ? next.time : "";
            const value = wait === null
                ? `<span style="font-size:11px;color:var(--text-light)">今日已收班</span>`
                : `<span style="font-size:22px;font-weight:800;line-height:1;color:${esc(accent)};font-variant-numeric:tabular-nums">${wait}</span><span style="font-size:10px;color:var(--text-light);margin-left:2px">分钟</span>`;
            const hint = wait === null
                ? `<span style="font-size:10px;color:var(--text-light)">首班 ${esc(direction.first || "—")}</span>`
                : `<span style="font-size:10px;color:var(--text-light)">预计 ${esc(time)}</span>`;
            return `<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--border-color)">
                <span style="flex:0 0 62px;font-size:11px;color:var(--text-light);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">往${esc(direction.direction || "")}</span>
                <span style="display:inline-flex;align-items:baseline;min-width:56px">${value}</span>
                <span style="margin-left:auto;text-align:right">${hint}</span>
            </div>`;
        }).join("");
    }

    function waitText(value) {
        const minutes = parseHM(value);
        if (minutes === null) return null;
        const wait = Math.ceil(minutes - jinanMinutes());
        if (wait <= 0) return "即将进站";
        return `${Math.max(1, wait)} 分钟`;
    }

    function apiRowsHtml(line, accent) {
        const directions = Array.isArray(line && line.lineDirectionDetailList) ? line.lineDirectionDetailList : [];
        if (!directions.length) return "";
        return directions.map((direction) => {
            const candidates = [direction.arrivalTime, direction.nextArrivalTIme]
                .filter((value) => parseHM(value) !== null);
            const now = jinanMinutes();
            const next = candidates.find((value) => parseHM(value) >= now) || candidates[0] || "";
            const following = candidates.find((value) => value !== next) || "";
            const wait = waitText(next);
            const value = wait === null
                ? `<span style="font-size:11px;color:var(--text-light)">今日已收班</span>`
                : wait === "即将进站"
                    ? `<span style="font-size:15px;font-weight:800;line-height:1;color:${esc(accent)}">即将进站</span>`
                    : `<span style="font-size:22px;font-weight:800;line-height:1;color:${esc(accent)};font-variant-numeric:tabular-nums">${esc(wait.replace(" 分钟", ""))}</span><span style="font-size:10px;color:var(--text-light);margin-left:2px">分钟</span>`;
            const hint = next
                ? `<span style="font-size:10px;color:var(--text-light)">预计 ${esc(next)}${following ? ` · 后班 ${esc(following)}` : ""}</span>`
                : `<span style="font-size:10px;color:var(--text-light)">以现场为准</span>`;
            return `<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--border-color)">
                <span style="flex:0 0 62px;font-size:11px;color:var(--text-light);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">往${esc(direction.direction || "")}</span>
                <span style="display:inline-flex;align-items:baseline;min-width:56px">${value}</span>
                <span style="margin-left:auto;text-align:right">${hint}</span>
            </div>`;
        }).join("");
    }

    function apiCardHtml(lines, active) {
        const ordered = (lines || []).slice().sort((a, b) => {
            const aActive = a.lineName === active ? 1 : 0;
            const bActive = b.lineName === active ? 1 : 0;
            return bActive - aActive;
        });
        const groups = ordered.map((line, index) => {
            const accent = lineColor(line.lineName);
            const directions = apiRowsHtml(line, accent);
            if (!directions) return "";
            const label = ordered.length > 1
                ? `<div style="display:flex;align-items:center;gap:5px;font-size:10px;font-weight:700;color:${esc(accent)};margin:${index ? "8px" : "2px"} 0 0"><span style="width:6px;height:6px;border-radius:50%;background:${esc(accent)}"></span>${esc(line.lineName)}${line.lineName === active ? "（当前）" : ""}</div>`
                : "";
            return `${label}${directions}`;
        }).filter(Boolean).join("");
        if (!groups) return "";
        const accent = lineColor(active) || "var(--primary-color)";
        return `<div style="margin:8px 0;padding:10px 12px;border:1px solid var(--border-color);border-left:3px solid ${esc(accent)};border-radius:9px;background:var(--card-sub-bg,var(--control-bg,transparent))">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
                <span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;color:var(--text-main)"><cgo-icon name="time" size="14"></cgo-icon><span>下一班车</span></span>
                <span style="font-size:10px;color:var(--text-light)">实时 · 济南地铁 APP</span>
            </div>
            ${groups}
        </div>`;
    }

    function sharedApi() {
        return (typeof window !== "undefined" && window.__JINAN_BOARD_SHARED__) || {};
    }

    async function hydrateNextTrain(root, name, active) {
        if (!root || !name) return;
        const fetcher = sharedApi().fetchJinanStationTime;
        if (typeof fetcher !== "function") return;
        root.dataset.jnHydrated = "1";
        try {
            const payload = await fetcher(name);
            if (!root.isConnected || !payload || payload.code !== 200 || !payload.data) return;
            const allowed = (root.getAttribute("data-jn-next-lines") || "").split("|").filter(Boolean);
            const lines = (payload.data.stationTimeLines || [])
                .map((line) => Object.assign({}, line, { lineName: normalizeLineName(line.lineName) }))
                .filter((line) => allowed.includes(line.lineName));
            if (!lines.length) return;
            const html = apiCardHtml(lines, active);
            if (html) {
                root.style.display = "";
                root.innerHTML = html;
                root.dataset.jnApi = "1";
            }
        } catch (err) {
            // 接口不可用时保留静态时刻兜底
        }
    }

    function staticCardHtml(records, active) {
        if (!records.length) return "";
        const groups = records.map((full, index) => {
            const directions = (full.directions || []).filter((item) => item && Array.isArray(item.sections) && item.sections.length);
            if (!directions.length) return "";
            const accent = lineColor(full.line);
            const label = records.length > 1
                ? `<div style="display:flex;align-items:center;gap:5px;font-size:10px;font-weight:700;color:${esc(accent)};margin:${index ? "8px" : "2px"} 0 0"><span style="width:6px;height:6px;border-radius:50%;background:${esc(accent)}"></span>${esc(full.line)}${full.line === active ? "（当前）" : ""}</div>`
                : "";
            return `${label}${rowsHtml(directions, accent)}`;
        }).filter(Boolean).join("");
        if (!groups) return "";
        const accent = lineColor(active) || "var(--primary-color)";
        return `<div style="margin:8px 0;padding:10px 12px;border:1px solid var(--border-color);border-left:3px solid ${esc(accent)};border-radius:9px;background:var(--card-sub-bg,var(--control-bg,transparent))">
            <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
                <span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;color:var(--text-main)"><cgo-icon name="time" size="14"></cgo-icon><span>下一班车</span></span>
                <span style="font-size:10px;color:var(--text-light)">${records.length > 1 ? `${records.length} 条线路` : esc(records[0].line)}</span>
            </div>
            ${groups}
        </div>`;
    }

    function render(context) {
        const records = fullListOf(context);
        const fullLoaded = Boolean(window.JINAN_STATION_FULL && window.JINAN_STATION_FULL.stations);
        if (fullLoaded && !records.length) return "";
        const active = (context.lineInfo && context.lineInfo.name) || "";
        const allowed = records.length ? records.map((record) => record.line) : allowedLinesOf(context);
        if (!allowed.length) return "";
        let card = staticCardHtml(records, active);
        if (!card) {
            if (fullLoaded) return "";
            const accent = lineColor(active) || "var(--primary-color)";
            card = `<div style="margin:8px 0;padding:10px 12px;border:1px solid var(--border-color);border-left:3px solid ${esc(accent)};border-radius:9px;background:var(--card-sub-bg,var(--control-bg,transparent))">
                <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
                    <span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;color:var(--text-main)"><cgo-icon name="time" size="14"></cgo-icon><span>下一班车</span></span>
                    <span style="font-size:10px;color:var(--text-light)">${esc(active || allowed[0])}</span>
                </div>
                <div style="font-size:11px;color:var(--text-light);padding:4px 0">正在加载时刻信息…</div>
            </div>`;
        }
        return `<div data-jn-next-root${fullLoaded ? ' data-jn-full="1"' : ""} data-jn-next-station="${esc(apiStationName(stationName(context)))}" data-jn-next-active="${esc(active)}" data-jn-next-lines="${esc(allowed.join("|"))}">${card}</div>`;
    }

    function findTargetPane(infoPanel, context) {
        const index = context && context.tabIndex;
        if (index === undefined || index === null || !infoPanel || typeof infoPanel.querySelector !== "function") {
            return infoPanel;
        }
        return infoPanel.querySelector(`.tab-pane[data-tab-index="${String(index).replace(/"/g, '\\"')}"]`) || infoPanel;
    }

    function register() {
        const board = window.StationBoard;
        if (!board || typeof board.registerModule !== "function") {
            window.setTimeout(register, 60);
            return;
        }
        if (typeof board.getModule === "function" && board.getModule(NEXT_MODULE_ID)) return;
        board.registerModule({
            id: NEXT_MODULE_ID,
            name: "济南下一班车",
            targetTab: "line-tab",
            order: 25,
            enabled: true,
            shouldRender(context) {
                if (!context || !context.station) return false;
                if (window.JINAN_STATION_FULL && window.JINAN_STATION_FULL.stations) {
                    return fullListOf(context).length > 0;
                }
                return allowedLinesOf(context).length > 0;
            },
            render,
            onMounted(infoPanel, context) {
                const pane = findTargetPane(infoPanel, context);
                const roots = pane && typeof pane.querySelectorAll === "function"
                    ? Array.from(pane.querySelectorAll("[data-jn-next-root]"))
                    : [];
                roots.forEach((root) => {
                    if (!root || root.dataset.jnApiBound === "1") return;
                    root.dataset.jnApiBound = "1";
                    const name = root.getAttribute("data-jn-next-station");
                    const active = root.getAttribute("data-jn-next-active") || "";

                    if (root.dataset.jnFull !== "1" && typeof sharedApi().ensureFullData === "function") {
                        sharedApi().ensureFullData().then(() => {
                            if (!root.isConnected || root.dataset.jnApi === "1") return;
                            const html = staticCardHtml(fullListOf(context), active);
                            if (html) {
                                root.innerHTML = html;
                            } else {
                                root.innerHTML = "";
                                root.style.display = "none";
                            }
                            root.dataset.jnFull = "1";
                        });
                    }

                    hydrateNextTrain(root, name, active);
                    const timer = window.setInterval(() => {
                        if (!root.isConnected) {
                            window.clearInterval(timer);
                            return;
                        }
                        if (typeof document !== "undefined" && document.hidden) return;
                        hydrateNextTrain(root, name, active);
                    }, 60000);
                });
            }
        });
    }

    register();
})();
