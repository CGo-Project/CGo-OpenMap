/**
 * CGo OpenMap - 福州城市数据与行程规划配置自检 (city/fuzhou/tools/fuzhou_check.js)
 *
 * 用法：node city/fuzhou/tools/fuzhou_check.js
 *
 * 断言「城市侧薄配置 ↔ 城市数据」的契约：车站引用与孤立站、站距长度、终点站解析、
 * 时刻链差值、官方票价表完整性与命中顺序、调色与徽标模板。几何走向不在本文件范围
 * （那是编辑器 DataSanitizer 的职责）；Node 端脚本，不需登记进 sw.js。
 *
 * 官方票价表重新抓取：GET https://www.fzmtr.com/api/system/way/list
 *   ?pageNum=1&pageSize=10&startStation={站名}&endStation={站名}
 *   站点清单取自 /services/routeQuery 的 Astro props，逐对枚举后写成 "起点ID|终点ID": 票价。
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

/** 本文件位于 city/fuzhou/tools/，故仓库根目录要向上三级 */
const CITY_DIR = path.resolve(__dirname, "..");
const ROOT = path.resolve(CITY_DIR, "..", "..");

/** 交路（way）模型：站序枚举与走向归属的唯一真源（与浏览器里 window.CGoLineRouting 同一份） */
const Routing = require(path.join(ROOT, "core", "line-routing.js"));

/** 共享层 route-data.js 的区间用时物理上限（分钟），链判定同口径 */
const HOP_MAX = 8;

let passed = 0;
const failures = [];

function check(label, condition, detail) {
    if (condition) {
        passed += 1;
        return;
    }
    failures.push(detail ? `${label} —— ${detail}` : label);
}

function section(title) {
    process.stdout.write(`\n${title}\n`);
}

/**
 * 按浏览器的经典脚本语义加载一个数据文件：顶层 const 落进全局词法环境，
 * 后续脚本可按裸标识符读取（Node 的 vm 上下文与浏览器同构）。
 */
function loadCity(sandbox) {
    const read = (name) => fs.readFileSync(path.join(CITY_DIR, name), "utf8");
    const run = (name) => vm.runInContext(read(name), sandbox, { filename: name });
    const expose = (expr) => vm.runInContext(`globalThis.${expr} = ${expr}`, sandbox);

    run("data_stations.js");
    expose("stationsData");
    run("data_lines.js");
    expose("linesData");
    run("data_timetable.js");
    expose("GLOBAL_SCHEDULE_DATA");
    expose("FUZHOU_LINE_INTERVALS");
    run("data_official_fare.js");            // 官方站间票价表（须早于 fuzhou.js，票价规则要查它）
    expose("FUZHOU_OFFICIAL_FARE");
    expose("FUZHOU_OFFICIAL_SEGMENT_FARE");
    expose("FUZHOU_OFFICIAL_STATION_IDS");
    run("data_express.js");                  // 大站快车 / 直达快车时刻（第 ②-3 节核对其推演）
    expose("FUZHOU_EXPRESS_SERVICE");
    expose("fuzhouExpressToMinutes");
    expose("fuzhouExpressMinuteOfHour");
    expose("fuzhouExpressNextDeparture");
    run("data_virtual_transfers.js");
    expose("VIRTUAL_TRANSFER_MAP");
    expose("VIRTUAL_FREE_TRANSFER_MAP");
    run("data_attractions.js");              // 文旅景点名录（第 ⑧ 节校验其自洽性）
    expose("FUZHOU_ATTRACTIONS");
    expose("FUZHOU_STATION_BINDINGS");
    run("data_opening_history.js");          // 沿革时间线与演示专用幽灵站台点
    expose("CGO_OFFSTATION_PLATFORMS");
    run("data_scattered.js");                // 水域层与枢纽徽标（第 ⑧ 节）
    expose("SCATTERED_DATA");
    run("fuzhou.js");

    return {
        stationsData: sandbox.stationsData,
        linesData: sandbox.linesData,
        schedule: sandbox.GLOBAL_SCHEDULE_DATA,
        officialFare: sandbox.FUZHOU_OFFICIAL_FARE,
        officialSegments: sandbox.FUZHOU_OFFICIAL_SEGMENT_FARE,
        officialStationIds: sandbox.FUZHOU_OFFICIAL_STATION_IDS,
        offStationPlatforms: sandbox.CGO_OFFSTATION_PLATFORMS,
        config: sandbox.window.CGO_ROUTE_CONFIG
    };
}

const sandbox = { console };
sandbox.window = sandbox;
sandbox.document = { write() { } };
sandbox.CityDataManager = { registerCity() { } };
sandbox.globalThis = sandbox;
// 城市脚本里的交路访问器要走同一份实现（浏览器里由 main.html 提前加载）
sandbox.CGoLineRouting = Routing;
vm.createContext(sandbox);
// reader() 运行时才取 hourSlots，这里给一份与共享层同形的实现
sandbox.CGoRouteData = {
    hourSlots: (dest, entries) => (entries || [])
        .filter((entry) => entry[2])
        .map(([period, label, time]) => ({ dest, period, label, time }))
};

const city = loadCity(sandbox);
const { stationsData, linesData, schedule, config, officialFare, officialSegments, officialStationIds, offStationPlatforms } = city;

/* ── 1. 车站引用完整性 ─────────────────────────────────────────────── */
section("① 车站引用完整性");
const stationIds = Object.keys(stationsData);
/**
 * 发展史的「站台级幽灵点」（CGO_OFFSTATION_PLATFORMS）：
 * 仅供线网发展史演示使用，不参与线网、票表与站名映射，故不计入孤立车站 / 站名覆盖。
 */
const phantomStationIds = new Set((offStationPlatforms || []).map((pf) => pf && pf.id).filter(Boolean));
/** 跨交路去重后的车站 ID（支持 way1…way99，不再假定只有两条交路） */
const groupIds = (line) => Routing.allStationIds(line);
const referenced = new Set();
linesData.forEach((line) => groupIds(line).forEach((sid) => referenced.add(sid)));

const missing = [...referenced].filter((sid) => !stationsData[sid]);
check("线路引用的车站均已定义", missing.length === 0, `未定义：${missing.join(", ")}`);
const orphans = stationIds.filter((sid) => !referenced.has(sid) && !phantomStationIds.has(sid));
check("无孤立车站", orphans.length === 0, `孤立：${orphans.join(", ")}`);
process.stdout.write(`  车站 ${stationIds.length} 座，线路 ${linesData.length} 条，引用 ${referenced.size} 座\n`);

/* ── 2. 站距长度 ───────────────────────────────────────────────────── */
section("② 站距长度");
linesData.forEach((line) => {
    if (line.isPointOnly) return;
    // 一条交路一组站序：站距长度逐条交路校验（way1…wayN 均适用）
    Routing.stationGroups(line).forEach((group) => {
        const ids = group.ids;
        if (!Array.isArray(ids) || !ids.length) return;
        const tag = group.idsKey === "stationIds" ? "" : "/" + group.wayKey;
        const want = line.isLoop ? ids.length : ids.length - 1;
        const got = Array.isArray(group.distances) ? group.distances.length : 0;
        check(`${line.id}${tag} 站距长度`,
            got === want, `期望 ${want}，实为 ${got}`);
    });
});

