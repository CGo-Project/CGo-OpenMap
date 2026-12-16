/**
 * CGo OpenMap - 兰州车站信息板：方向与下两班车 + 逐班车时刻表
 * (city/lanzhou/modules/lanzhou_full_timetable.js)
 *
 * 仿照 centralgo.site/map 构造：
 * 1. `lanzhou-directions-next-train`（order: 20）：
 *    - 已开通地铁站（在 LANZHOU_FULL_TIMETABLE_DATA 中登记）：按方向展示「开往XX / 下一站XX XXX米」及下方「下两班车」实时倒计时；
 *    - 未开通站 / 市郊铁路 / 其他线路：自动回退为标准「交路 / 上一站 / 下一站」展示并保留点击跳转。
 * 2. `lanzhou-full-timetable`（order: 23）：
 *    - 可折叠「时刻表」模块，右侧附官网时刻表直达按钮；
 *    - 工作日 / 节假日自动判定与手动切换，同步联动「下两班车」；
 *    - 双向沙漏排布（上行分钟倒序底部对齐、中间小时行、下行分钟正序顶部对齐；单向终点站小时行置顶）；
 *    - 小时行背景色自动使用当前线路颜色（而非固定蓝色）；
 *    - 全程末班车橙色圆标与悬浮/点击提示（兰州仅全程车，无小交路）；
 *    - 当前小时列高亮、下一班车分钟框选与自动横向居中滚动；完整适配亮色与暗色主题。
 */
