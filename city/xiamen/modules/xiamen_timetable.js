/**
 * CGo OpenMap - 厦门车站信息板：首末班车时刻 (city/xiamen/modules/xiamen_timetable.js)
 *
 * 读取 data_timetable.js 的 GLOBAL_SCHEDULE_DATA，按「终点站方向」展示首班 / 末班时间。
 * 数据来自厦门地铁 / 厦门公交官方首末班车时刻图。
 */

(function () {
    "use strict";
    if (!window.StationBoard || typeof window.StationBoard.registerModule !== "function") return;

    function esc(text) {
        return String(text == null ? "" : text).replace(/[&<>"']/g, (c) => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        }[c]));
    }

    function getEntry(lineId, stationId) {
        if (typeof GLOBAL_SCHEDULE_DATA === "undefined" || !GLOBAL_SCHEDULE_DATA) return null;
        return GLOBAL_SCHEDULE_DATA[lineId]?.[stationId] || null;
    }

    function timeText(v) {
        return v && v !== "--" ? esc(v) : "—";
    }

    window.StationBoard.registerModule({
        id: "xiamen-line-timetable",
        name: "首末班车",
        targetTab: "line-tab",
        order: 22,
        shouldRender(context) {
            const entry = getEntry(context.lineInfo?.id, context.station?.id);
            return Boolean(entry && entry.directions && Object.keys(entry.directions).length);
        },
        render(context) {
            const entry = getEntry(context.lineInfo.id, context.station.id);
            const dirs = Object.entries(entry.directions || {});
            if (!dirs.length) return "";
            const rows = dirs.map(([dest, bound]) => `
                <div style="display:grid; grid-template-columns: 1fr auto auto; gap: 2px 10px; align-items:baseline; padding:3px 0; border-bottom:1px solid var(--border-color);">
                    <span style="color:var(--text-main); font-weight:600; white-space:nowrap;">开往${esc(dest)}</span>
                    <span style="color:var(--text-light); font-variant-numeric:tabular-nums; white-space:nowrap;">首班 ${timeText(bound.first)}</span>
                    <span style="color:var(--text-light); font-variant-numeric:tabular-nums; white-space:nowrap;">末班 ${timeText(bound.last)}</span>
                </div>
            `).join("");
            return `
                <div style="margin:8px 0; padding:8px 10px; background:var(--card-sub-bg); border-radius:6px; font-size:11px; line-height:1.5;">
                    <div style="font-weight:600; color:var(--text-main); margin-bottom:4px; display:inline-flex; align-items:center; gap:4px;">
                        <cgo-icon name="time" size="13"></cgo-icon><span>首末班车</span>
                    </div>
                    ${rows}
                    <div style="margin-top:5px; color:var(--text-light); font-size:10px;">
                        来源：${esc(entry.source || "厦门地铁 / 厦门公交官方时刻")}，每日执行，次日时刻以「次日」标注。
                    </div>
                </div>
            `;
        }
    });

    console.log("[XiamenTimetable] 首末班车模块加载完成");
})();