/* ── 2.5 同线快慢车（滨海快线的三条交路）────────────────────────────── */
section("②-2 同线快慢车（滨海快线 · 交路模型）");
{
    /**
     * 滨海快线用**交路模型**表达同线快慢车：一条线、三条交路。
     *
     *   way1 普通车（站站停，13 站）
     *   way2 大站快车（7 站）：两端终点 + 官网原文「中间仅停靠 东门 / 三叉街(滨海快线)/
     *        帝封江 / 大数据 / 机场 共 5 个站」
     *   way3 直达快车（5 站）：福州火车站 / 闽都 / 三叉街(滨海快线)/ 机场 / 文岭
     *
     * 下面按「交路清单」逐条钉住，任一被改动都会让快慢车这一层静默失效：
     *   ① 交路数与交路名（wayNames 决定面板上显示「普通车 / 大站快车 / 直达快车」）；
     *   ② 每条交路的停靠站清单与顺序（写错就会把慢车站说成快车站）；
     *   ③ 每条交路的逐跳站距 = 同一轨道上官方区间里程之和；三条端到端合计必须相等
     *      （跳停车不改变轨道里程；若不等，说明站距被按坐标估算过）；
     *   ④ 三条交路共用 pathPoints（不写 pathPoints-branchN，否则同一条轨道会被画两遍）。
     */
    const PATTERNS = [
        {
            key: "way1", name: "普通车",
            stops: ["M104", "M410", "BE11", "BE10", "BE09", "M423", "BE07", "BE06", "BE05", "BE04", "BE03", "BE02", "BE01"],
            dists: [2530, 1330, 1260, 3180, 5570, 9470, 9970, 8810, 3420, 1500, 9170, 5560]
        },
        {
            key: "way2", name: "大站快车", mid: true,
            stops: ["M104", "M410", "BE09", "M423", "BE04", "BE02", "BE01"],
            dists: [2530, 5770, 5570, 31670, 10670, 5560]
        },
        {
            key: "way3", name: "直达快车", mid: true, oneWay: true,
            // 单向：每日仅 05:55 自福州火车站发往文岭。该方向与全线参考方向一致，
            // 故站序与 way1 / way2 同向（2026-11 已把全线站序倒成 福州火车站 → 文岭）。
            stops: ["M104", "BE11", "BE09", "BE02", "BE01"],
            dists: [3860, 4440, 47910, 5560]
        }
    ];

    const be = linesData.find((line) => line.id === "BE");
    check("滨海快线存在", Boolean(be), "未找到 BE");
    if (be) {
        const sum = (arr) => (arr || []).reduce((a, b) => a + b, 0);
        const beWays = Routing.ways(be);

        check("滨海快线为多交路（同线快慢车）", beWays.length === PATTERNS.length,
            `实际 ${beWays.length} 条：${beWays.map((w) => w.key).join(", ")}`);

        PATTERNS.forEach((p) => {
            const way = beWays.find((w) => w.key === p.key);
            check(`${p.key}（${p.name}）存在`, Boolean(way), "缺该交路");
            if (!way) return;

            check(`${p.name} 交路名正确`, be.wayNames?.[p.key] === p.name,
                `实际 ${JSON.stringify(be.wayNames?.[p.key])}`);
            check(`${p.name} 站序与既定清单一致`,
                JSON.stringify(way.ids) === JSON.stringify(p.stops), way.ids.join(","));
            check(`${p.name} 站名与既定清单一致`,
                way.ids.map((id) => stationsData[id]?.cn).join("/")
                === p.stops.map((id) => stationsData[id]?.cn).join("/"),
                way.ids.map((id) => stationsData[id]?.cn).join("/"));
            check(`${p.name} 逐跳站距 = 官方区间里程之和`,
                JSON.stringify(way.distances) === JSON.stringify(p.dists), way.distances.join(","));
            check(`${p.name} 站距合计与普通车一致（同一轨道端到端等长）`,
                sum(way.distances) === sum(PATTERNS[0].dists),
                `${sum(way.distances)} vs ${sum(PATTERNS[0].dists)}`);

            if (p.key !== "way1") {
                const slowSet = new Set(PATTERNS[0].stops);
                check(`${p.name} 车站都包含在普通车站序内`,
                    p.stops.every((id) => slowSet.has(id)),
                    p.stops.filter((id) => !slowSet.has(id)).join(","));

                // 交路模型的上下站：中间站应能查到本交路的候选
                const midStops = p.stops.slice(1, -1);
                const bad = midStops.filter((id) => {
                    const nb = Routing.neighbors(be, id);
                    return ![...nb.prev, ...nb.next].some((x) => x.wayKeys.includes(p.key));
                });
                check(`${p.name} 中间站能查到本交路上下站`, bad.length === 0,
                    bad.map((id) => stationsData[id]?.cn).join(","));
            }
        });

        // 全线参考方向：福州火车站 → 文岭（2026-11 已按要求把站序倒过来）。
        // 交路模型里 way1 的首末站决定 line-first / line-last，也决定车站面板
        // 「上一站 / 下一站」的朝向，故这里钉住它，免得又被改回「文岭在前」。
        const slowWay = beWays.find((w) => w.key === "way1");
        check("滨海快线站序自福州火车站起", Boolean(slowWay) && slowWay.ids[0] === "M104",
            slowWay ? slowWay.ids[0] : "缺 way1");
        check("滨海快线站序至文岭止",
            Boolean(slowWay) && slowWay.ids[slowWay.ids.length - 1] === "BE01",
            slowWay ? slowWay.ids[slowWay.ids.length - 1] : "缺 way1");

        // 直达快车是单向交路（每日 05:55 福州火车站 → 文岭），方向与全线一致
        const direct = beWays.find((w) => w.key === "way3");
        check("直达快车与全线同向（福州火车站 → 文岭）",
            Boolean(direct) && direct.ids[0] === "M104"
            && direct.ids[direct.ids.length - 1] === "BE01",
            direct ? `${direct.ids[0]} → ${direct.ids[direct.ids.length - 1]}` : "缺 way3");

        // 慢车独有站（只停普通车的车站）的候选里不该出现任何快车交路
        const fastStops = new Set([...PATTERNS[1].stops, ...PATTERNS[2].stops]);
        const slowOnly = PATTERNS[0].stops.filter((id) => !fastStops.has(id));
        const badSlow = slowOnly.filter((id) => {
            const nb = Routing.neighbors(be, id);
            return [...nb.prev, ...nb.next].some((x) =>
                x.wayKeys.some((k) => k !== "way1"));
        });
        check("慢车独有站不显示快车候选", badSlow.length === 0,
            badSlow.map((id) => stationsData[id]?.cn).join(","));

        // 共用走向：只允许写 pathPoints，不应出现 pathPoints-branchN / pathPoints-wayN
        const ownPathKeys = Object.keys(be).filter((k) => /^pathPoints-/.test(k));
        check("快慢车共用同一条走向（不写分支点阵）", ownPathKeys.length === 0,
            ownPathKeys.join(","));
        check("滨海快线保留共用 pathPoints", Array.isArray(be.pathPoints) && be.pathPoints.length > 0,
            String((be.pathPoints || []).length));

        PATTERNS.forEach((p) => {
            process.stdout.write(`  ${p.name} ${p.stops.length} 站，端到端 ${sum(p.dists)} m：`
                + `${p.stops.map((id) => stationsData[id]?.cn).join(" → ")}\n`);
        });
    }
}

/* ── 2.75 大站快车时刻表（data_express.js）──────────────────────────── */
section("②-3 大站快车时刻表（data_express.js · 从 fast 字段推演）");
{
    /**
     * 官网「站点查询」每站有两组时刻：`directions[方向]` 是**普通车**，
     * `fast[方向]` 才是**快车**（大站 / 直达）。
     *
     * 这一节存在的首要目的就是防「取错列」：规划用的快车时刻必须从 `fast` 解析，
     * 一旦有人（或 AI）拿 `directions` 去推，端到端会从 41/42 分变成 48 分，
     * 而 48 分正是「误用普通车第三列」的产物。故这里**重新从 `fast` 解析一遍**再比对固化值。
     */
    const svc = sandbox.FUZHOU_EXPRESS_SERVICE;
    check("大站快车时刻表存在", Boolean(svc), "未取到 FUZHOU_EXPRESS_SERVICE");

    if (svc) {
        check("班距为 60 分钟", svc.headwayMinutes === 60, String(svc.headwayMinutes));
        check("服务时段为 7:00–22:00",
            svc.window?.startHour === 7 && svc.window?.endHour === 22,
            JSON.stringify(svc.window));

        /** 从该站 `fast[方向]` 原文里取「大站」那一项的 HH:MM（直达不算大站） */
        /** 该站某方向「大站快车」的首班时刻（兼容 fast 旧结构 / directions.lines 新结构） */
        const bigStopClockOf = (sid, destName) => {
            const entry = schedule?.BE?.[sid];
            if (!entry) return null;
            // 新结构：directions 的键是「方向 · 车种」（如「文岭 · 大站」）
            const key = Object.keys(entry.directions || {})
                .find((k) => k.startsWith(destName) && k.includes("大站"));
            if (key) return entry.directions[key].first || null;
            // 旧结构兜底
            const legacy = entry.fast?.[destName]?.text;
            const m = legacy && /\(大站\)\s*(\d{1,2}:\d{2})/.exec(String(legacy));
            return m ? m[1] : null;
        };

        // 每个方向都逐站核对：固化的 firstExpress 必须等于 fast 字段里的「大站」时刻
        Object.entries(svc.directions).forEach(([key, dir]) => {
            const destName = key === "wenling" ? "文岭" : "福州火车站";
            const mismatched = [];
            dir.stops.forEach((stop) => {
                const clock = bigStopClockOf(stop.id, destName);
                if (clock !== stop.firstExpress) {
                    mismatched.push(`${stationsData[stop.id]?.cn || stop.id}: 固化 ${stop.firstExpress} ≠ fast ${clock}`);
                }
            });
            check(`${dir.name} 各站首班大站时刻与 fast 字段一致`, mismatched.length === 0,
                mismatched.join("；"));

            // offset 必须自 0 起逐站递增，且末站等于 totalMinutes
            const offsets = dir.stops.map((s) => s.offset);
            const monotonic = offsets.every((v, i) => i === 0 ? v === 0 : v > offsets[i - 1]);
            check(`${dir.name} 累计用时自 0 递增`, monotonic, offsets.join(","));
            check(`${dir.name} 端到端用时与末站累计一致`,
                offsets[offsets.length - 1] === dir.totalMinutes,
                `${offsets[offsets.length - 1]} vs ${dir.totalMinutes}`);

            // offset 也必须等于「首班大站时刻之差」，两道口径互证
            const base = sandbox.fuzhouExpressToMinutes(dir.stops[0].firstExpress);
            const clockDrift = dir.stops.filter((s) => {
                const t = sandbox.fuzhouExpressToMinutes(s.firstExpress);
                return t === null || t - base !== s.offset;
            });
            check(`${dir.name} 累计用时 = 首班时刻之差`, clockDrift.length === 0,
                clockDrift.map((s) => `${stationsData[s.id]?.cn}: ${s.firstExpress}`).join("；"));
        });

        check("去程端到端 41 分", svc.directions.wenling?.totalMinutes === 41,
            String(svc.directions.wenling?.totalMinutes));
        check("回程端到端 42 分", svc.directions.fuzhou?.totalMinutes === 42,
            String(svc.directions.fuzhou?.totalMinutes));

        // 快车站必须与交路 way2（大站快车）的停靠站一致
        const fastWay = Routing.ways(linesData.find((l) => l.id === "BE"))
            .find((w) => w.key === "way2");
        const wayStops = fastWay ? fastWay.ids : [];
        const dirStops = (svc.directions.wenling?.stops || []).map((s) => s.id);
        check("时刻表停靠站 = 大站快车交路站序（去程）",
            JSON.stringify(dirStops) === JSON.stringify(wayStops),
            `时刻表 ${dirStops.join(",")} ／ 交路 ${wayStops.join(",")}`);
        check("回程停靠站为去程的逆序",
            JSON.stringify((svc.directions.fuzhou?.stops || []).map((s) => s.id))
            === JSON.stringify([...dirStops].reverse()),
            (svc.directions.fuzhou?.stops || []).map((s) => s.id).join(","));

        // 班次网格与服务时段边界
        const first = sandbox.fuzhouExpressNextDeparture("wenling", "M104", 6 * 60);
        check("早于服务时段时取首班 07:00", first === 7 * 60, String(first));
        const last = sandbox.fuzhouExpressNextDeparture("wenling", "M104", 22 * 60 + 1);
        check("晚于末班时无快车", last === null, String(last));
        const grid = sandbox.fuzhouExpressNextDeparture("fuzhou", "M423", 9 * 60 + 30);
        check("每站按首班分钟每小时一班（帝封江回程应 10:25）",
            sandbox.fuzhouExpressToClock(grid) === "10:25",
            sandbox.fuzhouExpressToClock(grid));

        // 直达：单向一班
        check("直达为单向 05:55 自福州火车站",
            svc.direct?.from === "M104" && svc.direct?.to === "BE01"
            && svc.direct?.departAt === "05:55" && svc.direct?.reverse === false,
            JSON.stringify(svc.direct));

        process.stdout.write(`  去程 ${svc.directions.wenling.totalMinutes} 分 ／ 回程 ${svc.directions.fuzhou.totalMinutes} 分`
            + `（普通车约 74.7 分，快车单程省约 ${(74.7 - svc.directions.wenling.totalMinutes).toFixed(1)} 分）\n`);
        process.stdout.write(`  去程各站 :${svc.directions.wenling.stops.map((s) => s.firstExpress.split(":")[1]).join(" :")}\n`);
    }
}