(function () {
    if (!window.StationBoard || typeof window.StationBoard.registerModule !== "function") return;

    const esc = (text) => String(text == null ? "" : text).replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));

    const pad2 = (n) => String(n).padStart(2, "0");

    // ------------------------------------------------------------------
    // 时间与运营日工具（统一按 Asia/Shanghai UTC+8 计算）
    // ------------------------------------------------------------------
    function getLanzhouNow() {
        const now = new Date();
        const utcMs = now.getTime() + now.getTimezoneOffset() * 60000;
        const bj = new Date(utcMs + 8 * 3600000);
        const h = bj.getHours();
        const m = bj.getMinutes();
        const s = bj.getSeconds();
        const opHour = h < 4 ? h + 24 : h;
        const opSec = opHour * 3600 + m * 60 + s;

        // 02:00 之前仍归属前一日运营日（与 centralgo.site/map 一致）
        const opDate = new Date(bj.getTime());
        if (h < 2) {
            opDate.setDate(opDate.getDate() - 1);
        }
        const dayOfWeek = opDate.getDay(); // 0=日, 6=六
        const todayDayType = (dayOfWeek === 0 || dayOfWeek === 6) ? "holiday" : "weekday";

        return {
            year: opDate.getFullYear(),
            month: opDate.getMonth() + 1,
            day: opDate.getDate(),
            hour: h,
            minute: m,
            second: s,
            opHour,
            opSec,
            todayDayType
        };
    }

    // ------------------------------------------------------------------
    // 数据读取与解析
    // ------------------------------------------------------------------
    function getFullEntry(lineId, stationId) {
        const store = window.LANZHOU_FULL_TIMETABLE_DATA;
        if (!store || !lineId || !stationId) return null;
        return (store[lineId] && store[lineId][stationId]) || null;
    }

    function getScheduleUrl(lineId, stationId) {
        if (typeof GLOBAL_SCHEDULE_DATA === "undefined" || !GLOBAL_SCHEDULE_DATA) return null;
        const item = GLOBAL_SCHEDULE_DATA[lineId] && GLOBAL_SCHEDULE_DATA[lineId][stationId];
        if (!item) return null;
        if (typeof item === "string") return item;
        return item.url || null;
    }

    function parseDirectionDepartures(hourMap) {
        const list = [];
        if (!hourMap || typeof hourMap !== "object") return list;
        Object.keys(hourMap).forEach((hourKey) => {
            const h = parseInt(hourKey, 10);
            if (!Number.isFinite(h) || h < 0 || h > 23) return;
            const mins = hourMap[hourKey];
            if (!Array.isArray(mins)) return;
            const opHour = h < 4 ? h + 24 : h;
            mins.forEach((rawMin) => {
                const m = parseInt(rawMin, 10);
                if (!Number.isFinite(m) || m < 0 || m > 59) return;
                list.push({
                    hour: h,
                    opHour,
                    minute: m,
                    opSec: opHour * 3600 + m * 60,
                    key: `${opHour}:${m}`
                });
            });
        });
        list.sort((a, b) => a.opSec - b.opSec);
        return list;
    }

    function hasScheduleData(entry, dayType) {
        if (!entry || !entry[dayType]) return false;
        const dirs = Array.isArray(entry.directions) ? entry.directions : Object.keys(entry[dayType]);
        return dirs.some((dir) => parseDirectionDepartures(entry[dayType][dir]).length > 0);
    }

    // ------------------------------------------------------------------
    // 根据线路数据解析各方向的下一站与站距
    // ------------------------------------------------------------------
    function getGlobalLinesData() {
        if (typeof linesData !== "undefined" && Array.isArray(linesData)) return linesData;
        return Array.isArray(window.linesData) ? window.linesData : [];
    }

    function getGlobalStationsData() {
        if (typeof stationsData !== "undefined" && stationsData) return stationsData;
        return window.stationsData || {};
    }

    function resolveDirectionNextStop(lineId, stationId, destName) {
        const lines = getGlobalLinesData();
        const stations = getGlobalStationsData();
        const line = lines.find((l) => l && l.id === lineId);
        if (!line) return null;

        let ids = [];
        let dists = [];
        if (Array.isArray(line.stationIds) && line.stationIds.length) {
            ids = line.stationIds;
            dists = Array.isArray(line.distances) ? line.distances : [];
        } else {
            // 支线线路（如 M2）取包含当前站的第一条交路
            const wayKey = Object.keys(line).find(
                (k) => /^stationIds-way\d+$/.test(k) && Array.isArray(line[k]) && line[k].includes(stationId)
            );
            if (wayKey) {
                ids = line[wayKey];
                const distKey = wayKey.replace("stationIds-", "distances-");
                dists = Array.isArray(line[distKey]) ? line[distKey] : [];
            }
        }

        const curIdx = ids.indexOf(stationId);
        if (curIdx === -1) return null;

        const destIdx = ids.findIndex((sid) => stations[sid] && stations[sid].cn === destName);
        if (destIdx === -1 || destIdx === curIdx) return null;

        const step = destIdx > curIdx ? 1 : -1;
        const nextIdx = curIdx + step;
        if (nextIdx < 0 || nextIdx >= ids.length) return null;

        const nextSid = ids[nextIdx];
        const nextStation = stations[nextSid];
        if (!nextStation) return null;

        const rawDist = step > 0 ? dists[curIdx] : dists[curIdx - 1];
        let distText = "";
        if (rawDist !== undefined && rawDist !== null) {
            const s = String(rawDist).trim();
            if (s && s !== "0" && s !== "?" && s !== "??") {
                distText = s.endsWith("米") ? s : `${s}米`;
            }
        }

        return {
            sid: nextSid,
            name: nextStation.cn || "",
            distText
        };
    }

    // ------------------------------------------------------------------
    // 下两班车 HTML 构建（与 centralgo.site/map 结构与状态色完全一致）
    // ------------------------------------------------------------------
    function buildNextTrainsHtml(entry, dirName, dayType, nowInfo) {
        const dirMap = entry && entry[dayType] && entry[dayType][dirName];
        const deps = parseDirectionDepartures(dirMap);

        if (!deps.length) {
            const msg = dayType === "holiday" ? "暂无节假日时刻数据" : "暂无时刻数据";
            return `<div class="lz-nt-item lz-nt-gray">${msg}</div>`;
        }

        const lastOpSec = deps[deps.length - 1].opSec;
        const upcoming = deps.filter((d) => (d.opSec - nowInfo.opSec) >= -30);

        if (!upcoming.length) {
            return `<div class="lz-nt-item lz-nt-gray">今日运营已结束</div>`;
        }

        return upcoming.slice(0, 2).map((dep, idx) => {
            const rawDiff = dep.opSec - nowInfo.opSec;
            const sec = Math.max(0, rawDiff);
            const isArriving = sec <= 30;
            const mins = Math.ceil(sec / 60);
            const isLast = dep.opSec === lastOpSec;

            const label = idx === 0 ? "第一班车" : "第二班车";
            const timeText = isArriving ? "列车进站" : `${mins}分钟`;
            const statusClass = isLast ? "lz-nt-gold" : (idx === 0 ? "lz-nt-green-1" : "lz-nt-green-2");
            const rightText = isLast ? "全程末班车" : "全程车";

            return `
                <div class="lz-nt-item ${statusClass}">
                    <div class="lz-nt-left">
                        <span class="lz-nt-label">${label}</span>
                        <span class="lz-nt-time-val${isArriving ? " arriving" : ""}">${timeText}</span>
                    </div>
                    <div class="lz-nt-right">
                        <span>${rightText}</span>
                    </div>
                </div>
            `;
        }).join("");
    }

    // ------------------------------------------------------------------
    // 时刻表网格 HTML 构建（沙漏双向布局 + 线路色小时行 + 全程末班车橙标）
    // ------------------------------------------------------------------
    function buildTimetableGridHtml(entry, dayType, nowInfo) {
        const dirs = Array.isArray(entry.directions) ? entry.directions : [];
        const dayObj = (entry && entry[dayType]) || {};

        const dirDepsMap = {};
        let minOpH = Infinity;
        let maxOpH = -Infinity;

        dirs.forEach((dir) => {
            const deps = parseDirectionDepartures(dayObj[dir]);
            dirDepsMap[dir] = deps;
            deps.forEach((d) => {
                if (d.opHour < minOpH) minOpH = d.opHour;
                if (d.opHour > maxOpH) maxOpH = d.opHour;
            });
        });

        if (!Number.isFinite(minOpH) || !Number.isFinite(maxOpH)) {
            const emptyMsg = dayType === "holiday" ? "暂无节假日时刻表数据" : "暂无时刻表数据";
            return `<div class="lz-tt-empty">${emptyMsg}</div>`;
        }

        const hours = [];
        for (let h = minOpH; h <= maxOpH; h++) {
            hours.push(h);
        }

        const isTodayType = dayType === nowInfo.todayDayType;

        const renderDirectionRow = (dirName, isUpRow) => {
            const deps = dirDepsMap[dirName] || [];
            const lastKey = deps.length ? deps[deps.length - 1].key : null;
            const nextDep = isTodayType ? deps.find((d) => d.opSec >= nowInfo.opSec) : null;
            const nextKey = nextDep ? nextDep.key : null;

            const byOpHour = {};
            deps.forEach((d) => {
                if (!byOpHour[d.opHour]) byOpHour[d.opHour] = [];
                byOpHour[d.opHour].push(d);
            });

            const cellsHtml = hours.map((opH, colIdx) => {
                const list = (byOpHour[opH] || []).slice();
                // 上方行（上行）底部对齐、分钟由下到上递增（数组倒序）；下方行（下行）顶部对齐、由上到下递增
                list.sort((a, b) => (isUpRow ? b.minute - a.minute : a.minute - b.minute));

                const colClasses = ["lz-tt-cell"];
                if (colIdx % 2 === 1) colClasses.push("lz-tt-col-even");
                if (isTodayType && opH === nowInfo.opHour) colClasses.push("lz-tt-col-now");

                if (!list.length) {
                    return `<div class="${colClasses.join(" ")}"><span class="lz-tt-dash">-</span></div>`;
                }

                const minsHtml = list.map((d) => {
                    const cls = ["lz-tt-min"];
                    const isLast = d.key === lastKey;
                    const isNext = d.key === nextKey;
                    if (isLast) cls.push("lz-tt-special", "lz-tt-special-status-3");
                    if (isNext) cls.push("lz-tt-min-now");
                    const extraAttrs = isLast
                        ? ' data-lz-tooltip="全程末班车" tabindex="0" role="button" aria-label="全程末班车"'
                        : "";
                    return `<span class="${cls.join(" ")}"${extraAttrs}>${pad2(d.minute)}</span>`;
                }).join("");

                return `<div class="${colClasses.join(" ")}">${minsHtml}</div>`;
            }).join("");

            return `
                <div class="lz-tt-row ${isUpRow ? "lz-tt-row-up" : "lz-tt-row-down"}">
                    <div class="lz-tt-dir-header">
                        <div class="lz-tt-dir-inner"><span>${esc(dirName)}方向</span></div>
                    </div>
                    ${cellsHtml}
                </div>
            `;
        };

        const hourCellsHtml = hours.map((opH) => {
            const displayH = opH % 24;
            const isNowCol = isTodayType && opH === nowInfo.opHour;
            return `<div class="lz-tt-cell${isNowCol ? " lz-tt-col-now" : ""}">${displayH}</div>`;
        }).join("");

        const hourRowHtml = `
            <div class="lz-tt-row lz-tt-hour-row">
                <div class="lz-tt-dir-header lz-tt-dir-placeholder"></div>
                ${hourCellsHtml}
            </div>
        `;

        let rowsHtml = "";
        if (dirs.length >= 2) {
            rowsHtml = renderDirectionRow(dirs[0], true)
                + hourRowHtml
                + renderDirectionRow(dirs[1], false);
        } else if (dirs.length === 1) {
            rowsHtml = hourRowHtml + renderDirectionRow(dirs[0], false);
        }

        return `
            <div class="lz-timetable-scroll-area" data-panel-swipe-ignore="true">
                <div class="lz-tt-grid" style="--lz-tt-cols:${hours.length};">
                    ${rowsHtml}
                </div>
            </div>
        `;
    }

    // ------------------------------------------------------------------
    // 全局唯一「全程末班车」悬浮提示层
    // ------------------------------------------------------------------
    let tooltipEl = null;
    let tooltipListenersBound = false;

    function getTooltipEl() {
        if (!tooltipEl) {
            tooltipEl = document.getElementById("lz-tt-special-tooltip");
            if (!tooltipEl) {
                tooltipEl = document.createElement("div");
                tooltipEl.id = "lz-tt-special-tooltip";
                tooltipEl.setAttribute("role", "tooltip");
                document.body.appendChild(tooltipEl);
            }
        }
        return tooltipEl;
    }

    function showTooltip(target) {
        const text = target && target.getAttribute("data-lz-tooltip");
        if (!text) return;
        const el = getTooltipEl();
        el.innerText = text;
        el.classList.add("show");

        const rect = target.getBoundingClientRect();
        const tipRect = el.getBoundingClientRect();
        let left = rect.left + rect.width / 2 - tipRect.width / 2;
        let top = rect.top - tipRect.height - 8;

        if (left < 8) left = 8;
        if (left + tipRect.width > window.innerWidth - 8) {
            left = window.innerWidth - tipRect.width - 8;
        }
        if (top < 8) {
            top = rect.bottom + 8;
        }

        el.style.left = `${Math.round(left)}px`;
        el.style.top = `${Math.round(top)}px`;
    }

    function hideTooltip() {
        if (tooltipEl) {
            tooltipEl.classList.remove("show");
        }
    }

    function ensureTooltipGlobalListeners() {
        if (tooltipListenersBound) return;
        tooltipListenersBound = true;

        document.addEventListener("mouseover", (e) => {
            const target = e.target && e.target.closest && e.target.closest(".lz-tt-special[data-lz-tooltip]");
            if (target) showTooltip(target);
        });

        document.addEventListener("mouseout", (e) => {
            const target = e.target && e.target.closest && e.target.closest(".lz-tt-special[data-lz-tooltip]");
            if (target) hideTooltip();
        });

        document.addEventListener("focusin", (e) => {
            const target = e.target && e.target.closest && e.target.closest(".lz-tt-special[data-lz-tooltip]");
            if (target) showTooltip(target);
        });

        document.addEventListener("focusout", (e) => {
            const target = e.target && e.target.closest && e.target.closest(".lz-tt-special[data-lz-tooltip]");
            if (target) hideTooltip();
        });

        document.addEventListener("click", (e) => {
            const target = e.target && e.target.closest && e.target.closest(".lz-tt-special[data-lz-tooltip]");
            if (target) {
                e.stopPropagation();
                showTooltip(target);
            } else {
                hideTooltip();
            }
        });

        window.addEventListener("scroll", hideTooltip, true);
    }

    // ------------------------------------------------------------------
    // 滚动居中当前小时列 + 小时行垂直居中 + 方向竖排标题垂直居中
    // ------------------------------------------------------------------
    function centerCurrentHourColumn(scrollArea) {
        if (!scrollArea) return;
        const nowCell = scrollArea.querySelector(".lz-tt-hour-row .lz-tt-col-now");
        if (nowCell) {
            const dirHeader = scrollArea.querySelector(".lz-tt-dir-header");
            const dirW = dirHeader ? dirHeader.offsetWidth : 32;
            const visibleW = Math.max(0, scrollArea.clientWidth - dirW);
            const targetLeft = nowCell.offsetLeft - dirW - visibleW / 2 + nowCell.offsetWidth / 2;
            const maxLeft = Math.max(0, scrollArea.scrollWidth - scrollArea.clientWidth);
            scrollArea.scrollLeft = Math.max(0, Math.min(maxLeft, targetLeft));
        }

        // 垂直方向：若时刻表总高超过可视区，默认将小时行居中，便于上下拖动查看两侧全部班次
        const maxTop = Math.max(0, scrollArea.scrollHeight - scrollArea.clientHeight);
        if (maxTop > 0) {
            const hourCell = scrollArea.querySelector(".lz-tt-hour-row .lz-tt-cell");
            if (hourCell) {
                const targetTop = hourCell.offsetTop - scrollArea.clientHeight / 2 + hourCell.offsetHeight / 2;
                scrollArea.scrollTop = Math.max(0, Math.min(maxTop, targetTop));
            }
        }
    }

    function bindDirectionLabelCentering(scrollArea) {
        if (!scrollArea) return;
        const sync = () => {
            const areaRect = scrollArea.getBoundingClientRect();
            scrollArea.querySelectorAll(".lz-tt-dir-header:not(.lz-tt-dir-placeholder)").forEach((header) => {
                const inner = header.querySelector(".lz-tt-dir-inner");
                if (!inner) return;
                const hRect = header.getBoundingClientRect();
                const visibleTop = Math.max(hRect.top, areaRect.top);
                const visibleBottom = Math.min(hRect.bottom, areaRect.bottom);
                if (visibleBottom <= visibleTop) return;
                const visibleCenter = (visibleTop + visibleBottom) / 2;
                const headerCenter = hRect.top + hRect.height / 2;
                const maxShift = Math.max(0, (hRect.height - inner.offsetHeight) / 2 - 4);
                const offset = Math.max(-maxShift, Math.min(maxShift, visibleCenter - headerCenter));
                inner.style.transform = `translate3d(0px, ${offset.toFixed(1)}px, 0px)`;
            });
        };
        scrollArea.addEventListener("scroll", sync, { passive: true });
        requestAnimationFrame(sync);
    }

    // 根据外层 .panel-body 可视高度动态约束时刻表滚动区高度，避免底部被外层卡片截断
    function syncTimetableViewport(infoPanel, modEl) {
        if (!infoPanel || !modEl) return;
        const scrollArea = modEl.querySelector(".lz-timetable-scroll-area");
        if (!scrollArea) return;
        const panelBody = infoPanel.querySelector(".panel-body");
        if (!panelBody) return;

        const bodyH = panelBody.clientHeight;
        if (!bodyH || bodyH < 120) return;

        const splitHeader = modEl.querySelector(".lz-tt-header-row-split");
        const dateHeader = modEl.querySelector(".lz-tt-header-row");
        const chromeH = (splitHeader ? splitHeader.offsetHeight : 34)
            + (dateHeader ? dateHeader.offsetHeight : 34)
            + 20;

        const isMobile = window.innerWidth <= 640;
        const winEl = infoPanel.closest && infoPanel.closest(".cgowm-window.openmap-station-window");
        const isSidebar = Boolean(winEl && winEl.getAttribute("data-mode") === "sidebar");

        let maxAllowed = Math.max(160, Math.floor(bodyH - chromeH));
        if (isSidebar && !isMobile) {
            maxAllowed = Math.min(maxAllowed, 280);
        } else if (!isMobile) {
            maxAllowed = Math.min(maxAllowed, Math.floor((window.innerHeight || 800) * 0.62));
        }

        scrollArea.style.maxHeight = `${maxAllowed}px`;
    }

    // 展开时刻表时将模块平滑滚入 .panel-body 可视区域，确保整个滚动盒完整可见
    function scrollTimetableIntoView(infoPanel, modEl) {
        if (!infoPanel || !modEl) return;
        const panelBody = infoPanel.querySelector(".panel-body");
        if (!panelBody) return;

        const align = () => {
            if (!document.contains(modEl)) return;
            syncTimetableViewport(infoPanel, modEl);
            const bodyRect = panelBody.getBoundingClientRect();
            const modRect = modEl.getBoundingClientRect();
            if (modRect.bottom > bodyRect.bottom) {
                const delta = modRect.bottom - bodyRect.bottom + 8;
                const maxTopShift = Math.max(0, modRect.top - bodyRect.top - 6);
                panelBody.scrollTop += Math.min(delta, maxTopShift);
            }
        };

        requestAnimationFrame(align);
        window.setTimeout(align, 250);
    }

    // 按住鼠标左键上下左右拖动时刻表（垂直触顶/触底时无缝联动外层 .panel-body，避免边缘数据被截断）
    function bindDragToScroll(scrollArea, infoPanel) {
        if (!scrollArea || scrollArea.dataset.lzDragBound === "1") return;
        scrollArea.dataset.lzDragBound = "1";

        let suppressNextClick = false;

        scrollArea.addEventListener("mousedown", (e) => {
            if (e.button !== 0) return;
            e.stopPropagation();

            const panelBody = infoPanel ? infoPanel.querySelector(".panel-body") : null;
            const startX = e.clientX;
            const startY = e.clientY;
            let lastX = e.clientX;
            let lastY = e.clientY;
            let moved = false;

            const onMouseMove = (ev) => {
                const totalDx = ev.clientX - startX;
                const totalDy = ev.clientY - startY;
                const stepX = ev.clientX - lastX;
                const stepY = ev.clientY - lastY;
                lastX = ev.clientX;
                lastY = ev.clientY;

                if (!moved && (Math.abs(totalDx) > 2 || Math.abs(totalDy) > 2)) {
                    moved = true;
                    scrollArea.classList.add("is-dragging");
                    hideTooltip();
                }
                if (moved) {
                    scrollArea.scrollLeft -= stepX;

                    const prevTop = scrollArea.scrollTop;
                    scrollArea.scrollTop -= stepY;
                    const actualDy = scrollArea.scrollTop - prevTop;
                    const remY = (-stepY) - actualDy;
                    if (panelBody && Math.abs(remY) > 0.5) {
                        panelBody.scrollTop += remY;
                    }
                    ev.preventDefault();
                }
            };

            const onMouseUp = () => {
                window.removeEventListener("mousemove", onMouseMove);
                window.removeEventListener("mouseup", onMouseUp);
                window.removeEventListener("blur", onMouseUp);
                scrollArea.classList.remove("is-dragging");
                if (moved) {
                    suppressNextClick = true;
                    window.setTimeout(() => { suppressNextClick = false; }, 0);
                }
            };

            window.addEventListener("mousemove", onMouseMove);
            window.addEventListener("mouseup", onMouseUp);
            window.addEventListener("blur", onMouseUp);
        });

        scrollArea.addEventListener("click", (e) => {
            if (suppressNextClick) {
                e.preventDefault();
                e.stopPropagation();
            }
        }, true);
    }

    // 桌面浮窗展开/收起时自动钳制垂直位置，防止底部溢出视口
    function syncFloatWindowBounds(infoPanel) {
        if (!infoPanel || window.innerWidth <= 640) return;
        const winEl = infoPanel.closest && infoPanel.closest('.cgowm-window.openmap-station-window[data-mode="float"]');
        if (!winEl) return;

        const adjust = () => {
            if (!document.contains(winEl)) return;
            const rect = winEl.getBoundingClientRect();
            const vh = window.innerHeight || 800;
            const marginBottom = 16;
            const minTop = 68;
            if (rect.bottom > vh - marginBottom) {
                const nextTop = Math.max(minTop, Math.round(vh - marginBottom - rect.height));
                winEl.style.top = `${nextTop}px`;
            }
        };

        requestAnimationFrame(adjust);
        window.setTimeout(adjust, 240);
    }

    // ------------------------------------------------------------------
    // 点击邻站跳转（与核心 adjacent-stations 体验一致）
    // ------------------------------------------------------------------
    function jumpToStation(targetSid, lineName, infoPanel, context) {
        if (!targetSid) return;
        const selectFn = (context && context.helpers && typeof context.helpers.selectStation === "function")
            ? context.helpers.selectStation
            : window.selectStation;
        if (typeof selectFn !== "function") return;
        selectFn(targetSid);

        if (!lineName) return;
        const panel = document.getElementById("info-panel") || infoPanel;
        if (!panel) return;
        const tabs = Array.prototype.slice.call(panel.querySelectorAll(".tab-item"));
        const targetTab = tabs.find((tab) => (tab.textContent || "").trim() === lineName);
        if (targetTab) targetTab.click();
    }

    function bindDefaultAdjacentJumps(pane, infoPanel, context) {
        const plain = (window.CGoA11y && window.CGoA11y.plainName)
            ? window.CGoA11y.plainName
            : (v) => String(v == null ? "" : v).replace(/<[^>]*>/g, "").trim();

        const lineInfo = context.lineInfo || {};
        const activeSid = context.station && context.station.id;
        const nextLabel = (lineInfo.nextLabel || "下一站").trim();
        const stationTable = getGlobalStationsData();
        const linesList = getGlobalLinesData();

        const extractTargetName = (valueEl) => {
            const textNode = Array.prototype.slice.call(valueEl.childNodes)
                .find((n) => n.nodeType === 3 && n.textContent.trim());
            if (textNode) return plain(textNode.textContent);
            return plain(valueEl.textContent).replace(/\s*\(约?\s*[\d.?]+\s*[米m]?\)\s*$/i, "").trim();
        };

        const resolveAdjacentSid = (name) => {
            if (!name || name === "无") return null;
            const lineObj = lineInfo.id ? linesList.find((l) => l && l.id === lineInfo.id) : null;
            if (lineObj) {
                const lineIds = [];
                if (Array.isArray(lineObj.stationIds)) lineIds.push(...lineObj.stationIds);
                Object.keys(lineObj).forEach((k) => {
                    if (/^stationIds-way\d+$/.test(k) && Array.isArray(lineObj[k])) {
                        lineIds.push(...lineObj[k]);
                    }
                });
                const uniqueLineMatches = new Set();
                lineIds.forEach((sid) => {
                    if (!sid || sid === activeSid) return;
                    const st = stationTable[sid];
                    if (st && plain(st.cn) === name) uniqueLineMatches.add(sid);
                });
                if (uniqueLineMatches.size === 1) return Array.from(uniqueLineMatches)[0];
            }
            const matches = [];
            Object.keys(stationTable).forEach((sid) => {
                if (sid === activeSid) return;
                const st = stationTable[sid];
                if (st && plain(st.cn) === name) matches.push(sid);
            });
            return matches.length === 1 ? matches[0] : null;
        };

        pane.querySelectorAll(".info-row:not(.lz-dir-header-row)").forEach((row) => {
            const labelEl = row.querySelector(".info-label");
            const valueEl = row.querySelector(".info-value");
            if (!labelEl || !valueEl) return;
            const labelText = (labelEl.textContent || "").trim();
            if (labelText !== "上一站" && labelText !== "下一站" && labelText !== nextLabel) return;
            if (valueEl.dataset.cgoJumpBound === "1") return;

            const targetSid = resolveAdjacentSid(extractTargetName(valueEl));
            if (!targetSid) return;

            valueEl.dataset.cgoJumpBound = "1";
            valueEl.classList.add("cgo-adjacent-jump");
            valueEl.setAttribute("role", "button");
            valueEl.setAttribute("tabindex", "0");
            valueEl.setAttribute("title", "点击跳转到该站");
            valueEl.addEventListener("click", (e) => {
                e.stopPropagation();
                jumpToStation(targetSid, (lineInfo.name || "").trim(), infoPanel, context);
            });
            valueEl.addEventListener("keydown", (e) => {
                if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    e.stopPropagation();
                    jumpToStation(targetSid, (lineInfo.name || "").trim(), infoPanel, context);
                }
            });
        });
    }

    // ------------------------------------------------------------------
    // 模块 1：方向 + 下两班车（接管已开通地铁站的邻站展示，未开通站回退默认）
    // ------------------------------------------------------------------
    window.StationBoard.registerModule({
        id: "lanzhou-directions-next-train",
        name: "方向与下两班车",
        targetTab: "line-tab",
        order: 20,

        render(context) {
            const lineInfo = context.lineInfo || {};
            const station = context.station || {};
            const entry = getFullEntry(lineInfo.id, station.id);

            // 未开通站 / 市郊铁路 / 规划线路：沿用核心默认「交路 / 上一站 / 下一站」展示
            if (!entry) {
                const isMergeStation = context.isMergeStation;
                const isSuburbanStation = context.isSuburbanStation;
                const shouldHideNone = isMergeStation || lineInfo.isRwy;
                const createRow = (label, value) => {
                    if (isMergeStation && value === "无") return "";
                    return `<div class="info-row"><span class="info-label">${label}</span><span class="info-value" style="line-height:1.4;">${value}</span></div>`;
                };

                let stopsHtml = "";
                const ways = Array.isArray(lineInfo.ways) ? lineInfo.ways : [];
                if (ways.length > 0) {
                    stopsHtml += createRow(`<cgo-icon name="route" size="14"></cgo-icon> 交路`, ways.join(" / "));
                }
                if (lineInfo.prev && !(shouldHideNone && lineInfo.prev === "无")) {
                    stopsHtml += createRow("上一站", lineInfo.prev);
                }
                if (lineInfo.next && !(shouldHideNone && lineInfo.next === "无")) {
                    stopsHtml += createRow(lineInfo.nextLabel || "下一站", lineInfo.next);
                }
                if (isSuburbanStation) {
                    stopsHtml += `<div style="font-size:10px; color:var(--text-light); margin-bottom:10px; font-weight:bold;">乘坐市郊铁路请参考线路的列车时刻表出行</div>`;
                }
                return stopsHtml;
            }

            const nowInfo = getLanzhouNow();
            const dayType = nowInfo.todayDayType;
            const dirs = Array.isArray(entry.directions) ? entry.directions : [];

            const blocksHtml = dirs.map((dest) => {
                const nextStop = resolveDirectionNextStop(lineInfo.id, station.id, dest);
                const nextHtml = nextStop
                    ? `<span class="info-value lz-dir-next cgo-adjacent-jump" data-lz-jump-sid="${esc(nextStop.sid)}" role="button" tabindex="0" title="点击跳转到${esc(nextStop.name)}">下一站${esc(nextStop.name)}${nextStop.distText ? `<span class="lz-dir-dist-badge">${esc(nextStop.distText)}</span>` : ""}</span>`
                    : `<span class="info-value lz-dir-next">终点站</span>`;

                return `
                    <div class="lz-dir-block" data-lz-dir="${esc(dest)}">
                        <div class="info-row lz-dir-header-row">
                            <span class="info-label lz-dir-dest">开往${esc(dest)}</span>
                            ${nextHtml}
                        </div>
                        <div class="lz-nt-wrapper" data-lz-nt-dir="${esc(dest)}">
                            ${buildNextTrainsHtml(entry, dest, dayType, nowInfo)}
                        </div>
                    </div>
                `;
            }).join("");

            return `
                <div class="lz-directions-container" data-lz-line="${esc(lineInfo.id)}" data-lz-station="${esc(station.id)}" data-lz-day-type="${dayType}">
                    ${blocksHtml}
                </div>
            `;
        },

        onMounted(infoPanel, context) {
            if (!infoPanel || !context) return;
            const pane = (context.tabIndex !== undefined && context.tabIndex !== null)
                ? infoPanel.querySelector(`.tab-pane[data-tab-index="${context.tabIndex}"]`)
                : infoPanel;
            if (!pane) return;

            const container = pane.querySelector(".lz-directions-container");
            if (!container) {
                bindDefaultAdjacentJumps(pane, infoPanel, context);
                return;
            }

            const lineInfo = context.lineInfo || {};
            const lineName = (lineInfo.name || "").trim();

            container.querySelectorAll(".lz-dir-next[data-lz-jump-sid]").forEach((el) => {
                const sid = el.getAttribute("data-lz-jump-sid");
                el.addEventListener("click", (e) => {
                    e.stopPropagation();
                    jumpToStation(sid, lineName, infoPanel, context);
                });
                el.addEventListener("keydown", (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        e.stopPropagation();
                        jumpToStation(sid, lineName, infoPanel, context);
                    }
                });
            });
        }
    });

    // ------------------------------------------------------------------
    // 模块 2：可折叠逐班车时刻表（含日期/工作日节假日切换、线路色小时行、全程末班车标注）
    // ------------------------------------------------------------------
    window.StationBoard.registerModule({
        id: "lanzhou-full-timetable",
        name: "时刻表",
        targetTab: "line-tab",
        order: 23,

        shouldRender(context) {
            return Boolean(getFullEntry(context.lineInfo?.id, context.station?.id));
        },

        render(context) {
            const lineInfo = context.lineInfo || {};
            const station = context.station || {};
            const entry = getFullEntry(lineInfo.id, station.id);
            if (!entry) return "";

            const nowInfo = getLanzhouNow();
            const dayType = nowInfo.todayDayType;
            // 默认收起时刻表：卡片默认高度可完整展示收起状态下的全部信息，展开后卡片高度随之增长
            const isOpenByDefault = false;

            const lineColor = lineInfo.lineColor || lineInfo.svgclr || "var(--primary-color)";
            const lineText = lineInfo.svgtext || "#ffffff";
            const extUrl = getScheduleUrl(lineInfo.id, station.id);

            const extBtnHtml = extUrl
                ? `<a href="${esc(extUrl)}" target="_blank" rel="noopener noreferrer" class="lz-tt-ext-btn" title="官网时刻表" aria-label="官网时刻表"><cgo-icon name="train" size="15"></cgo-icon></a>`
                : "";

            const dateStr = `${nowInfo.year}年${nowInfo.month}月${nowInfo.day}日`;
            const dayLabel = dayType === "holiday" ? "节假日" : "工作日";

            return `
                <div class="lz-timetable-module${isOpenByDefault ? " active" : ""}"
                     data-lz-line="${esc(lineInfo.id)}"
                     data-lz-station="${esc(station.id)}"
                     data-lz-day-type="${dayType}"
                     style="--lz-tt-line-color:${esc(lineColor)}; --lz-tt-line-text:${esc(lineText)};">
                    <div class="lz-tt-header-row-split">
                        <button type="button" class="lz-tt-split-toggle" aria-expanded="${isOpenByDefault ? "true" : "false"}">
                            <span class="lz-tt-split-toggle-text">时刻表</span>
                            <span class="lz-tt-split-arrow"><cgo-icon name="chevron-right" size="13"></cgo-icon></span>
                        </button>
                        ${extBtnHtml}
                    </div>
                    <div class="lz-tt-module-body">
                        <div class="lz-tt-module-body-inner">
                            <div class="lz-tt-header-row">
                                <span class="lz-tt-current-date">${dateStr} ${dayLabel}</span>
                                <select class="lz-tt-day-type-select" aria-label="选择工作日或节假日">
                                    <option value="weekday"${dayType === "weekday" ? " selected" : ""}>工作日</option>
                                    <option value="holiday"${dayType === "holiday" ? " selected" : ""}>节假日</option>
                                </select>
                            </div>
                            <div class="lz-tt-grid-host">
                                ${buildTimetableGridHtml(entry, dayType, nowInfo)}
                            </div>
                        </div>
                    </div>
                </div>
            `;
        },

        onMounted(infoPanel, context) {
            if (!infoPanel || !context) return;
            ensureTooltipGlobalListeners();

            const pane = (context.tabIndex !== undefined && context.tabIndex !== null)
                ? infoPanel.querySelector(`.tab-pane[data-tab-index="${context.tabIndex}"]`)
                : infoPanel;
            if (!pane) return;

            const modEl = pane.querySelector(".lz-timetable-module");
            if (!modEl) return;

            const lineId = modEl.getAttribute("data-lz-line");
            const stationId = modEl.getAttribute("data-lz-station");
            const entry = getFullEntry(lineId, stationId);
            if (!entry) return;

            const toggleBtn = modEl.querySelector(".lz-tt-split-toggle");
            const dateEl = modEl.querySelector(".lz-tt-current-date");
            const selectEl = modEl.querySelector(".lz-tt-day-type-select");
            const gridHost = modEl.querySelector(".lz-tt-grid-host");
            const dirContainer = pane.querySelector(".lz-directions-container");

            let currentDayType = modEl.getAttribute("data-lz-day-type") || getLanzhouNow().todayDayType;
            let lastMinuteStamp = "";

            const refreshNextTrains = (nowInfo) => {
                if (!dirContainer) return;
                dirContainer.setAttribute("data-lz-day-type", currentDayType);
                dirContainer.querySelectorAll(".lz-nt-wrapper[data-lz-nt-dir]").forEach((wrapper) => {
                    const dir = wrapper.getAttribute("data-lz-nt-dir");
                    wrapper.innerHTML = buildNextTrainsHtml(entry, dir, currentDayType, nowInfo);
                });
            };

            const refreshGrid = (nowInfo, shouldAutoScroll) => {
                if (dateEl) {
                    const dayLabel = currentDayType === "holiday" ? "节假日" : "工作日";
                    dateEl.textContent = `${nowInfo.year}年${nowInfo.month}月${nowInfo.day}日 ${dayLabel}`;
                }
                if (gridHost) {
                    gridHost.innerHTML = buildTimetableGridHtml(entry, currentDayType, nowInfo);
                    const scrollArea = gridHost.querySelector(".lz-timetable-scroll-area");
                    if (scrollArea) {
                        syncTimetableViewport(infoPanel, modEl);
                        bindDirectionLabelCentering(scrollArea);
                        bindDragToScroll(scrollArea, infoPanel);
                        if (shouldAutoScroll) {
                            requestAnimationFrame(() => centerCurrentHourColumn(scrollArea));
                        }
                    }
                }
            };

            // 折叠 / 展开（展开时卡片高度自动增长，同步滚动区最大高度并滚入可视区）
            if (toggleBtn) {
                toggleBtn.addEventListener("click", () => {
                    const isOpen = modEl.classList.toggle("active");
                    toggleBtn.setAttribute("aria-expanded", isOpen ? "true" : "false");
                    hideTooltip();
                    syncFloatWindowBounds(infoPanel);
                    if (isOpen) {
                        const scrollArea = modEl.querySelector(".lz-timetable-scroll-area");
                        syncTimetableViewport(infoPanel, modEl);
                        scrollTimetableIntoView(infoPanel, modEl);
                        requestAnimationFrame(() => {
                            bindDirectionLabelCentering(scrollArea);
                            bindDragToScroll(scrollArea, infoPanel);
                            centerCurrentHourColumn(scrollArea);
                        });
                        window.setTimeout(() => {
                            syncTimetableViewport(infoPanel, modEl);
                            centerCurrentHourColumn(scrollArea);
                        }, 250);
                    }
                });
            }

            // 工作日 / 节假日切换（同时联动上方「下两班车」）
            if (selectEl) {
                selectEl.addEventListener("change", () => {
                    currentDayType = selectEl.value === "holiday" ? "holiday" : "weekday";
                    modEl.setAttribute("data-lz-day-type", currentDayType);
                    hideTooltip();
                    const nowInfo = getLanzhouNow();
                    refreshGrid(nowInfo, true);
                    refreshNextTrains(nowInfo);
                    syncFloatWindowBounds(infoPanel);
                    scrollTimetableIntoView(infoPanel, modEl);
                });
            }

            // 首次挂载：绑定拖动平移、滚动居中与视口高度自适应
            const initScrollArea = modEl.querySelector(".lz-timetable-scroll-area");
            if (initScrollArea) {
                syncTimetableViewport(infoPanel, modEl);
                bindDirectionLabelCentering(initScrollArea);
                bindDragToScroll(initScrollArea, infoPanel);
                if (modEl.classList.contains("active")) {
                    requestAnimationFrame(() => centerCurrentHourColumn(initScrollArea));
                }
            }
            syncFloatWindowBounds(infoPanel);

            // 监听 .panel-body 尺寸变化（桌面缩放/侧栏切换/手机端半屏与全屏抽屉拖拽），动态刷新时刻表可视高度
            const panelBody = infoPanel.querySelector(".panel-body");
            let resizeObserver = null;
            if (panelBody && typeof ResizeObserver === "function") {
                resizeObserver = new ResizeObserver(() => {
                    if (!document.contains(modEl)) {
                        resizeObserver.disconnect();
                        return;
                    }
                    syncTimetableViewport(infoPanel, modEl);
                });
                resizeObserver.observe(panelBody);
            }

            const onWindowResize = () => {
                if (!document.contains(modEl)) {
                    window.removeEventListener("resize", onWindowResize);
                    return;
                }
                syncTimetableViewport(infoPanel, modEl);
                syncFloatWindowBounds(infoPanel);
            };
            window.addEventListener("resize", onWindowResize, { passive: true });

            // 1 秒定时器：实时刷新下两班车倒计时；跨分钟时同步刷新时刻表当前高亮
            const initNow = getLanzhouNow();
            lastMinuteStamp = `${initNow.year}-${initNow.month}-${initNow.day}-${initNow.hour}:${initNow.minute}`;

            const timerId = window.setInterval(() => {
                if (!document.contains(modEl)) {
                    window.clearInterval(timerId);
                    if (resizeObserver) resizeObserver.disconnect();
                    window.removeEventListener("resize", onWindowResize);
                    return;
                }
                const nowInfo = getLanzhouNow();
                refreshNextTrains(nowInfo);

                const curStamp = `${nowInfo.year}-${nowInfo.month}-${nowInfo.day}-${nowInfo.hour}:${nowInfo.minute}`;
                if (curStamp !== lastMinuteStamp) {
                    lastMinuteStamp = curStamp;
                    refreshGrid(nowInfo, false);
                }
            }, 1000);
        }
    });

    console.log("[LanzhouFullTimetable] loaded");
})();
