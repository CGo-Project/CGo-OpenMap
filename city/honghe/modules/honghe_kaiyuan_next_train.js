/**
 * CGo OpenMap - 开远米轨观光小火车「下一班车」模块
 *
 * 车站选项卡「下一班车」按济南同名卡片的结构，以
 * window.HONGHE_KAIYUAN_TIMETABLE 的定时时刻表推算：
 * - 去程、返程各显示下一班在该站的到站 / 发车时间与倒计时；
 * - 57303/57304 仅在周末、国家法定节假日及红河州州内节假日开行；
 * - 页面每 30 秒刷新一次，时间口径固定为北京时间。
 */

(function () {
    "use strict";

    const MODULE_ID = "honghe-kaiyuan-next-train";
    const LINE_ID = "HHKY";
    const CHINA_OFFSET_MS = 8 * 60 * 60 * 1000;
    const REFRESH_MS = 30000;
    const WEEKEND_DAYS = [0, 6];

    let holidayCache = null;
    let holidayCacheSource = null;

    const esc = (text) => String(text == null ? "" : text).replace(/[&<>"']/g, (ch) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[ch]));

    function pad2(value) {
        return String(value).padStart(2, "0");
    }

    function parseHM(value) {
        const match = /^(\d{1,2}):(\d{2})$/.exec(String(value == null ? "" : value).trim());
        if (!match) return null;
        const hour = Number(match[1]);
        const minute = Number(match[2]);
        if (hour > 23 || minute > 59) return null;
        return hour * 60 + minute;
    }

    function chinaClock(date) {
        const shifted = new Date(date.getTime() + CHINA_OFFSET_MS);
        return {
            weekday: shifted.getUTCDay(),
            minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes() + shifted.getUTCSeconds() / 60,
            dateKey: `${shifted.getUTCFullYear()}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}`
        };
    }

    function expandRanges(ranges) {
        const dates = new Set();
        (ranges || []).forEach((range) => {
            if (!range || !range.from || !range.to) return;
            const start = new Date(`${range.from}T00:00:00Z`);
            const end = new Date(`${range.to}T00:00:00Z`);
            if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) return;
            for (let cur = start; cur <= end; cur = new Date(cur.getTime() + 86400000)) {
                dates.add(`${cur.getUTCFullYear()}-${pad2(cur.getUTCMonth() + 1)}-${pad2(cur.getUTCDate())}`);
            }
        });
        return dates;
    }

    function holidaySet(schedule) {
        if (holidayCache && holidayCacheSource === schedule) return holidayCache;
        const ranges = [
            ...((schedule.holidayRanges && schedule.holidayRanges.national) || []),
            ...((schedule.holidayRanges && schedule.holidayRanges.honghe) || [])
        ];
        holidayCache = expandRanges(ranges);
        holidayCacheSource = schedule;
        return holidayCache;
    }

    function isExtraServiceDay(clock, schedule) {
        if (WEEKEND_DAYS.includes(clock.weekday)) return true;
        return holidaySet(schedule).has(clock.dateKey);
    }

    function getSchedule() {
        return typeof window !== "undefined" ? window.HONGHE_KAIYUAN_TIMETABLE : null;
    }

    function lineColor() {
        const lines = (typeof window !== "undefined" && Array.isArray(window.linesData)) ? window.linesData : [];
        const line = lines.find((item) => item && item.id === LINE_ID);
        return (line && line.color) || "#794013";
    }

    function tripsOfDirection(schedule, direction, extraDay) {
        return (schedule.trips || []).filter((trip) => {
            if (!trip || trip.direction !== direction) return false;
            return trip.runsOn === "daily" || extraDay;
        });
    }

    function eventsOfDirection(schedule, direction, stationId, extraDay) {
        const meta = schedule.directions && schedule.directions[direction];
        if (!meta) return [];
        return tripsOfDirection(schedule, direction, extraDay).map((trip) => {
            const stop = trip.stops && trip.stops[stationId];
            if (!stop) return null;
            const isOrigin = stationId === meta.originId;
            const value = isOrigin ? stop.depart : stop.arrive;
            const minutes = parseHM(value);
            if (minutes === null) return null;
            return {
                minutes,
                time: value,
                kind: isOrigin ? "开" : "到",
                tripId: trip.id
            };
        }).filter(Boolean).sort((a, b) => a.minutes - b.minutes);
    }

    function directionView(schedule, direction, stationId, clock, extraDay) {
        const meta = schedule.directions && schedule.directions[direction];
        if (!meta) return null;
        const events = eventsOfDirection(schedule, direction, stationId, extraDay);
        const next = events.find((event) => event.minutes >= clock.minutes) || null;
        return {
            label: meta.label,
            first: events[0] || null,
            next
        };
    }

    function rowsHtml(rows, accent) {
        return rows.map((row) => {
            if (!row) return "";
            const value = row.next
                ? `<span style="font-size:22px;font-weight:800;line-height:1;color:${esc(accent)};font-variant-numeric:tabular-nums">${Math.max(1, Math.ceil(row.next.minutes - row.clockMinutes))}</span><span style="font-size:10px;color:var(--text-light);margin-left:2px">分钟</span>`
                : `<span style="font-size:11px;color:var(--text-light)">今日已收班</span>`;
            const hint = row.next
                ? `<span style="font-size:10px;color:var(--text-light)">预计 ${esc(row.next.time)} ${esc(row.next.kind)} · ${esc(row.next.tripId)}</span>`
                : `<span style="font-size:10px;color:var(--text-light)">首班 ${esc(row.first ? row.first.time : "—")}</span>`;
            return `<div style="display:flex;align-items:center;gap:8px;padding:6px 0;border-top:1px solid var(--border-color)">
                <span style="flex:0 0 76px;font-size:11px;color:var(--text-light);overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(row.label)}</span>
                <span style="display:inline-flex;align-items:baseline;min-width:56px">${value}</span>
                <span style="margin-left:auto;text-align:right;white-space:nowrap">${hint}</span>
            </div>`;
        }).join("");
    }

    function cardInnerHtml(stationId) {
        const schedule = getSchedule();
        if (!schedule) return "";
        const accent = lineColor();
        const clock = chinaClock(new Date());
        const extraDay = isExtraServiceDay(clock, schedule);
        const technical = schedule.technicalStops && schedule.technicalStops[stationId];

        const heading = `<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
            <span style="display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;color:var(--text-main)"><cgo-icon name="time" size="14"></cgo-icon><span>下一班车</span></span>
            <span style="font-size:10px;color:var(--text-light)">${technical ? "技术停车站" : "开远米轨 · 非实时"}</span>
        </div>`;

        if (technical) {
            return `${heading}
                <div style="padding:4px 0 2px;font-size:11px;line-height:1.65;color:var(--text-light)">${esc(technical)}</div>
                <div style="margin-top:6px;padding-top:6px;border-top:1px solid var(--border-color);font-size:10px;line-height:1.55;color:var(--text-light)">57303 / 57304 仅在周末、国家法定节假日及红河州州庆、火把节、矻扎扎节等节假日开行。</div>`;
        }

        const directions = Object.keys(schedule.directions || {});
        const rows = directions.map((direction) => directionView(schedule, direction, stationId, clock, extraDay))
            .filter(Boolean)
            .map((view) => ({
                label: view.label,
                first: view.first,
                next: view.next,
                clockMinutes: clock.minutes
            }));

        if (!rows.length) return "";
        const dayRule = extraDay
            ? "今日运行：周末 / 节假日运行图（3 趟，含加开 57303 / 57304）"
            : "今日运行：工作日运行图（2 趟；57303 / 57304 周末及节假日开行）";

        return `${heading}
            ${rowsHtml(rows, accent)}
            <div style="margin-top:6px;padding-top:6px;border-top:1px solid var(--border-color);font-size:10px;line-height:1.55;color:var(--text-light)">${esc(dayRule)}</div>`;
    }

    function shouldRender(context) {
        const station = context && context.station;
        if (!station || !station.id) return false;
        if (!station.relatedLines || !station.relatedLines.includes(LINE_ID)) return false;
        if (context.lineInfo && context.lineInfo.id && context.lineInfo.id !== LINE_ID) return false;
        return Boolean(getSchedule());
    }

    function render(context) {
        const stationId = (context && context.station && context.station.id) || "";
        const inner = cardInnerHtml(stationId);
        if (!inner) return "";
        const accent = lineColor();
        return `<div data-honghe-kaiyuan-next-root="1" data-station-id="${esc(stationId)}" style="margin:8px 0;padding:10px 12px;border:1px solid var(--border-color);border-left:3px solid ${esc(accent)};border-radius:9px;background:var(--card-sub-bg,var(--control-bg,transparent))">${inner}</div>`;
    }

    function onMounted(infoPanel, context) {
        if (!infoPanel || !context || !context.station) return;
        const roots = infoPanel.querySelectorAll("[data-honghe-kaiyuan-next-root]");
        roots.forEach((root) => {
            if (root.dataset.hongheTimer === "1") return;
            if (root.getAttribute("data-station-id") !== context.station.id) return;
            root.dataset.hongheTimer = "1";
            const timer = window.setInterval(() => {
                if (!root.isConnected) {
                    window.clearInterval(timer);
                    return;
                }
                if (typeof document !== "undefined" && document.hidden) return;
                const inner = cardInnerHtml(context.station.id);
                if (inner) root.innerHTML = inner;
            }, REFRESH_MS);
        });
    }

    function register() {
        const board = typeof window !== "undefined" ? window.StationBoard : null;
        if (!board || typeof board.registerModule !== "function") {
            register._tries = (register._tries || 0) + 1;
            if (register._tries < 200 && typeof window.setTimeout === "function") {
                window.setTimeout(register, 50);
            } else if (typeof console !== "undefined" && console.warn) {
                console.warn("[honghe_kaiyuan_next_train] StationBoard 尚未就绪，模块未注册。");
            }
            return;
        }
        if (typeof board.getModule === "function" && board.getModule(MODULE_ID)) return;
        board.registerModule({
            id: MODULE_ID,
            name: "开远米轨下一班车",
            targetTab: "line-tab",
            order: 25,
            enabled: true,
            shouldRender,
            render,
            onMounted
        });
    }

    register();
})();