/* ── 3. 终点站解析 ─────────────────────────────────────────────────── */
section("③ 终点站解析（链方向契约）");
const stationNameIndex = (ids) => {
    const byName = new Map();
    ids.forEach((sid) => {
        const cn = stationsData[sid]?.cn;
        if (!cn) return;
        byName.set(cn, byName.has(cn) ? null : sid);
    });
    return byName;
};

const toMinutes = (value) => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(String(value ?? "").trim());
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/** 该站是否标注了「末班仅至某站」——短交路会在该站断开，属正常，不计失真 */
const hasShortTurn = (lineId, sid) => {
    const entry = schedule && schedule[lineId] && schedule[lineId][sid];
    if (!entry || !entry.directions) return false;
    return Object.values(entry.directions).some((b) => b && b.note);
};

let chainTotal = 0;
let hopTotal = 0;
let hopBad = 0;
let unresolved = 0;

linesData.forEach((line) => {
    // 交路安全取站序：多交路线路不写 stationIds（滨海快线 = 普通车 / 大站快车 两条交路），
    // 故走 groupIds()（= CGoLineRouting.allStationIds）。对 BE 而言并集即普通车 13 站、顺序不变。
    const ids = groupIds(line);
    const names = stationNameIndex(ids);
    const chains = new Map();
    const unknownDest = new Set();

    ids.forEach((sid, idx) => {
        (config.reader(line, sid) || []).forEach((item) => {
            const key = `${item.dest}|${item.period}|${item.label}`;
            if (!chains.has(key)) chains.set(key, { dest: item.dest, times: new Map() });
            const minute = toMinutes(item.time);
            if (minute !== null) chains.get(key).times.set(idx, minute);
            const baseDest = String(item.dest).split("·")[0].trim();
            const known = item.dest === "line-first" || item.dest === "line-last"
                || ids.includes(baseDest) || names.has(baseDest);
            if (!known) unknownDest.add(item.dest);
        });
    });

    check(`${line.id} 终点站均可解析`, unknownDest.size === 0,
        `无法解析：${[...unknownDest].join(", ")}`);

    // 逐链按共享层口径算站间差值，落不到 (0, HOP_MAX] 的即为失真链
    chains.forEach((chain, key) => {
        chainTotal += 1;
        const present = [...chain.times.keys()].sort((a, b) => a - b);
        if (present.length < 2) return;
        const last = ids.length - 1;
        const destIdx = chain.dest === "line-first" ? 0
            : chain.dest === "line-last" ? last : ids.indexOf(chain.dest);
        const minIdx = Math.min(...present);
        const maxIdx = Math.max(...present);
        const dir = destIdx < 0 ? 0 : destIdx >= maxIdx ? 1 : destIdx <= minIdx ? -1 : 0;
        if (!dir) { unresolved += 1; return; }
        const ordered = dir > 0 ? present : present.slice().reverse();
        for (let k = 0; k < ordered.length - 1; k += 1) {
            const a = ordered[k];
            const b = ordered[k + 1];
            if (Math.abs(b - a) !== 1) continue;

            let delta = chain.times.get(b) - chain.times.get(a);
            if (delta < 0) delta += 1440;
            hopTotal += 1;
            if (!(delta > 0 && delta <= HOP_MAX)) {
                // 端点标了「末班仅至某站」：短交路造成的断链不算失真
                if (hasShortTurn(line.id, ids[a]) || hasShortTurn(line.id, ids[b])) continue;
                hopBad += 1;
                if (hopBad <= 3) {
                    process.stdout.write(`  ! ${line.id} 链 ${key} ${ids[a]}→${ids[b]} Δ=${delta} 分钟\n`);
                }
            }
        }
    });
});
check("时刻链站间差值均在合理区间", hopBad === 0, `失真 ${hopBad} / ${hopTotal}`);
process.stdout.write(`  ${chainTotal} 条链、${hopTotal} 个站间差值，方向不可判 ${unresolved} 条\n`);

/* ── 4. 里程口径对照（土建 vs 计价） ───────────────────────────────── */
section("④ 里程口径对照（土建站距 vs 官方计价里程）");
/** 官方公布的分段里程（米）：榕发改价格〔2025〕51 号 + 2025-09-24 官方通稿 */
const OFFICIAL = {
    mainMeters: 13910,
    newMeters: 47850,
    totalMeters: 61760,
};
const binhai = linesData.find((line) => line.id === "BE");
if (!binhai) {
    check("滨海快线（BE）存在", false, "未找到 BE");
} else {
    // 土木/地图口径的 61770 m 沿用的是**普通车（站站停）**那条交路的逐跳里程，
    // 故这里必须取交路 way1，不能读 line.stationIds —— BE 已改成普通车 / 大站快车两条交路，
    // way2 的站距是跳停后的区间和（合计同为 61770 m，但逐跳值不同）。
    const beWays = Routing.ways(binhai);
    const localWay = beWays.find((w) => w.key === "way1") || beWays[0];
    const ids = localWay ? localWay.ids : [];
    const localDistances = localWay ? localWay.distances : [];
    const split = ids.indexOf("M423");                 // 帝封江
    check("滨海快线以帝封江为分段点", split > 0, `帝封江下标 ${split}`);

    let cumulative = 0;
    const cum = new Map();
    for (let i = 0; i < ids.length; i += 1) {
        cum.set(ids[i], cumulative);
        if (i < localDistances.length) cumulative += localDistances[i];
    }
    // BE 站序自福州火车站端（索引 0）起算、帝封江在索引 split、文岭为末站：
    // distances[i] 是 ids[i] → ids[i+1] 的跳距，故
    //   主城区段（福州火车站 — 帝封江）= distances[0 .. split-1]
    //   新区段（帝封江 — 文岭）      = distances[split .. 末]
    const declaredMain = localDistances.slice(0, split).reduce((a, b) => a + b, 0);
    const declaredNew = localDistances.slice(split).reduce((a, b) => a + b, 0);

    process.stdout.write(`  站距表逐跳求和（土建/地图口径）：主城区段 ${(declaredMain / 1000).toFixed(2)} km，`
        + `新区段 ${(declaredNew / 1000).toFixed(2)} km，`
        + `合计 ${(cumulative / 1000).toFixed(2)} km\n`);
    process.stdout.write(`  官方公布计价里程：主城区段 ${(OFFICIAL.mainMeters / 1000).toFixed(2)} km，`
        + `新区段 ${(OFFICIAL.newMeters / 1000).toFixed(2)} km，合计 ${(OFFICIAL.totalMeters / 1000).toFixed(2)} km\n`);

    // 两者不要求互等：**计价站距与土建站距本就不同源**（前者是收费依据，后者是地图/轨道
    // 几何量出来的实际站间距），在档位分界附近差 0.2~1.7 km 属正常。故这里只打印对照，
    // 不写成断言 —— 若写成断言，日后有人把站距调去迁就计价里程，反而会毁掉图上里程的真实性。
    // 票价的正确性由第 ⑤ 节的「官方票价表」与「规则优先命中官方表」两项守住。
    const totalGap = Math.abs(cumulative - OFFICIAL.totalMeters) / 1000;
    process.stdout.write(`  两者差值：全线 ${totalGap.toFixed(2)} km`
        + `（计价口径与土建口径不要求相等，票价以官方表为准）\n`);

    // 票价不再由本文件推算：福州只认官网抓取的官方站间票价表。
    // 该表的存在性、完整性与其在规则里的命中情况，统一由第 ⑤ 节校验。
    process.stdout.write("  票价不按里程推算：价格来源为第 ⑤ 节的官方站间票价表\n");
}

/* ── 5. 官方站间票价表 ─────────────────────────────────────────────── */
section("⑤ 官方站间票价表（data_official_fare.js）");
if (!officialFare || !Object.keys(officialFare).length) {
    check("官方票价表已加载", false, "FUZHOU_OFFICIAL_FARE 为空");
} else {
    const keys = Object.keys(officialFare);
    check("官方票价表已加载", keys.length > 5000, `仅 ${keys.length} 组`);

    // 站名映射必须覆盖项目里除未开通站以外的全部车站
    //
    // 2026-12-01：6 号线东调开通，官网票价接口已收录 4 座新站，映射与票价表同步补齐，
    // 故原先针对这四站的「暂无官方票价」豁免已取消。
    const openIds = Object.entries(stationsData)
        .filter(([id, s]) => String(s.type) !== "no" && !phantomStationIds.has(id))
        .map(([id]) => id)
        .sort();
    const mappedIds = [...new Set(Object.values(officialStationIds || {}))].sort();
    const unmapped = openIds.filter((id) => !mappedIds.includes(id));
    const extra = mappedIds.filter((id) => !openIds.includes(id));
    check("官方站名映射覆盖全部已开通车站", unmapped.length === 0,
        `未映射：${unmapped.join(", ")}`);
    check("官方站名映射无多余车站", extra.length === 0, `多余：${extra.join(", ")}`);

    // 键的形态与票价合理区间（值可能是数字，也可能是 [[价, 是否经BE03], ...]）
    const badKey = keys.filter((k) => !/^[A-Za-z0-9_]+\|[A-Za-z0-9_]+$/.test(k));
    const priceOk = (v) => Number.isInteger(v) && v >= 2 && v <= 30;
    const badPrice = keys.filter((k) => {
        const v = officialFare[k];
        if (Array.isArray(v)) {
            return !v.length || v.some((o) => !Array.isArray(o) || !priceOk(o[0])
                || (o[1] !== 0 && o[1] !== 1));
        }
        return !priceOk(v);
    });
    check("票价表键格式均为 起点ID|终点ID", badKey.length === 0, badKey.slice(0, 3).join(", "));
    check("票价表取值为 2~30 的整数（多档逐项校验）", badPrice.length === 0,
        badPrice.slice(0, 3).join(", "));

    // 表只存上三角（票价与方向无关）：键必须 a<b，且不得存在反向重复条目
    const badOrder = keys.filter((k) => { const [a, b] = k.split("|"); return !(a < b); });
    check("票价表只存上三角（键起点<终点）", badOrder.length === 0,
        `${badOrder.length} 组顺序不符，如 ${badOrder[0] || ""}`);
    const dupReverse = keys.filter((k) => {
        const [a, b] = k.split("|");
        return officialFare[`${b}|${a}`] !== undefined;
    });
    check("票价表无反向重复条目", dupReverse.length === 0,
        `${dupReverse.length} 组重复，如 ${dupReverse[0] || ""}`);
    /** 双向查找：表只存上三角 */
    const fareOf = (a, b) => officialFare[`${a}|${b}`] ?? officialFare[`${b}|${a}`];

    // 票价规则必须命中官方表；查不到的组合必须返回 null（不猜不估）
    const probes = [
        ["M113", "BE09"], ["M111", "BE09"], ["M104", "BE02"],
        ["M423", "BE07"], ["M101", "M125"], ["M101", "M202"]
    ];
    const fareFn = config.fare?.metro;
    let missHit = 0;
    probes.forEach(([a, b]) => {
        const got = fareFn(0, { entry: a, exit: b, stops: [] });
        // 无换乘上下文时，规则取「不经 BE03」那一档；多档表按此比对
        const wantRaw = fareOf(a, b);
        const want = Array.isArray(wantRaw)
            ? (wantRaw.find((o) => !o[1]) || wantRaw[0])[0]
            : wantRaw;
        if (want !== undefined && got !== want) missHit += 1;
    });
    check("票价规则优先返回官方表价格", missHit === 0, `${missHit} 组未命中`);

    /* 票价 A / B：同一对站因「是否经滨海中央商务区换乘闸机」而有两档 */
    {
        const sampleKey = "M617|BE02";       // 万沙·三中滨海 → 机场
        const opts = fareOf("M617", "BE02");
        const multiOk = Array.isArray(opts) && opts.length >= 2
            && opts.some((o) => o[1] === 1) && opts.some((o) => o[1] === 0);
        check("多档票价表保留「经/不经 BE03」两档", multiOk,
            `${sampleKey} = ${JSON.stringify(opts)}`);

        const viaA = fareFn(0, {
            entry: "M617", exit: "BE02", stops: [],
            lines: ["M6", "BE"], transfersAt: ["BE03"]
        });
        const viaB = fareFn(0, {
            entry: "M617", exit: "BE02", stops: [],
            lines: ["M6", "M4", "BE"], transfersAt: ["M420", "M423"]
        });
        check("经 BE03 换乘时取票价 A（更便宜那档）",
            viaA === (opts.find((o) => o[1] === 1) || [])[0], `实得 ${viaA}`);
        check("不经 BE03 时取票价 B（绕行那档）",
            viaB === (opts.find((o) => o[1] === 0) || [])[0], `实得 ${viaB}`);
        check("票价 A 与票价 B 确实不同（差异可达数倍）", viaA !== viaB,
            `A=${viaA} / B=${viaB}`);
        process.stdout.write(`  票价 A/B 样例：${sampleKey} → A ${viaA} 元（经 BE03）/ B ${viaB} 元（绕行）\n`);
    }
    process.stdout.write(`  官方表 ${keys.length} 组，${mappedIds.length} 座车站；`
        + `区间票价 ${(officialSegments || []).length} 组\n`);

    // 同线相邻站对的官方票价应都能在规则里复现（用于守住里程口径）
    const fareFn2 = config.fare?.metro;
    const segBad = (officialSegments || []).filter((s) => {
        const [a, b] = String(s.key).split("|");
        return fareFn2(0, { entry: a, exit: b, stops: [] }) !== s.price;
    });
    check("同线相邻站对票价与官方一致", segBad.length === 0,
        `${segBad.length} 组不符，如 ${segBad[0] ? segBad[0].key : ""}`);

    // 查不到的组合必须返回 null（不猜不估）：未开通站、同站进出
    const nullCases = [
        ["M101", "M101", "同站进出"],
        ["BE05", "BE01", "起点为未开通站（滨海西）"],
        ["M604", "M616", "起点为未开通站（莲花）"],
        ["M616", "M602", "终点为未开通站（壶井）"]
    ];
    const badNull = nullCases.filter(([a, b]) => {
        const got = fareFn(0, { entry: a, exit: b, stops: [] });
        return got !== null && got !== undefined;
    });
    check("查不到的组合返回 null（不猜不估）", badNull.length === 0,
        badNull.map(([, , label]) => label).join("、"));
    process.stdout.write(`  未开通站与同站进出共 ${nullCases.length} 组抽查均返回 null\n`);
}

/* ── 6. 站外换乘步行时间 ───────────────────────────────────────────── */
section("⑥ 站外换乘步行时间（walkMinutes）");
{
    const walk = config.walkMinutes;
    check("已配置按站对的步行时间", walk && typeof walk === "object" && !Array.isArray(walk),
        `实际为 ${typeof walk}`);
    if (walk && typeof walk === "object") {
        const keys = Object.keys(walk);

        // 键必须是真实存在的车站对，且确实登记在虚拟换乘表里 —— 否则这个覆盖永远不生效
        const transferPairs = new Set();
        [sandbox.VIRTUAL_TRANSFER_MAP, sandbox.VIRTUAL_FREE_TRANSFER_MAP].forEach((table) => {
            Object.entries(table || {}).forEach(([from, list]) => {
                (list || []).forEach((to) => transferPairs.add(`${from}|${to}`));
            });
        });
        const badKey = keys.filter((k) => !/^[A-Za-z0-9_]+\|[A-Za-z0-9_]+$/.test(k));
        check("步行时间键格式均为 起点ID|终点ID", badKey.length === 0, badKey.join(", "));
        const notTransfer = keys.filter((k) => !transferPairs.has(k));
        check("每个键都对应一条已登记的站外换乘", notTransfer.length === 0,
            `无对应换乘：${notTransfer.join(", ")}`);
        const badStation = keys.filter((k) => k.split("|").some((sid) => !stationsData[sid]));
        check("键里的车站都存在于车站数据", badStation.length === 0, badStation.join(", "));

        const badValue = keys.filter((k) => {
            const v = walk[k];
            return !Number.isFinite(v) || v <= 0 || v > 60;
        });
        check("步行时间为 0~60 的分钟数", badValue.length === 0,
            badValue.map((k) => `${k}=${walk[k]}`).join(", "));

        // 双向必须对称（步行时间和方向无关）
        const oneWay = keys.filter((k) => {
            const [a, b] = k.split("|");
            return a !== b && walk[`${b}|${a}`] === undefined;
        });
        check("步行时间双向对称", oneWay.length === 0, `单向：${oneWay.join(", ")}`);

        process.stdout.write(`  已配置 ${keys.length} 条：`
            + keys.map((k) => {
                const [a, b] = k.split("|");
                return `${stationsData[a].cn}→${stationsData[b].cn} ${walk[k]} 分`;
            }).join("，") + "\n");
    }
}

/* ── 7. 站内换乘方式与用时 ─────────────────────────────────────────── */
section("⑦ 站内换乘方式与用时（transferAt）");
{
    const table = config.transferAt;
    check("已配置站内换乘表", table && typeof table === "object" && !Array.isArray(table),
        `实际为 ${typeof table}`);
    if (table && typeof table === "object") {
        const keys = Object.keys(table);
        // 键必须是真实存在的换乘站，且在该站有两条以上线路 —— 否则这个配置永不生效
        const badStation = keys.filter((sid) => !stationsData[sid]);
        check("换乘站 ID 都存在于车站数据", badStation.length === 0, badStation.join(", "));
        const notInterchange = keys.filter((sid) => {
            // 交路安全：BE 已是多交路（无 stationIds），必须走 allStationIds 才能数到它
            const ls = linesData.filter((l) => groupIds(l).includes(sid));
            return ls.length < 2;
        });
        check("每个键都是真实的换乘站（≥2 条线路经停）", notInterchange.length === 0,
            notInterchange.map((sid) => `${sid}(${stationsData[sid]?.cn})`).join(", "));

        // 取值合法
        // 注意：**顶层 minutes 不是必需的** —— 只提供 pairs 的站（每条线对自己带
        // 方式与用时，顶层不再给默认值）应当放行，如帝封江。
        const badValue = [];
        keys.forEach((sid) => {
            const entry = table[sid];
            const specs = [entry, ...Object.values(entry.pairs || {})];
            specs.forEach((sp, i) => {
                if (i === 0 && sp?.minutes === undefined) return;   // 顶层可缺省
                const m = sp?.minutes;
                if (!Number.isFinite(m) || m <= 0 || m > 30) {
                    badValue.push(`${stationsData[sid]?.cn}${i ? "(pairs)" : ""}=${m}`);
                }
                // pairs 里的 sameDir 若给了对象，其 minutes 也必须合法
                if (sp?.sameDir && typeof sp.sameDir === "object") {
                    Object.entries(sp.sameDir).forEach(([k, v]) => {
                        const sm = typeof v === "object" && v !== null ? v.minutes : v;
                        if (!Number.isFinite(Number(sm)) || Number(sm) <= 0 || Number(sm) > 30) {
                            badValue.push(`${stationsData[sid]?.cn} sameDir[${k}]=${sm}`);
                        }
                    });
                }
                if (sp?.sameDirMinutes !== undefined
                    && (!Number.isFinite(sp.sameDirMinutes) || sp.sameDirMinutes <= 0 || sp.sameDirMinutes > 30)) {
                    badValue.push(`${stationsData[sid]?.cn} sameDirMinutes=${sp.sameDirMinutes}`);
                }
            });
        });
        check("换乘用时为 0~30 的分钟数", badValue.length === 0, badValue.join(", "));

        // pairs 的键必须真的是本站的线路组合，且格式为 A|B
        const badPair = [];
        keys.forEach((sid) => {
            const here = linesData.filter((l) => groupIds(l).includes(sid)).map((l) => l.id);
            Object.keys(table[sid].pairs || {}).forEach((k) => {
                if (!/^[A-Za-z0-9_]+\|[A-Za-z0-9_]+$/.test(k)) { badPair.push(`${sid}:${k} 格式`); return; }
                const [a, b] = k.split("|");
                if (!here.includes(a) || !here.includes(b)) badPair.push(`${sid}:${k} 不在本站线路`);
            });
        });
        check("pairs 的键都是本站真实线路组合", badPair.length === 0, badPair.join(", "));

        // 端到端（内核查表是否真的命中）由共享层自己保证 —— 见
        // editor/tests/selfcheck.js 与 core/shared/README.md 的 transferAt 小节。
        // 本文件只守城市侧的不变量：键、取值、pairs 覆盖是否与线路数据自洽。
        //
        // 帝封江是「同站不同线路对换乘方式不同」的唯一案例，单独钉住：
        // 4/5 号线同台，与滨海快线换乘走通道 —— 漏了任一条都会被静默回落成默认 2 分钟。
        // 同台换乘用 sameDir 显式点明「哪一对方向同台」（几何判定只能当兜底，
        // 实测中帝封江的几何同向对与现场站台并不一致），故这里钉住它的形状。
        const checkSameDir = (sid, label, wantKeys) => {
            const entry = table[sid];
            if (!entry) { check(`${label} 已配置`, false, `transferAt 缺少 ${sid}`); return; }
            check(`${label} 为同台换乘`, entry.mode === "同台换乘",
                `实际 ${entry.mode}`);
            const sameDir = entry.sameDir;
            check(`${label} 用 sameDir 显式指定同台方向对`,
                sameDir && typeof sameDir === "object", "缺 sameDir");
            if (sameDir && typeof sameDir === "object") {
                const keys = Object.keys(sameDir);
                // 同一对方向应有两种写法（线对顺序无关）
                check(`${label} 的 sameDir 含正反两种写法`,
                    wantKeys.every((k) => keys.includes(k)),
                    `期望含 ${wantKeys.join("、")}，实际 ${keys.join("、")}`);
                const badVal = keys.filter((k) => {
                    const v = sameDir[k];
                    const m = typeof v === "object" && v !== null ? Number(v.minutes) : Number(v);
                    return m !== 1;
                });
                check(`${label} 同台方向对用时为 1 分钟`, badVal.length === 0,
                    badVal.map((k) => `${k}=${JSON.stringify(sameDir[k])}`).join("、"));
                const badFmt = keys.filter((k) => !/^[A-Za-z0-9_]+[+-][A-Za-z0-9_]+[+-]$/.test(k));
                check(`${label} 的 sameDir 键格式为 线+dir线+dir`, badFmt.length === 0,
                    badFmt.join("、"));
            }
        };
        checkSameDir("M123", "梁厝", ["M1+M6-", "M1-M6+"]);

        /**
         * 帝封江单列核对 —— 这是全网唯一「同一线对按方向分成不同换乘方式」的站，
         * 且 4 号线以本站为终点（到站下客），方向语义容易写反。故不走 checkSameDir
         * 的通用形态，改为**按用户核定的现场规则逐条断言**。
         *
         * 方向按各线 stationIds 顺序编码（dir 沿站序递增为 +、递减为 -）：
         *   · 4 号线：半洲(M401) 索引 0、帝封江(M423) 索引 22（终点）
         *   · 5 号线：荆溪厚屿(M501) 索引 0、帝封江索引 15、福州火车南站(M121) 索引 19
         * 故「4 号线往帝封江」= M4+（驶向末站，到站下客）、「5 号线往荆溪厚屿」= M5-、
         * 「5 号线往福州火车南站」= M5+、「4 号线往半洲」= M4-。
         */
        if (table.M423) {
            const pairs = table.M423.pairs || {};
            const p45 = pairs["M4|M5"];
            check("帝封江已声明 4 ⇄ 5 号线的换乘方式（含方向区分）",
                Boolean(p45) && p45.sameDir && typeof p45.sameDir === "object",
                `实际 ${JSON.stringify(p45 || null).slice(0, 80)}`);
            if (p45?.sameDir) {
                const sd = p45.sameDir;
                const want = {
                    // 4 号线往帝封江(到站) → 5 号线往荆溪厚屿：同台
                    "M4+M5-": 1,
                    // 5 号线往福州火车南站 → 4 号线往半洲：同台
                    "M5+M4-": 1
                };
                Object.entries(want).forEach(([k, v]) => {
                    const got = sd[k];
                    const m = typeof got === "object" && got !== null ? Number(got.minutes) : Number(got);
                    check(`帝封江 同台对 ${k} 为 ${v} 分钟`, m === v,
                        got === undefined ? `缺键 ${k}（现有 ${Object.keys(sd).join("、")}）` : `实际 ${m}`);
                });
                // 未点明的方向走站厅（pairs 自带的 mode / minutes）
                check("帝封江 4 ⇄ 5 号线未点明方向为站厅换乘 2 分钟",
                    p45.mode === "站厅换乘" && Number(p45.minutes) === 2,
                    `实际 ${p45.mode} ${p45.minutes} 分`);
            }
            // 换滨海快线：一律通道 5 分钟。键为字典序（共享层 pairKey 会排序，"M4" > "BE"）
            ["BE|M4", "BE|M5"].forEach((k) => {
                const v = pairs[k];
                check(`帝封江已声明 ${k} 的换乘方式为通道 5 分钟`,
                    Boolean(v) && v.mode === "通道换乘" && Number(v.minutes) === 5,
                    v ? `实际 ${v.mode} ${v.minutes} 分` : `缺 ${k}（现有 ${Object.keys(pairs).join("、")}）`);
            });
        } else {
            check("帝封江（M423）已配置换乘方式", false, "transferAt 缺少 M423");
        }

        process.stdout.write(`  已配置 ${keys.length} 个换乘站：`
            + keys.map((sid) => {
                const e = table[sid];
                // 只有 pairs、没有顶层 mode/minutes 的站（如帝封江）不打印 undefined，
                // 改为列出各线对的方式，否则汇总行会出现「undefined undefined分」。
                if (e.mode === undefined && e.minutes === undefined) {
                    const detail = Object.entries(e.pairs || {})
                        .map(([k, v]) => `${k} ${v.mode} ${v.minutes}分`).join("、");
                    return `${stationsData[sid].cn} 按线对区分（${detail}）`;
                }
                const extra = e.pairs ? `（另有 ${Object.keys(e.pairs).length} 组线路对例外）` : "";
                return `${stationsData[sid].cn} ${e.mode} ${e.minutes}分${extra}`;
            }).join("；") + "\n");
    }
}

/* ── 8. 文旅景点与水域层枢纽徽标 ───────────────────────────────────── */
section("⑧ 文旅景点与水域层枢纽徽标");
{
    // 景点名录：station / meters 是建库时按坐标算好写进数据的，这里守住自洽性
    const attractions = sandbox.FUZHOU_ATTRACTIONS || [];
    check("景点名录已加载", attractions.length > 8, `仅 ${attractions.length} 条`);
    const missing = attractions.filter((a) => !a.name || !a.sl || !a.cn
        || !Array.isArray(a.stations) || !a.stations.length);
    check("每条景点都有 name / sl / cn / stations[]", missing.length === 0,
        missing.map((a) => a.name || "(无名)").join("、"));
    const badCoord = attractions.filter((a) => !/^\d{2,3}\.\d+,\d{2}\.\d+$/.test(String(a.sl)));
    check("景点坐标为 经度,纬度 形式", badCoord.length === 0,
        badCoord.map((a) => `${a.name}=${a.sl}`).join("、"));
    // 一个景点可绑多个车站 —— stations 是 [{ id, meters }] 数组
    const boundStations = (a) => (a.stations || []);
    const noStation = attractions.filter((a) => !boundStations(a).length);
    check("每个景点至少绑定一个车站", noStation.length === 0,
        noStation.map((a) => a.name).join("、"));
    const badStation = attractions.flatMap((a) => boundStations(a)
        .filter((s) => !stationsData[s.id])
        .map((s) => `${a.name}→${s.id}`));
    check("绑定的 station 都指向存在的车站", badStation.length === 0, badStation.join("、"));
    const notOpen = attractions.flatMap((a) => boundStations(a)
        .filter((s) => String(stationsData[s.id]?.type) === "no")
        .map((s) => `${a.name}→${stationsData[s.id]?.cn}`));
    check("景点不绑定未开通车站", notOpen.length === 0, notOpen.join("、"));
    const badMeters = attractions.flatMap((a) => boundStations(a)
        .filter((s) => !Number.isFinite(s.meters) || s.meters <= 0 || s.meters > 20000)
        .map((s) => `${a.name}→${s.id}=${s.meters}`));
    check("各绑定站的直线距离在合理区间", badMeters.length === 0, badMeters.join("、"));
    // 绑定的 note 是该站的接驳说明（如「B 口出站乘坐…接驳环线」），可选但要合法
    const badNote = attractions.flatMap((a) => boundStations(a)
        .filter((s) => s.note !== undefined && (typeof s.note !== "string" || !s.note.trim()))
        .map((s) => `${a.name}→${s.id}`));
    check("绑定的接驳说明非空字符串", badNote.length === 0, badNote.join("、"));
    const dupBind = attractions.filter((a) => {
        const ids = boundStations(a).map((s) => s.id);
        return new Set(ids).size !== ids.length;
    });
    check("同一景点不重复绑定同一车站", dupBind.length === 0,
        dupBind.map((a) => a.name).join("、"));
    const dupName = attractions.map((a) => a.name)
        .filter((n, i, arr) => arr.indexOf(n) !== i);
    check("景点名无重复", dupName.length === 0, dupName.join("、"));

    // 模块不按距离过滤（接驳型景点直线距离可以很远，如鼓岭 3.3 km），
    // 故这里的统计口径也不设距离门槛
    const allBinds = attractions.flatMap((a) => boundStations(a).map((s) => s.id));
    process.stdout.write(`  ${attractions.length} 处景点，`
        + `${allBinds.length} 个「景点—车站」绑定，覆盖 ${new Set(allBinds).size} 座车站\n`);
    const multi = attractions.filter((a) => boundStations(a).length > 1);
    if (multi.length) {
        process.stdout.write("  一景多站（正常，非数据错误）："
            + multi.map((a) => `${a.name}→${boundStations(a).map((s) => stationsData[s.id].cn).join("/")}`).join("；") + "\n");
    }

    // 卡片只挂在有 A 级景区 / 大型公园的车站上 —— 判定依据是 tier
    const tiered = attractions.filter((a) => a.tier);
    check("已标注 A 级景区 / 大型公园（tier）", tiered.length > 0, "没有任何条目带 tier");
    const badTier = tiered.filter((a) => !/^(5A|4A|3A|2A|1A|景区|公园|场馆)$/.test(String(a.tier)));
    check("tier 取值合法（5A/4A/3A/2A/1A/景区/公园/场馆）", badTier.length === 0,
        badTier.map((a) => `${a.name}=${a.tier}`).join("、"));
    const cardStations = new Set(tiered.flatMap((a) => boundStations(a).map((s) => s.id)));
    process.stdout.write(`  带 tier ${tiered.length} 处，实际会出卡片的车站 ${cardStations.size} 座：`
        + [...cardStations].map((sid) => stationsData[sid].cn).join("、") + "\n");

    // 站名关系是唯一权威来源：每个词都必须绑在对应的那一站上，且要能渲染出来
    const announcements = sandbox.FUZHOU_STATION_BINDINGS || {};
    const matchesWord = (a, word) => a.name === word || a.name.startsWith(word)
        || (a.nameAliases || []).includes(word);
    const badAnnounce = [];
    const unrendered = [];
    Object.entries(announcements).forEach(([sid, words]) => {
        (words || []).forEach((word) => {
            const any = attractions.filter((a) => matchesWord(a, word));
            if (!any.length) { badAnnounce.push(`${stationsData[sid]?.cn}「${word}」在名录里找不到对应景点`); return; }
            // 必须绑到该站 —— 这是「全部按点名的站名关系锁定」的落点
            if (!any.some((a) => boundStations(a).some((s) => s.id === sid))) {
                badAnnounce.push(`${stationsData[sid]?.cn}「${word}」没绑到本站`);
            }
            if (!any.some((a) => a.tier && boundStations(a).some((s) => s.id === sid))) {
                unrendered.push(`${stationsData[sid]?.cn}「${word}」`);
            }
        });
    });
    check("站名关系里的景点都绑在对应的站上", badAnnounce.length === 0, badAnnounce.join("；"));
    check("站名关系里的景点都能在卡片上渲染出来（有 tier）", unrendered.length === 0,
        unrendered.join("、"));
    if (Object.keys(announcements).length) {
            }
    // 反向：有绑定但不在站名关系表里的景点（即另行点名加入的），单独列出便于复核
    const announcedIds = new Set(Object.keys(announcements));
    const unclaimed = attractions.filter((a) => !boundStations(a).some((s) => announcedIds.has(s.id)));
    if (unclaimed.length) {
        process.stdout.write("  未经站名关系表认领（另行点名加入）："
            + unclaimed.map((a) => `${a.name}→${boundStations(a).map((s) => stationsData[s.id].cn).join("/")}`).join("；") + "\n");
    }

    // 水域层：底图 + 枢纽徽标（国铁车站 / 机场）
    const scattered = sandbox.SCATTERED_DATA || [];
    const sea = scattered.filter((i) => i.id.includes("sea"));
    const badges = scattered.filter((i) => i.id.startsWith("fuzhou-railway") || i.id === "fuzhou-airport");
    check("水域底图已配置", sea.length === 1, `实际 ${sea.length} 条`);
    /**
     * 徽标数量**不写死**：枢纽徽标是持续增补的（长乐站即后加的第 4 枚），
     * 写死数量会让每次增补都以「断言失败」呈现，掩盖真正该报的问题。
     * 改为断言「至少覆盖国铁车站与机场」，并单独核对每枚徽标都有登记（见 vHUB）。
     */
    check("火车站与机场徽标已配置", badges.length >= 3, `实际 ${badges.length} 条`);
    // 水域层里每个条目都应有素材文件
    const noFile = scattered.filter((i) => !fs.existsSync(path.join(ROOT, String(i.file || "").replace(/^\.\//, ""))));
    check("水域层条目的素材文件都存在", noFile.length === 0,
        noFile.map((i) => `${i.id}=${i.file}`).join("、"));
    // 徽标必须是正方形且尺寸一致（素材为官方圆角方块图标）
    const notSquare = badges.filter((i) => i.width !== i.height);
    check("枢纽徽标为正方形", notSquare.length === 0,
        notSquare.map((i) => `${i.id} ${i.width}×${i.height}`).join("、"));
    const sizes = [...new Set(badges.map((i) => i.width))];
    check("枢纽徽标尺寸一致", sizes.length === 1, `出现 ${sizes.join("、")} 三种尺寸`);
    /**
     * 每枚徽标都必须在下方的 HUB 表里登记「贴着哪座车站」——
     * 新增徽标却忘了登记时，这里会直接报出来（而不是等到位置核对时才暴露，
     * 更不该像曾经那样在打印阶段抛异常、把整个自检带崩）。
     */
    {
        const knownHubIds = ["fuzhou-railway-main", "fuzhou-railway-south", "fuzhou-airport", "fuzhou-railway-changle"];
        const unregistered = badges.filter((i) => !knownHubIds.includes(i.id));
        check("枢纽徽标均已登记对应车站", unregistered.length === 0,
            `${unregistered.map((i) => i.id).join("、")} 未登记（需加入本文件的 HUB 表）`);
    }
    // 徽标必须在水域底图之上，否则会被底图盖住
    const seaZ = sea[0]?.zIndex ?? 0;
    const below = badges.filter((i) => !(i.zIndex > seaZ));
    check("徽标层级高于水域底图", below.length === 0,
        below.map((i) => `${i.id} z=${i.zIndex} ≤ ${seaZ}`).join("、"));
    /**
     * 徽标应贴着自己标注的枢纽站，且**落在站名的反侧**（不压站名与站点图元）。
     * 站位来自 data_scattered.js 的坐标推导约定：偏移 = 边长/2 + 17 = 32px。
     *
     * 新增徽标时**必须在此登记对应车站**：下面的核对靠这张表找出「徽标该贴着谁」，
     * 漏登记会被判为「无对应车站」。同时下方输出也做了兜底 —— 曾经因为在打印时
     * 直接取 stationsData[HUB[id]].cn 而在缺项时抛异常，导致整个自检中断，
     * 掩盖了本该报出来的问题。
     */
    const HUB = {
        "fuzhou-railway-main": "M104",
        "fuzhou-railway-south": "M121",
        "fuzhou-airport": "BE02",
        // 长乐站（福平铁路）：无地铁站节点，徽标按其最近车站首占(BE06)贴放（偏移同为 32px）
        "fuzhou-railway-changle": "BE06"
    };
    const OPPOSITE = {
        left: "right", right: "left", top: "bottom", bottom: "top",
        "top-left": "bottom-right", "top-right": "bottom-left",
        "bottom-left": "top-right", "bottom-right": "top-left"
    };
    const DIR = {
        right: [1, 0], left: [-1, 0], top: [0, -1], bottom: [0, 1],
        "top-right": [1, -1], "top-left": [-1, -1], "bottom-right": [1, 1], "bottom-left": [-1, 1]
    };
    const strayed = [];
    const wrongSide = [];
    badges.forEach((i) => {
        const hub = stationsData[HUB[i.id]];
        if (!hub) { strayed.push(`${i.id}（无对应车站）`); return; }
        const dx = i.x - hub.x, dy = i.y - hub.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 80) strayed.push(`${i.id} 距 ${hub.cn} ${Math.round(dist)}px`);
        // 方向须与该站 align 的反侧一致
        const side = OPPOSITE[hub.align] || "right";
        const dir = DIR[side];
        const dot = dx * dir[0] + dy * dir[1];
        if (dot <= 0) wrongSide.push(`${i.id} 应在 ${hub.cn} 的${side}（align=${hub.align}）`);
    });
    check("徽标位置贴近所标注的枢纽站（≤80px）", strayed.length === 0, strayed.join("、"));
    check("徽标落在站名反侧（不压站名）", wrongSide.length === 0, wrongSide.join("、"));
    process.stdout.write("  水域层："
        + scattered.map((i) => `${i.id}(z=${i.zIndex})`).join("、") + "\n");
    // 兜底：徽标未登记对应车站时打印 id 本身，而不是取 .cn 抛异常中断整个自检
    process.stdout.write("  枢纽徽标："
        + badges.map((i) => {
            const hub = stationsData[HUB[i.id]];
            return `${hub ? hub.cn : i.id} ${i.width}px`;
        }).join("、") + "\n");
}

/* ── 9. 徽标与配色 ─────────────────────────────────────────────────── */
section("⑨ 徽标与配色");
linesData.forEach((line) => {
    check(`${line.id} color 为合法 Hex`,
        /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(String(line.color || "")),
        String(line.color));
    if (!line.svg) return;
    const file = path.join(ROOT, "assets", "svg", line.svg);
    check(`${line.id} 徽标模板存在（${line.svg}）`, fs.existsSync(file), "缺少该模板");
});

/* ── 10. 城市专属模块 与 三处登记的一致性 ─────────────────────────── */
section("⑩ 城市专属模块与登记一致性");
{
    /**
     * 城市专属模块要同时在**三处**登记，任一处漏了都会静默失效：
     *   ① city/fuzhou/fuzhou.js 的 stationBoard.scripts —— 不然根本不会被加载；
     *   ② 同文件的 stationBoard.modules      —— 不然注册了也不渲染；
     *   ③ sw.js 的 ASSETS_TO_CACHE           —— 不然离线时取不到。
     * 本项目多次在这类「多处登记」上出错（徽标曾漏登记 HUB、SW 版本曾忘记递增），
     * 故这里把三者对齐检查一遍：凡 modules 里启用的城市模块，三处都必须齐全。
     */
    const fuzhouSrc = fs.readFileSync(path.join(CITY_DIR, "fuzhou.js"), "utf8");
    const swSrc = fs.readFileSync(path.join(ROOT, "sw.js"), "utf8");

    const scripts = [...fuzhouSrc.matchAll(/"modules\/([a-z_]+\.js)"/g)].map((m) => m[1]);
    check("stationBoard.scripts 非空", scripts.length > 0, `实际 ${scripts.length} 条`);

    // ① scripts 里列的模块文件都要真实存在
    const missingFile = scripts.filter((f) => !fs.existsSync(path.join(CITY_DIR, "modules", f)));
    check("scripts 列的模块文件都存在", missingFile.length === 0, missingFile.join("、"));

    // ③ scripts 里列的模块都要登记进 sw.js（离线可用）
    const notInSw = scripts.filter((f) => !swSrc.includes(`./city/fuzhou/modules/${f}`));
    check("scripts 列的模块都已登记进 sw.js", notInSw.length === 0,
        `未登记：${notInSw.join("、")}`);

    // ② modules 里启用的福州专属模块，其 id 要在对应模块文件里真实注册
    const enabledIds = [...fuzhouSrc.matchAll(/"([a-z-]*fuzhou[a-z-]*)":\s*\{\s*enabled:\s*true/g)]
        .map((m) => m[1]);
    check("stationBoard.modules 列出福州专属模块", enabledIds.length > 0, `实际 ${enabledIds.length} 个`);

    const moduleSrc = scripts
        .map((f) => fs.readFileSync(path.join(CITY_DIR, "modules", f), "utf8")).join("\n");
    const unregistered = enabledIds.filter((id) => !moduleSrc.includes(`id: "${id}"`));
    check("modules 里启用的 id 都在模块文件中注册", unregistered.length === 0,
        `未注册：${unregistered.join("、")}`);

    // 机场联络只挂机场站，且内容为两座航站楼的分工
    const airportModule = fs.existsSync(path.join(CITY_DIR, "modules", "fuzhou_airport.js"))
        ? fs.readFileSync(path.join(CITY_DIR, "modules", "fuzhou_airport.js"), "utf8") : "";
    check("机场联络模块存在", Boolean(airportModule), "缺 modules/fuzhou_airport.js");
    if (airportModule) {
        check("机场联络只挂机场站（BE02）", /"BE02"\s*:/.test(airportModule), "未按 BE02 索引");
        ["1号航站楼", "2号航站楼", "厦门航空（MF）", "河北航空（NS）", "江西航空（RY）", "国际港澳台"]
            .forEach((t) => check(`机场联络含「${t}」`, airportModule.includes(t), "缺该内容"));
        // 铁律五：图标必须走 CGoUI
        check("机场联络使用 cgo-icon", /<cgo-icon name="/.test(airportModule), "未使用 CGoUI 图标");
    }

    /**
     * 国铁联络：三对「地铁站 → 国铁站」的对应关系。
     * 地铁站名与国铁站名**并不一致**（福州火车站 ≠ 福州站），写错就会把乘客导向错误的车站，
     * 故逐对钉住；并核对三站都是真实存在、且确实经停线路的站点。
     */
    const railModule = fs.existsSync(path.join(CITY_DIR, "modules", "fuzhou_railway.js"))
        ? fs.readFileSync(path.join(CITY_DIR, "modules", "fuzhou_railway.js"), "utf8") : "";
    check("国铁联络模块存在", Boolean(railModule), "缺 modules/fuzhou_railway.js");
    if (railModule) {
        const RAIL_PAIRS = [["M104", "福州站"], ["M121", "福州南站"], ["BE06", "长乐站"]];
        RAIL_PAIRS.forEach(([sid, rail]) => {
            const station = stationsData[sid];
            check(`国铁联络目标站存在：${sid}`, Boolean(station), "车站数据里没有该 id");
            check(`国铁联络 ${station ? station.cn : sid} → ${rail}`,
                new RegExp(`"${sid}"\\s*:\\s*\\{\\s*rail:\\s*"${rail}"`).test(railModule),
                `模块里未把 ${sid} 指向 ${rail}`);
        });
        // 不应把别的车站也挂上国铁联络（只此三站）
        const idHits = [...railModule.matchAll(/"([A-Z]{1,3}\d{2,3})"\s*:\s*\{\s*rail:/g)].map((m) => m[1]);
        check("国铁联络只登记三站", idHits.length === 3 && RAIL_PAIRS.every(([sid]) => idHits.includes(sid)),
            `实际 ${idHits.length} 个：${idHits.join("、")}`);
        check("国铁联络使用 cgo-icon", /<cgo-icon name="/.test(railModule), "未使用 CGoUI 图标");
        check("国铁联络外链带 noopener", /rel="noopener/.test(railModule), "外链缺 rel=noopener");
    }

    process.stdout.write(`  模块：${scripts.join("、")}\n`);
    process.stdout.write(`  启用：${enabledIds.join("、")}\n`);
}

/* ── 11. 画布边界：内容不得越出 mapSize ───────────────────────────── */
section("⑪ 画布边界与视口一致性");
{
    /**
     * 引擎 `core/script.js` 的 localEnforceBoundaries() 用 mapSize 算**平移钳制范围**
     * （mapW = mapSize.width × scale），它**不裁剪绘制** —— 画布外的内容永远拖不到、看不见。
     *
     * 于是「把车站排到画布边缘外」不会报错、也不会渲染异常，只是那片区域消失。
     * 福州已发生过两次（滨海快线东段整体右移后，机场 / 文岭跑到 x=2220 而画布只有 2200），
     * 故在此钉住：内容外接盒必须完整落在 mapSize 内，且 city/data.js 与 fuzhou.js 两处
     * 的 mapSize / center 必须一致（引擎按 Object.assign(registry, engineCity) 取值，
     * 只改一处会出现「首页卡片与地图不一致」的诡异现象）。
     */
    const engineCity = sandbox.window.FUZHOU_CITY || {};
    const engineMapSize = engineCity.mapSize;
    const engineCenter = engineCity.center;

    check("fuzhou.js 声明了 mapSize", Boolean(engineMapSize), "缺 mapSize");
    const W = engineMapSize ? engineMapSize.width : 0;
    const H = engineMapSize ? engineMapSize.height : 0;
    check("mapSize 为正整数", Number.isInteger(W) && Number.isInteger(H) && W > 0 && H > 0,
        `实际 ${W}×${H}`);

    // city/data.js 的注册项必须与 fuzhou.js 一致
    const regSrc = fs.readFileSync(path.join(ROOT, "city", "data.js"), "utf8");
    const ri = regSrc.indexOf('"fuzhou"');
    check("city/data.js 中存在 fuzhou 注册项", ri >= 0);
    if (ri >= 0) {
        let depth = 0, end = ri;
        for (let i = regSrc.indexOf("{", ri); i < regSrc.length; i += 1) {
            if (regSrc[i] === "{") depth += 1;
            else if (regSrc[i] === "}") { depth -= 1; if (depth === 0) { end = i; break; } }
        }
        const blk = regSrc.slice(ri, end + 1);
        const m = /mapSize\s*:\s*\{\s*width\s*:\s*(\d+)\s*,\s*height\s*:\s*(\d+)/.exec(blk);
        const c = /center\s*:\s*\{\s*x\s*:\s*(-?[\d.]+)\s*,\s*y\s*:\s*(-?[\d.]+)/.exec(blk);
        check("city/data.js 的 mapSize 与 fuzhou.js 一致",
            Boolean(m) && Number(m[1]) === W && Number(m[2]) === H,
            m ? `data.js ${m[1]}×${m[2]} ≠ fuzhou.js ${W}×${H}` : "data.js 缺 mapSize");
        check("city/data.js 的 center 与 fuzhou.js 一致",
            Boolean(c) && engineCenter
            && Number(c[1]) === Number(engineCenter.x) && Number(c[2]) === Number(engineCenter.y),
            c && engineCenter
                ? `data.js (${c[1]},${c[2]}) ≠ fuzhou.js (${engineCenter.x},${engineCenter.y})`
                : "任一侧缺 center");
    }

    /**
     * 内容外接盒估算 —— **必须与引擎真实排版一致**，否则会误报越界。
     *
     * 事实来源：
     *   css/style.css  .stacn font-size 11.5px / line-height 13.8px
     *                  .staen font-size 6.65px / line-height 6.35px  → 文字盒高 20.15px
     *   core/script.js L1156-1172  distV=5.2 / distH=6 / distD=6，配合 transform 与 textAlign
     *
     * ⚠️ 早先这里按「中文 12px/字、英文 6.2px/字母」粗估，把英文宽度**高估近 80%**
     *    （`.staen` 是 6.65px 字号，字母实际约 3.46px），于是把 M206(董屿·福建师大)
     *    这种英文长站名误报成左缘 -1px 越界。改按真实字号后与实际渲染一致。
     */
    const CN_FONT = 11.5;                        // .stacn font-size
    const CN_LINE = 13.8;                        // .stacn line-height
    const EN_FONT = 6.65;                        // .staen font-size
    const EN_LINE = 6.35;                        // .staen line-height
    const EN_ADV = EN_FONT * 0.52;               // Latin 平均字宽 ≈ 0.52em
    const LABEL_H = CN_LINE + EN_LINE;           // 20.15
    const DIST_V = 5.2, DIST_H = 6, DIST_D = 6;  // 引擎的锚点间隙

    const labelWidth = (s) => Math.max(
        String(s.cn || "").replace(/[（）()·]/g, "").length * CN_FONT,
        String(s.en || "").length * EN_ADV
    );

    /** 相对站心的文字盒，逐字照搬引擎的 8 种 align 分支 */
    const extentsOf = (s) => {
        const w = labelWidth(s);
        const a = String(s.align || "bottom");
        const ox = (s.offset && s.offset.x) || 0;
        const oy = (s.offset && s.offset.y) || 0;
        let x0, x1, y0, y1;
        switch (a) {
            case "top": x0 = -w / 2; x1 = w / 2; y1 = -DIST_V; y0 = y1 - LABEL_H; break;
            case "bottom": x0 = -w / 2; x1 = w / 2; y0 = DIST_V; y1 = y0 + LABEL_H; break;
            case "left": x1 = -DIST_H; x0 = x1 - w; y0 = -LABEL_H / 2; y1 = y0 + LABEL_H; break;
            case "right": x0 = DIST_H; x1 = x0 + w; y0 = -LABEL_H / 2; y1 = y0 + LABEL_H; break;
            case "top-left": x1 = -DIST_D; x0 = x1 - w; y1 = -DIST_D; y0 = y1 - LABEL_H; break;
            case "top-right": x0 = DIST_D; x1 = x0 + w; y1 = -DIST_D; y0 = y1 - LABEL_H; break;
            case "bottom-left": x1 = -DIST_D; x0 = x1 - w; y0 = DIST_D; y1 = y0 + LABEL_H; break;
            case "bottom-right": x0 = DIST_D; x1 = x0 + w; y0 = DIST_D; y1 = y0 + LABEL_H; break;
            default: x0 = -w / 2; x1 = w / 2; y0 = DIST_V; y1 = y0 + LABEL_H; break;
        }
        return { x0: x0 + ox, x1: x1 + ox, y0: y0 + oy, y1: y1 + oy };
    };

    const overRight = [], overLeft = [], overTop = [], overBottom = [];
    Object.entries(stationsData).forEach(([id, s]) => {
        if (!Number.isFinite(s.x) || !Number.isFinite(s.y)) return;
        const e = extentsOf(s);
        const tag = `${id}(${s.cn})`;
        if (s.x + e.x1 > W) overRight.push(`${tag} 右缘 ${(s.x + e.x1).toFixed(0)} > ${W}`);
        if (s.x + e.x0 < 0) overLeft.push(`${tag} 左缘 ${(s.x + e.x0).toFixed(0)} < 0`);
        if (s.y + e.y0 < 0) overTop.push(`${tag} 上缘 ${(s.y + e.y0).toFixed(0)} < 0`);
        if (s.y + e.y1 > H) overBottom.push(`${tag} 下缘 ${(s.y + e.y1).toFixed(0)} > ${H}`);
    });

    check("车站与站名未越出右边界", overRight.length === 0, overRight.join("；"));
    check("车站与站名未越出左边界", overLeft.length === 0, overLeft.join("；"));
    check("车站与站名未越出上边界", overTop.length === 0, overTop.join("；"));
    check("车站与站名未越出下边界", overBottom.length === 0, overBottom.join("；"));

    // 水域底图横向应盖住整幅画布
    const scatteredList = sandbox.SCATTERED_DATA || [];
    const sea = scatteredList.find((item) => item && item.id === "fuzhou-sea");
    if (sea) {
        check("水域底图横向覆盖画布",
            (sea.x + sea.width / 2) >= W && (sea.x - sea.width / 2) <= 0,
            `水域 x [${(sea.x - sea.width / 2).toFixed(0)}, ${(sea.x + sea.width / 2).toFixed(0)}] vs 画布宽 ${W}`);
    }

    // 枢纽徽标应贴着它对应的车站（中心距 = 图标边长/2 + 间隔，取 18~34px 区间）
    const HUB_STATION = {
        "fuzhou-railway-main": "M104",
        "fuzhou-railway-south": "M121",
        "fuzhou-airport": "BE02",
        "fuzhou-railway-changle": "BE06"
    };
    Object.entries(HUB_STATION).forEach(([badgeId, sid]) => {
        const badge = scatteredList.find((item) => item && item.id === badgeId);
        if (!badge) { check(`徽标 ${badgeId} 存在`, false, "SCATTERED_DATA 中找不到"); return; }
        const st = stationsData[sid];
        if (!st) { check(`徽标 ${badgeId} 对应车站存在`, false, `找不到 ${sid}`); return; }
        const d = Math.hypot(badge.x - st.x, badge.y - st.y);
        check(`徽标 ${badgeId} 贴合车站 ${sid}`, d >= 18 && d <= 34,
            `中心距 ${d.toFixed(0)}px，应落在 18~34px（车站 (${st.x},${st.y}) 徽标 (${badge.x},${badge.y})）`);
    });

    process.stdout.write(`  画布 ${W}×${H}  center (${engineCenter ? engineCenter.x : "?"}, ${engineCenter ? engineCenter.y : "?"})\n`);
    const rights = Object.entries(stationsData)
        .filter(([, s]) => Number.isFinite(s.x))
        .map(([id, s]) => ({ id, cn: s.cn, right: s.x + extentsOf(s).x1 }))
        .sort((a, b) => b.right - a.right).slice(0, 3);
    process.stdout.write(`  右缘最外：${rights.map((r) => `${r.id}(${r.cn}) ${r.right.toFixed(0)}`).join("  ")}\n`);
}

/* ── 汇总 ─────────────────────────────────────────────────────────── */
process.stdout.write(`\n${"─".repeat(60)}\n`);
if (failures.length === 0) {
    process.stdout.write(`全部通过：${passed} 项断言\n`);
    process.exit(0);
}
process.stdout.write(`通过 ${passed} 项，失败 ${failures.length} 项：\n`);
failures.forEach((item) => process.stdout.write(`  ✗ ${item}\n`));
process.exit(1);
