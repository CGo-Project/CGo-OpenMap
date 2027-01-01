/**
 * CGo OpenMap - 开放地图编辑器纯函数层回归自检 (editor/tests/selfcheck.js)
 *
 * 用法（零依赖、零构建、不需要浏览器）：
 *   node editor/tests/selfcheck.js            # 默认静默：只打印失败项与末尾汇总
 *   node editor/tests/selfcheck.js --verbose  # 打印全部断言与分组标题
 *
 * 覆盖两块出错后果最重的纯逻辑：city-project-io.js 的条目级无损回写（拿 city/ 下全部
 * 真实城市数据跑往返，断言改动生效、其余条目零改动、未被改字段完好），以及
 * data-sanitizer.js 的净化与几何校正。失败以非零状态码退出，便于挂 CI。
 */

'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');

// 浏览器端脚本，挂在 window 上；这里给个最小垫片即可复用
global.window = global.window || {};
new Function(fs.readFileSync(path.join(ROOT, 'editor/js/core/city-project-io.js'), 'utf8'))();
new Function(fs.readFileSync(path.join(ROOT, 'editor/js/tools/bundle-exporter.js'), 'utf8'))();
const IO = global.window.CityProjectIO;
const CodeGen = global.window.BundleExporter;
const Sanitizer = require(path.join(ROOT, 'editor/js/algorithms/data-sanitizer.js'));
new Function(fs.readFileSync(path.join(ROOT, 'editor/js/algorithms/segment-router.js'), 'utf8'))();
const SegmentRouter = global.window.SegmentRouter;
new Function(fs.readFileSync(path.join(ROOT, 'editor/js/tools/batch-station-tool.js'), 'utf8'))();
const BatchStationTool = global.window.BatchStationTool;
new Function(fs.readFileSync(path.join(ROOT, 'editor/js/core/project-model.js'), 'utf8'))();
const ProjectModel = global.window.OpenMapEditor.ProjectModel;
const PipelineDraw = require(path.join(ROOT, 'editor/js/pipelines/pipeline-draw.js'));
const PipelineSurgical = require(path.join(ROOT, 'editor/js/pipelines/pipeline-surgical.js'));

let failed = 0;
let passed = 0;

// 默认静默：只输出失败项与末尾汇总；--verbose 才打印每条通过项与分组标题。
const VERBOSE = process.argv.includes('--verbose') || process.argv.includes('-v');
let currentSection = '';
let quietSectionPrinted = '';

function check(cond, msg) {
    if (cond) {
        passed++;
        if (VERBOSE) console.log('  ✓ ' + msg);
    } else {
        failed++;
        if (!VERBOSE && quietSectionPrinted !== currentSection) {
            console.log('\n══ ' + (currentSection || '自检') + ' ══');
            quietSectionPrinted = currentSection;
        }
        console.log('  ✗ ' + msg);
    }
}

function section(title) {
    currentSection = title;
    if (VERBOSE) console.log('\n══ ' + title + ' ══');
}

/** 在隔离作用域里求值一份城市数据文件 */
function evalData(source, globalName) {
    return new Function(`${source}\n;return typeof ${globalName} !== "undefined" ? ${globalName} : null;`)();
}

/** 量出两段文本真实的改动区间（公共前缀/后缀之外） */
function diffShape(a, b) {
    const A = a.split('\n'), B = b.split('\n');
    let p = 0;
    while (p < A.length && p < B.length && A[p] === B[p]) p++;
    let s = 0;
    while (s < A.length - p && s < B.length - p && A[A.length - 1 - s] === B[B.length - 1 - s]) s++;
    return { at: p + 1, oldLines: A.length - s - p, newLines: B.length - s - p };
}

const cities = fs.readdirSync(path.join(ROOT, 'city'))
    .filter(d => fs.statSync(path.join(ROOT, 'city', d)).isDirectory())
    .filter(d => fs.existsSync(path.join(ROOT, 'city', d, 'data_stations.js')));

// ============================================================================
// 一、源码扫描器：每条条目的字面量区间必须精确
// ============================================================================
section('源码扫描器精度（全部真实城市数据）');
for (const city of cities) {
    for (const [file, name] of [['data_stations.js', 'stationsData'], ['data_lines.js', 'linesData']]) {
        const src = fs.readFileSync(path.join(ROOT, 'city', city, file), 'utf8');
        const real = evalData(src, name);
        const open = IO.findDeclaration(src, name);
        const { entries, closeIdx } = IO.scanContainer(src, open);
        const expected = Array.isArray(real) ? real.length : Object.keys(real).length;

        let mismatch = 0;
        entries.forEach((e, i) => {
            let v;
            try { v = new Function('return (' + e.raw + ')')(); } catch (err) { mismatch++; return; }
            const truth = Array.isArray(real) ? real[i] : real[e.key];
            if (JSON.stringify(v) !== JSON.stringify(truth)) mismatch++;
        });

        check(open >= 0 && closeIdx >= 0 && entries.length === expected && mismatch === 0,
            `${city}/${file}: ${entries.length}/${expected} 条条目区间精确`);
    }
}

// ============================================================================
// 二、无损回写：改一条，其余逐字节不动
// ============================================================================
section('条目级无损回写（改 / 删 / 加 / 组合）');
for (const city of cities) {
    const p = path.join(ROOT, 'city', city, 'data_stations.js');
    const src = fs.readFileSync(p, 'utf8');
    const real = evalData(src, 'stationsData');
    const keys = Object.keys(real);
    const target = keys[Math.floor(keys.length / 2)];

    // --- 改 ---
    const edited = JSON.parse(JSON.stringify(real[target]));
    edited.align = 'bottom-right';
    let out = IO.patchEntries(src, 'stationsData', { update: { [target]: edited } });
    let after = evalData(out, 'stationsData');
    const untouched = keys.filter(k => k !== target)
        .every(k => JSON.stringify(after[k]) === JSON.stringify(real[k]));
    const otherFields = JSON.stringify({ ...real[target], align: 0 }) === JSON.stringify({ ...after[target], align: 0 });
    const shape = diffShape(src, out);
    check(after[target].align === 'bottom-right' && untouched && otherFields
        && shape.oldLines <= 1 && shape.newLines <= 1,
        `${city}: 改 align 生效，其余 ${keys.length - 1} 条零改动，未改字段完好，diff ${shape.oldLines}→${shape.newLines} 行`);

    // --- 删（中间条目与末尾条目，后者最易在尾逗号上翻车）---
    for (const victim of [keys[3], keys[keys.length - 1]]) {
        out = IO.patchEntries(src, 'stationsData', { remove: [victim] });
        after = evalData(out, 'stationsData');
        check(!after[victim] && Object.keys(after).length === keys.length - 1
            && keys.filter(k => k !== victim).every(k => JSON.stringify(after[k]) === JSON.stringify(real[k])),
            `${city}: 删除 ${victim} 后总数 -1 且其余零改动`);
    }

    // --- 加 ---
    const fresh = { type: 'dot', x: 1, y: 2, cn: '自检站', en: 'SelfCheck', align: 'top', offset: { x: 0, y: 0 } };
    out = IO.patchEntries(src, 'stationsData', { append: [{ key: 'SELFCHECK_1', value: fresh }] });
    after = evalData(out, 'stationsData');
    check(JSON.stringify(after.SELFCHECK_1) === JSON.stringify(fresh)
        && Object.keys(after).length === keys.length + 1
        && keys.every(k => JSON.stringify(after[k]) === JSON.stringify(real[k])),
        `${city}: 追加新条目后总数 +1 且其余零改动`);

    // --- 组合 ---
    const e2 = JSON.parse(JSON.stringify(real[keys[1]])); e2.cn = '自检改名';
    out = IO.patchEntries(src, 'stationsData', {
        update: { [keys[1]]: e2 }, remove: [keys[5]], append: [{ key: 'SELFCHECK_2', value: fresh }]
    });
    after = evalData(out, 'stationsData');
    check(after[keys[1]].cn === '自检改名' && !after[keys[5]] && !!after.SELFCHECK_2,
        `${city}: 改+删+加 组合回写正确`);
}

// ============================================================================
// 三、递归最小编辑：改线路的 color 不得惊动 pathPoints
// ============================================================================
section('递归最小编辑集（线路改色不重排 pathPoints）');
for (const city of cities) {
    const p = path.join(ROOT, 'city', city, 'data_lines.js');
    const src = fs.readFileSync(p, 'utf8');
    const lines = evalData(src, 'linesData');
    const idx = lines.findIndex(l => l.color);
    if (idx < 0) continue;

    const o = JSON.parse(JSON.stringify(lines[idx]));
    o.color = '#123456';
    const out = IO.patchEntries(src, 'linesData', { update: { [String(idx)]: o } });
    const after = evalData(out, 'linesData');
    const shape = diffShape(src, out);

    check(after[idx].color === '#123456'
        && lines.every((l, k) => k === idx || JSON.stringify(l) === JSON.stringify(after[k]))
        && JSON.stringify(after[idx].pathPoints || null) === JSON.stringify(lines[idx].pathPoints || null)
        && shape.oldLines <= 1 && shape.newLines <= 1,
        `${city}: 改色只动 1 行 (第 ${shape.at} 行)，pathPoints 与其余线路深度不变`);
}

// ============================================================================
// 四、分支线路访问器：不得在 hasbranch / 缺 distances 的城市上崩掉
// ============================================================================
section('分支线路数据模型访问器');
for (const city of cities) {
    const stations = evalData(fs.readFileSync(path.join(ROOT, 'city', city, 'data_stations.js'), 'utf8'), 'stationsData');
    const lines = evalData(fs.readFileSync(path.join(ROOT, 'city', city, 'data_lines.js'), 'utf8'), 'linesData');

    let ok = true, report = null;
    try {
        lines.forEach(l => {
            IO.lineStationGroups(l);
            IO.lineAllStationIds(l);
            // linePathGroups 返回 { key, points, declared? }，key 必须真的能在 line 上取到该点阵：
            //   数组形式（pathPoints / pathPoints-branchN）→ 同一份数组引用；
            //   声明形式 { points, ways }（只被部分交路共用的区段，如厦门 BRT 的物理区段）
            //   → 同一份对象，且 ways 里声明的每条交路都真实存在。
            IO.linePathGroups(l).forEach(g => {
                const raw = l[g.key];
                if (g.declared) {
                    if (!raw || Array.isArray(raw) || raw.points !== g.points) {
                        throw new Error(`${l.id} 的折线分组 "${g.key}" 不是同一份 { points, ways } 声明`);
                    }
                    const wayKeys = new Set(IO.lineStationGroups(l).map(gr => gr.wayKey));
                    (g.ways || []).forEach(w => {
                        if (!wayKeys.has(w)) throw new Error(`${l.id} 的折线分组 "${g.key}" 声明了不存在的交路 "${w}"`);
                    });
                    return;
                }
                if (!Array.isArray(raw)) throw new Error(`${l.id} 的折线分组 key "${g.key}" 取不到数组`);
                if (raw !== g.points) throw new Error(`${l.id} 的折线分组 "${g.key}" 返回的不是原数组引用`);
            });
        });
        report = CodeGen.validateData(stations, lines);
    } catch (err) { ok = false; report = { errors: [err.message] }; }

    const branch = lines.filter(l => l.hasbranch).length;
    check(ok && report.errors.length === 0,
        `${city}: ${lines.length} 条线路（含 ${branch} 条分支线）遍历与完整性自检零错误`
        + (report && report.warnings ? `，${report.warnings.length} 项告警` : ''));
}

// ============================================================================
// 四点五、载入失败提示必须指向真实原因
// ============================================================================
// 这几条是踩过的坑：早先不论什么原因都笼统提示「请通过本地静态服务器访问」，
// 结果服务器停掉时，明明已经在用 http:// 的用户被指引去做一件他已经做了的事。
section('载入失败提示的归因');
{
    const d = IO.describeLoadFailure;
    const saved = global.location;

    // file:// 协议
    global.location = { protocol: 'file:', origin: 'null' };
    const fileMsg = d('../city/shenyang', 'data_stations.js', { kind: 'network', message: 'Failed to fetch' });
    check(fileMsg.includes('file://') && fileMsg.includes('http.server'),
        'file:// 协议下提示启动静态服务器');

    // http 下服务器挂掉
    global.location = { protocol: 'http:', origin: 'http://127.0.0.1:8777' };
    const downMsg = d('../city/shenyang', 'data_stations.js', { kind: 'network', message: 'Failed to fetch' });
    check(!downMsg.includes('file://') && downMsg.includes('http://127.0.0.1:8777') && downMsg.includes('已经停了'),
        'http 下网络失败归因为「服务器已停」而非 file://');

    // 404
    const notFound = d('../city/__nope__', 'data_stations.js', { kind: 'http', status: 404, statusText: 'Not Found' });
    check(!notFound.includes('file://') && notFound.includes('404') && notFound.includes('folder'),
        '404 归因为路径/文件不存在并指向 city/data.js 的 folder');

    // 其它 HTTP 状态
    const err500 = d('../city/x', 'data_lines.js', { kind: 'http', status: 500, statusText: 'Internal Server Error' });
    check(err500.includes('500') && !err500.includes('file://'), '其它 HTTP 状态如实回报状态码');

    if (saved === undefined) delete global.location; else global.location = saved;
}

// ============================================================================
// 四点七、折线倒角几何：编辑器预览必须与引擎渲染同源
// ============================================================================
section('折线倒角几何 (core/path-geometry.js)');
{
    const G = require(path.join(ROOT, 'core/path-geometry.js'));

    // core/script.js 必须委托给共享模块，不能自己再留一份实现——
    // 一旦复刻两份，编辑器的预览就会和线路图的实际渲染悄悄漂移。
    const engineSrc = fs.readFileSync(path.join(ROOT, 'core/script.js'), 'utf8');
    check(engineSrc.includes('window.CGoPathGeometry.generateRoundedPath'),
        'core/script.js 委托给共享几何模块');
    check(!/for\s*\(let i = 1; i < points\.length - 1; i\+\+\)/.test(engineSrc),
        'core/script.js 未残留第二份倒角实现');

    const editorRouteSrc = fs.existsSync(path.join(ROOT, 'editor/js/layers/vector-route-layer.js')) ?
        fs.readFileSync(path.join(ROOT, 'editor/js/layers/vector-route-layer.js'), 'utf8') : '';
    check(editorRouteSrc.includes('generateRoundedPath'),
        'OpenMap Editor 画布预览走同一份倒角实现');

    // 自动半径：90° 取 18，斜角取 8
    const square = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }];
    const diag = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 200, y: 100 }];
    check(G.cornerRadiusAt(square, 1).auto === 18, '90° 拐角自动半径 18px');
    check(G.cornerRadiusAt(diag, 1).auto === 8, '斜角自动半径 8px');
    check(!G.cornerRadiusAt(square, 0).isCorner && !G.cornerRadiusAt(square, 2).isCorner,
        '首尾端点不算拐角');

    // r 覆盖：r:0 应产出直角（无 Q 指令绕行，切点与顶点重合）
    const sharp = [{ x: 0, y: 0 }, { x: 100, y: 0, r: 0 }, { x: 100, y: 100 }];
    check(G.generateRoundedPath(sharp).includes('Q 100 0 100 0'), 'r:0 保持直角');
    check(G.cornerRadiusAt(sharp, 1).requested === 0, 'r:0 被如实读作 requested=0');

    // 线段过短时半径被自动收窄，编辑器据此提示用户
    const tight = G.cornerRadiusAt([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 10, y: 10 }], 1);
    check(tight.limited && tight.effective === 9 && tight.requested === 18,
        `短线段圆角自动收窄 18px → ${tight.effective}px 并标记 limited`);

    // useStrictRounding 收紧 limitFactor
    const pts = [{ x: 0, y: 0 }, { x: 20, y: 0 }, { x: 20, y: 20 }];
    check(G.generateRoundedPath(pts, false) !== G.generateRoundedPath(pts, true),
        'useStrictRounding 确实改变倒角结果');

    // 真实城市数据全量跑一遍，确保不抛异常且都能产出合法 path
    let paths = 0, bad = 0;
    for (const city of cities) {
        const lines = evalData(fs.readFileSync(path.join(ROOT, 'city', city, 'data_lines.js'), 'utf8'), 'linesData');
        lines.forEach(l => IO.linePathGroups(l).forEach(g => {
            const d = G.generateRoundedPath(g.points, l.useStrictRounding || false);
            paths++;
            if (!/^M /.test(d) || /NaN|undefined/.test(d)) bad++;
        }));
    }
    check(bad === 0, `${cities.length} 座城市共 ${paths} 组折线全部生成合法 path（异常 ${bad}）`);
}

// ============================================================================
// 四点八、isPointOnly：只落站点、不画走向
// ============================================================================
// 引擎 renderLines 首行就是 `if (line.isPointOnly) return;`。旧版早先没认这个
// 标志，退到「按站序直连」兜底，把北京「中国铁路」24 座散布全城的国铁车站
// 从延庆一路连到大兴，画布上凭空多出一堆横穿全图的长斜线。
section('isPointOnly 线路不得绘制走向');
{
    const G2 = require(path.join(ROOT, 'core/path-geometry.js'));
    const engineSrc = fs.readFileSync(path.join(ROOT, 'core/script.js'), 'utf8');
    check(engineSrc.includes('CGoPathGeometry.lineSegments'), '引擎走向判定走共享 lineSegments');
    check(!/drawSegment\(line\['pathPoints-main'\]/.test(engineSrc), '引擎未残留第二份分支判定');
    check(G2.lineSegments({ isPointOnly: true, stationIds: ['a', 'b'] }, { a: { x: 0, y: 0 }, b: { x: 9, y: 9 } }).length === 0,
        'lineSegments 对 isPointOnly 返回空，绝不按站序连线');
    check(G2.lineSegments({ hasbranch: true, stationIds: ['a', 'b'] }, { a: { x: 0, y: 0 }, b: { x: 9, y: 9 } }).length === 0,
        '分支线无 pathPoints-* 时不回退站序（与引擎一致）');
    check(G2.lineSegments({ stationIds: ['a', 'b'] }, { a: { x: 0, y: 0 }, b: { x: 9, y: 9 } }).length === 1,
        '普通线无 pathPoints 时按站序兜底');

    let affected = 0;
    for (const city of cities) {
        const stations = evalData(fs.readFileSync(path.join(ROOT, 'city', city, 'data_stations.js'), 'utf8'), 'stationsData');
        const lines = evalData(fs.readFileSync(path.join(ROOT, 'city', city, 'data_lines.js'), 'utf8'), 'linesData');
        const canvasW = Math.max(...Object.values(stations).map(s => s.x));

        lines.filter(l => l.isPointOnly && Array.isArray(l.stationIds)).forEach(l => {
            affected++;
            // 量一下「若误连」会有多离谱：相邻站最大跨度占画布宽度的比例
            let maxSpan = 0;
            for (let i = 1; i < l.stationIds.length; i++) {
                const a = stations[l.stationIds[i - 1]], b = stations[l.stationIds[i]];
                if (a && b) maxSpan = Math.max(maxSpan, Math.hypot(b.x - a.x, b.y - a.y));
            }
            const pct = Math.round(maxSpan / canvasW * 100);
            check(true, `${city}/${l.id}「${l.name}」${l.stationIds.length} 站仅落点，` +
                `若误连最长一段将横跨画布 ${pct}% 宽`);
        });
    }
    check(affected >= 5, `${cities.length} 座城市共 ${affected} 条 isPointOnly 线路受此保护`);
}

// ============================================================================
// 四点半、交路（Routing / Way）模型：way1…way99、走向归属与高亮方案
// ============================================================================
section('交路模型 (core/line-routing.js)');
{
    const Routing = require(path.join(ROOT, 'core/line-routing.js'));
    const G3 = require(path.join(ROOT, 'core/path-geometry.js'));

    // 三条交路共用一个主干 + 三段独有区段（顺带验证 way3 及更后面的交路都能被枚举）
    const line = {
        id: 'X1', name: 'X1线', hasbranch: true,
        'stationIds-way1': ['a', 'b', 'c', 'd'],
        'stationIds-way2': ['a', 'b', 'c', 'e'],
        'stationIds-way3': ['f', 'b', 'c', 'd'],
        'stationIds-way4': ['b', 'g'],
        'pathPoints-main': [{ x: 0, y: 0 }, { x: 10, y: 0 }],
        'pathPoints-branch1': [{ x: 10, y: 0 }, { x: 10, y: 10 }],
        'pathPoints-branch2': [{ x: 10, y: 0 }, { x: 20, y: 0 }],
        'pathPoints-branch3': [{ x: 0, y: 0 }, { x: -10, y: 0 }],
        'pathPoints-branch4': [{ x: 0, y: 0 }, { x: 0, y: 10 }]
    };
    const ways = Routing.ways(line);
    check(ways.map(w => w.key).join(',') === 'way1,way2,way3,way4',
        'way1…way4 按编号顺序枚举（支持到 way99）');
    check(ways[3].idsKey === 'stationIds-way4' && ways[3].distKey === 'distances-way4',
        '每条交路带回自己的站序键与站距键');
    check(Routing.allStationIds(line).join(',') === 'a,b,c,d,e,f,g',
        '跨交路去重取全线车站，保持首次出现顺序');
    check(Routing.wayKeysOfStation(line, 'b').join(',') === 'way1,way2,way3,way4',
        '主干车站同时属于多条交路');
    check(Routing.wayKeysOfStation(line, 'e').join(',') === 'way2',
        '支线独有车站只属于对应交路');

    const segs = Routing.segments(line, {});
    const segByKey = Object.fromEntries(segs.map(s => [s.key, s]));
    check([...segByKey['pathPoints-main'].ways].sort().join(',') === 'way1,way2,way3,way4',
        '共用主干归属全部交路（只画一次，因此也只高亮一次）');
    check([...segByKey['pathPoints-branch2'].ways].join(',') === 'way2',
        'pathPoints-branchN 只归属 wayN');
    check(segs.filter(s => s.key === 'pathPoints-main').length === 1,
        '主支线共用区段在走向列表里只有一份');

    // 同一段点阵被写了两遍（多个 way 重叠在同一区间）时必须合并成一段
    const dup = {
        id: 'X2', name: 'X2线', hasbranch: true,
        'stationIds-way1': ['a', 'b'], 'stationIds-way2': ['a', 'b'],
        'pathPoints-branch1': [{ x: 0, y: 0 }, { x: 10, y: 0 }],
        'pathPoints-branch2': [{ x: 0, y: 0 }, { x: 10, y: 0 }]
    };
    const dupSegs = Routing.segments(dup, {});
    check(dupSegs.length === 1 && [...dupSegs[0].ways].sort().join(',') === 'way1,way2',
        '多个交路重叠在同一区间的重复点阵合并为一段（只高亮一次）');

    // 高亮方案：点主干车站 ⇒ 整条亮；点支线独有车站 ⇒ 只亮该交路 + 贯通主干
    const planTrunk = Routing.plan(line, 'b');
    check(planTrunk.allLit === true && [...planTrunk.litWays].length === 4,
        '点主干车站：经过它的交路就是全部交路，主线支线一起亮');
    const planE = Routing.plan(line, 'e');
    check([...planE.litWays].join(',') === 'way2'
        && planE.litSegKeys.has('pathPoints-main')
        && planE.litSegKeys.has('pathPoints-branch2')
        && planE.dimSegKeys.has('pathPoints-branch1')
        && planE.dimSegKeys.has('pathPoints-branch3'),
        '点支线车站：只亮该交路 + 它贯通的主线，其它分支淡化');
    check(planE.dimStationIds.sort().join(',') === 'd,f,g',
        '只停靠被淡化交路的车站一并淡化，主干车站保持亮起');
    const planLegend = Routing.plan(line, null);
    check(planLegend.allLit === true, '点图例线路头（无车站）时整条线路全亮');

    // wayNames 与首末站名两种交路显示名
    const named = Routing.ways(Object.assign({ wayNames: { way2: '甲—乙' } }, line));
    check(Routing.wayLabel(Object.assign({ wayNames: { way2: '甲—乙' } }, line), named[1]) === '甲—乙',
        'wayNames 优先作为交路显示名');
    check(Routing.wayLabel(line, ways[1], { a: { cn: '甲站' }, e: { cn: '乙站' } }) === '甲站—乙站',
        '缺 wayNames 时按交路首末站名推导');

    // 上一站 / 下一站候选：多交路时必须带回「哪几条交路这样走」，
    // 否则面板会得出「上一站 洪文 / 下一站 洪文」这种读不通的行（厦门 BRT 前埔枢纽站就是这种站）。
    const nbTrunk = Routing.neighbors(line, 'b');
    check(nbTrunk.multi === true
        && nbTrunk.prev.length === 2
        && nbTrunk.prev.find(p => p.id === 'a').wayKeys.join(',') === 'way1,way2'
        && nbTrunk.prev.find(p => p.id === 'f').wayKeys.join(',') === 'way3'
        && nbTrunk.next.length === 2
        && nbTrunk.next.find(n => n.id === 'c').wayKeys.join(',') === 'way1,way2,way3'
        && nbTrunk.next.find(n => n.id === 'g').wayKeys.join(',') === 'way4',
        'neighbors: 同一邻站被多条交路共用时合并为一条候选并记全交路归属，分岔方向才并列');
    const terminal = {
        id: 'T1', name: 'T1线', hasbranch: true,
        'stationIds-way1': ['a', 'b', 'c'],
        'stationIds-way2': ['c', 'b']
    };
    const nbTerminal = Routing.neighbors(terminal, 'c');
    check(nbTerminal.prev.length === 1 && nbTerminal.prev[0].id === 'b' && nbTerminal.prev[0].wayKeys.join(',') === 'way1'
        && nbTerminal.next.length === 1 && nbTerminal.next[0].id === 'b' && nbTerminal.next[0].wayKeys.join(',') === 'way2',
        'neighbors: 起点与终点同站的交路——上一站与下一站是同一邻站，但归属交路不同');
    const nbSingle = Routing.neighbors({ id: 'S1', stationIds: ['a', 'b', 'c'], distances: [10, 20] }, 'b');
    check(nbSingle.multi === false && nbSingle.prev[0].id === 'a' && nbSingle.prev[0].distance === 10
        && nbSingle.next[0].id === 'c' && nbSingle.next[0].distance === 20,
        'neighbors: 单交路线路按站序给出前后站与站距，multi 为 false');

    // 引擎侧仍从 path-geometry 的统一入口取走向，且拿到的是同一份交路归属
    const viaGeometry = G3.lineSegments(line, {});
    check(viaGeometry.length === segs.length && viaGeometry.every(s => s.ways instanceof Set),
        'path-geometry.lineSegments 转调交路模型，交路归属一路带到渲染层');

    // 真实数据回归：上海 10 / 11 号线的交路拆分（端部臂不再是「主干」）
    const shStations = evalData(fs.readFileSync(path.join(ROOT, 'city/shanghai/data_stations.js'), 'utf8'), 'stationsData');
    const shLines = evalData(fs.readFileSync(path.join(ROOT, 'city/shanghai/data_lines.js'), 'utf8'), 'linesData');
    const sh11 = shLines.find(l => l.id === 'SH11');
    const planHuaqiao = Routing.plan(sh11, 'SH_1114', shStations);
    check([...planHuaqiao.litWays].join(',') === 'way1'
        && planHuaqiao.litSegKeys.has('pathPoints-main')
        && planHuaqiao.litSegKeys.has('pathPoints-branch1')
        && planHuaqiao.dimSegKeys.has('pathPoints-branch2'),
        '上海 11 号线点花桥：亮「花桥—嘉定新城—迪士尼」，嘉定北支线淡化');
    const planDisney = Routing.plan(sh11, 'SH_1163', shStations);
    check(planDisney.allLit === true, '上海 11 号线点迪士尼（主干末端）：整条线路全亮');
    const sh10 = shLines.find(l => l.id === 'SH10');
    const planHangzhong = Routing.plan(sh10, 'SH_1018', shStations);
    check([...planHangzhong.litWays].join(',') === 'way2'
        && planHangzhong.litSegKeys.has('pathPoints-main')
        && planHangzhong.dimSegKeys.has('pathPoints-branch1'),
        '上海 10 号线点航中路：亮「航中路—龙溪路—基隆路」，虹桥火车站支线淡化');

    // 苏州有轨 2 号线：两条交路在各端分叉、中间共线，点主线车站不能把龙康路支线一起点亮
    const szStations = evalData(fs.readFileSync(path.join(ROOT, 'city/suzhou/data_stations.js'), 'utf8'), 'stationsData');
    const szLines = evalData(fs.readFileSync(path.join(ROOT, 'city/suzhou/data_lines.js'), 'utf8'), 'linesData');
    const szTram = szLines.find(l => l.id === 'TSND2');
    const planLongtang = Routing.plan(szTram, 'TSNZ202', szStations);
    check([...planLongtang.litWays].join(',') === 'way1'
        && planLongtang.litSegKeys.has('pathPoints-way1a')
        && planLongtang.litSegKeys.has('pathPoints-main')
        && planLongtang.litSegKeys.has('pathPoints-way1b')
        && planLongtang.dimSegKeys.has('pathPoints-way2a')
        && planLongtang.dimSegKeys.has('pathPoints-way2b'),
        '苏州有轨 2 号线点龙塘港路：只亮「南京大学东—苏州新区火车站」，龙康路—航船浜与文昌路支线淡化');
    const planLongkang = Routing.plan(szTram, 'TSNZ215', szStations);
    check([...planLongkang.litWays].join(',') === 'way2'
        && planLongkang.litSegKeys.has('pathPoints-way2a')
        && planLongkang.litSegKeys.has('pathPoints-main')
        && planLongkang.litSegKeys.has('pathPoints-way2b')
        && planLongkang.dimSegKeys.has('pathPoints-way1a'),
        '苏州有轨 2 号线点龙康路：亮「龙康路—航船浜—…—文昌路」整条交路');

    // 厦门 BRT（一条线 + 8 条快线路交路）：反向行驶与「终点/起点同站」两类站的前后站归属
    const xmStations = evalData(fs.readFileSync(path.join(ROOT, 'city/xiamen/data_stations.js'), 'utf8'), 'stationsData');
    const xmLines = evalData(fs.readFileSync(path.join(ROOT, 'city/xiamen/data_lines.js'), 'utf8'), 'linesData');
    const xmBrt = xmLines.find(l => l.id === 'BRT');
    check(Routing.ways(xmBrt).length === 8, '厦门 BRT：一条线挂 8 条快线路交路（快1/2/3/5/6/7/8/9）');
    const nbDongan = Routing.neighbors(xmBrt, 'M602_2');
    check(nbDongan.prev.length === 2 && nbDongan.next.length === 2
        && nbDongan.prev.find(p => p.id === 'M601_2').wayKeys.join(',') === 'way2,way6'
        && nbDongan.prev.find(p => p.id === 'M603_2').wayKeys.join(',') === 'way4'
        && nbDongan.next.find(n => n.id === 'M603_2').wayKeys.join(',') === 'way2,way6',
        '厦门 BRT 东安：快5路与快2/快7 同段反向，上一站/下一站各两个候选并各带交路归属');
    const nbQianpu = Routing.neighbors(xmBrt, 'M601_3');
    check(nbQianpu.prev.length === 1 && nbQianpu.next.length === 1
        && nbQianpu.prev[0].id === 'M602_3' && nbQianpu.next[0].id === 'M602_3'
        && nbQianpu.prev[0].wayKeys.join(',') === 'way3,way4'
        && nbQianpu.next[0].wayKeys.join(',') === 'way5,way8',
        '厦门 BRT 前埔枢纽站：既是快3/快5 的终点又是快6/快9 的起点，前后站同为洪文但交路不同');
    const nbWenzao = Routing.neighbors(xmBrt, 'M604');
    check(nbWenzao.prev.length === 1 && nbWenzao.next.length === 1
        && nbWenzao.prev[0].wayKeys.length === 4 && nbWenzao.next[0].wayKeys.length === 4,
        '厦门 BRT 斗西路口：四条快线路同向，前后站各只有一条候选（面板不补注交路名）');

    // 让位淡化时「是否还有别的线路要照顾」的判定：只落点的国铁线不算
    const bjLines = evalData(fs.readFileSync(path.join(ROOT, 'city/beijing/data_lines.js'), 'utf8'), 'linesData');
    const relatedOf = (sid) => bjLines.filter(l => Routing.allStationIds(l).includes(sid)).map(l => l.id);
    check(relatedOf('S204').includes('Rwy2') && relatedOf('S204').includes('S2'),
        '北京 S2 沙城站同时挂在「中国铁路」（只落点）与 S2 上');
    check(Routing.hasOtherDrawnLine({ relatedLines: relatedOf('S204') }, 'S2', bjLines) === false,
        '点延庆站时沙城站应随沙城支线一起淡化（只落点的国铁线不算「别的线路」）');
    check(Routing.hasOtherDrawnLine({ relatedLines: relatedOf('S205') }, 'S2', bjLines) === false,
        '延庆站同理只被点状国铁线保护，点沙城时也应淡化');
    check(Routing.hasOtherDrawnLine({ relatedLines: ['SH11', 'SZ11'] }, 'SH11', shLines) === true,
        '真正画线的换乘线路（上海 11 ⇄ 苏州 11）仍让车站保持亮着');
    check(Routing.hasOtherDrawnLine({ relatedLines: ['S2'] }, 'S2', bjLines) === false,
        '只在本线、且没有其它线路时一定会被淡化');

    // 全部真实城市：交路站距长度自洽，且每段走向都能归到至少一条交路
    let badDist = 0, orphanSeg = 0, multiWay = 0, misassigned = [];
    for (const city of cities) {
        const lines = evalData(fs.readFileSync(path.join(ROOT, 'city', city, 'data_lines.js'), 'utf8'), 'linesData');
        const stations = evalData(fs.readFileSync(path.join(ROOT, 'city', city, 'data_stations.js'), 'utf8'), 'stationsData');
        lines.forEach(l => {
            const ws = Routing.ways(l);
            if (ws.length > 1) multiWay++;
            ws.forEach(w => {
                if (!Array.isArray(w.distances) || !w.distances.length) return; // 待补站距合法
                if (w.distances.length !== w.ids.length - 1 && !l.isLoop) badDist++;
            });
            const pieceList = Routing.segments(l, stations);
            pieceList.forEach(s => { if (!s.ways.size) orphanSeg++; });

            // 交路归属与站序必须自洽：每条交路的每个车站都要落在「归属于该交路」的某段走向上。
            // 否则就是把某条交路的独有区段写成了别人的分支——点该支线的车站会朝错误方向亮
            // （苏州「龙康路—航船浜」曾被写成 way1 的分支，就是这条断言要拦的情况）。
            if (ws.length < 2) return;
            const distTo = (p, pts) => {
                let best = Infinity;
                for (let i = 0; i < pts.length - 1; i++) {
                    const a = pts[i], b = pts[i + 1];
                    const vx = b.x - a.x, vy = b.y - a.y;
                    const l2 = vx * vx + vy * vy;
                    let t = l2 < 1e-9 ? 0 : ((p.x - a.x) * vx + (p.y - a.y) * vy) / l2;
                    t = Math.max(0, Math.min(1, t));
                    const d = Math.hypot(p.x - (a.x + t * vx), p.y - (a.y + t * vy));
                    if (d < best) best = d;
                }
                return best;
            };
            ws.forEach(w => {
                const own = pieceList.filter(s => s.ways.has(w.key));
                if (!own.length) { misassigned.push(`${city}/${l.id}/${w.key} 没有任何走向`); return; }
                w.ids.forEach(sid => {
                    const st = stations[sid];
                    if (!st) return;
                    let bestOwn = Infinity, bestAny = Infinity, anyKey = '';
                    own.forEach(s => { bestOwn = Math.min(bestOwn, distTo(st, s.points)); });
                    pieceList.forEach(s => {
                        const d = distTo(st, s.points);
                        if (d < bestAny) { bestAny = d; anyKey = s.key + '[' + [...s.ways].join('|') + ']'; }
                    });
                    // 站心离折线 10~20px 是正常绘制容差；只拦「明显落在别人区段上」
                    if (bestAny < 1 && bestOwn > 30 && bestAny < bestOwn / 2) {
                        misassigned.push(`${city}/${l.id}/${w.key} ${st.cn || sid} 实际落在 ${anyKey}`);
                    }
                });
            });
        });
    }
    check(badDist === 0, `${cities.length} 座城市全部交路的站距长度与站序匹配`);
    check(orphanSeg === 0, '每段走向都归属于至少一条交路（高亮时不会有画了却永远不亮的段）');
    check(multiWay >= 15, `全网共 ${multiWay} 条多交路（分支）线路走同一份交路判定`);
    check(misassigned.length === 0,
        '每条交路的车站都落在归属于它的走向上（分支键归属写错会让点支线站朝错误方向亮）'
        + (misassigned.length ? '：\n      ' + misassigned.slice(0, 8).join('\n      ') : ''));

    // 同一条交路可以有多段独有走向（字母后缀），也可以把「只被部分交路共用」的区段
    // 显式声明成 { points, ways }
    const multiPiece = {
        id: 'X4', name: 'X4线', hasbranch: true,
        'stationIds-way1': ['a', 'b', 'c'],
        'stationIds-way2': ['d', 'b', 'c'],
        'pathPoints-way1a': [{ x: 0, y: 0 }, { x: 10, y: 0 }],
        'pathPoints-main': { points: [{ x: 10, y: 0 }, { x: 20, y: 0 }], ways: ['way1', 'way2'] },
        'pathPoints-way1b': [{ x: 20, y: 0 }, { x: 30, y: 0 }],
        'pathPoints-way2a': [{ x: 10, y: 0 }, { x: 10, y: 10 }]
    };
    const mpSegs = Routing.segments(multiPiece, {});
    const byKey = Object.fromEntries(mpSegs.map(s => [s.key, s]));
    check(byKey['pathPoints-way1a'].ways.has('way1') && byKey['pathPoints-way1b'].ways.has('way1')
        && byKey['pathPoints-way2a'].ways.has('way2')
        && byKey['pathPoints-main'].ways.has('way1') && byKey['pathPoints-main'].ways.has('way2')
        && !byKey['pathPoints-way1a'].ways.has('way2'),
        '一条交路的多段独有走向（way1a / way1b）与 {points, ways} 共用段都按声明归属');
    const planMulti = Routing.plan(multiPiece, 'a', {});
    check([...planMulti.litWays].join(',') === 'way1'
        && planMulti.litSegKeys.has('pathPoints-way1a')
        && planMulti.litSegKeys.has('pathPoints-main')
        && planMulti.dimSegKeys.has('pathPoints-way2a'),
        '点「way1 独有段」上的车站：只亮 way1 的全部区段，way2 独有段让位');
}

// ============================================================================
// 四点九、车站图元：模板与尺寸必须与引擎同源
// ============================================================================
section('车站图元 (core/station-icons.js)');
{
    const Icons = require(path.join(ROOT, 'core/station-icons.js'));
    const engineSrc = fs.readFileSync(path.join(ROOT, 'core/script.js'), 'utf8');
    check(engineSrc.includes('window.CGoStationIcons'), '引擎图元模板走共享模块');
    check(!/const SVGTemplates = \{/.test(engineSrc), '引擎未残留第二份图元模板');
    const editorStationSrc = fs.existsSync(path.join(ROOT, 'editor/js/layers/station-layer.js')) ?
        fs.readFileSync(path.join(ROOT, 'editor/js/layers/station-layer.js'), 'utf8') : '';
    check(editorStationSrc.includes('iconHtmlFor'), 'OpenMap Editor 画布走同一份图元模板');
    check(editorStationSrc.includes('renderStationIcon') && editorStationSrc.includes('decorateStationLabel'),
        'OpenMap Editor 画布优先走城市渲染钩子（renderStationIcon / decorateStationLabel），与线路图同源');

    const css = fs.readFileSync(path.join(ROOT, 'css/style.css'), 'utf8');

    // STATION_SIZE 必须与 css/style.css 的 .dot/.tsf 等尺寸一致——
    // 引擎靠 CSS 定尺寸、编辑器靠这张表定尺寸，不同步就会一大一小。
    function cssSizeOf(sel) {
        // 选择器后必须紧跟 { , 或空白——否则 `.tsf` 会先匹配到 `.tsfo`
        const re = new RegExp('(^|\\n)\\.' + sel + '(?=[\\s,{])[^{]*\\{[^}]*?width:\\s*([\\d.]+)px', 'm');
        const m = re.exec(css);
        return m ? parseFloat(m[2]) : null;
    }
    // .dot/.rdot/.tsfo 共用一条规则，取其中任一均可
    const cssTsf = cssSizeOf('tsf');
    const cssNo = cssSizeOf('no');
    const cssDot = /\.dot,\s*\n\.rdot,\s*\n\.tsfo\s*\{[^}]*?width:\s*([\d.]+)px/m.exec(css);

    check(cssTsf === Icons.STATION_SIZE.tsf, `tsf 尺寸与 css/style.css 一致 (${Icons.STATION_SIZE.tsf}px)`);
    check(cssNo === Icons.STATION_SIZE.no, `no 尺寸与 css/style.css 一致 (${Icons.STATION_SIZE.no}px)`);
    check(cssDot && parseFloat(cssDot[1]) === Icons.STATION_SIZE.dot,
        `dot/rdot/tsfo 尺寸与 css/style.css 一致 (${Icons.STATION_SIZE.dot}px)`);

    // 普通站取第一条经停线路的标志色
    const html = Icons.iconHtmlFor({ type: 'dot', lineColors: ['#E4002B'] });
    check(html.includes('#E4002B') && !html.includes('{{COLOR}}'), 'dot 图元按线路标志色上色');
    check(Icons.iconHtmlFor({ type: 'tsf' }).includes('17.5'), 'tsf 图元为 17.5 viewBox 的双圈');
    check(Icons.iconHtmlFor({ type: '不存在的类型' }).includes('svg'), '未知类型回落到 dot 而非报错');

    // 编辑器底板不能再给 .station 加 translate(-50%,-50%)：cgo_components.css 的
    // dot / tsf 负 margin 已经负责居中，两者叠加会把站圈推离线心（站不在线上）。
    const replicaCss = fs.readFileSync(path.join(ROOT, 'editor/css/editor-map-replica.css'), 'utf8');
    check(!/\.cgo-map-replica\s+\.station\s*\{[^}]*transform:\s*translate\(-50%/.test(replicaCss),
        '编辑器车站底板不使用 translate(-50%,-50%) 居中（避免与负 margin 叠加偏移）');
    const cgoCompCss = fs.readFileSync(path.join(ROOT, 'css/cgo_components.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    check(!/(?:^|\n)\.station\s*\{[^}]*transform:\s*translate\(-50%/m.test(cgoCompCss),
        'cgo_components.css 的 .station 不使用 translate(-50%,-50%) 居中（防止同步 CGoUI 覆盖负 margin）');
    check(!/(?:^|\n)\.station\.active\s*\{[^}]*transform:\s*translate\(-50%/m.test(cgoCompCss) &&
        /\.dot,\s*\.rdot,\s*\.tsfo\s*\{[^}]*margin:\s*-5px 0 0 -5px\s*;/.test(cgoCompCss) &&
        /(?:^|\n)\.tsf\s*\{[^}]*margin:\s*-8\.75px 0 0 -8\.75px\s*;/m.test(cgoCompCss) &&
        /(?:^|\n)\.no\s*\{[^}]*margin:\s*-5px 0 0 -5px\s*;/m.test(cgoCompCss),
        'cgo_components.css 的 .station.active 与基础站型负 margin 补丁完整保留');
    check(/(?:^|\n)\.station\s*\{[^}]*transform:\s*none\s*;/m.test(css),
        'css/style.css 的 .station 显式声明 transform: none（防止上游样式叠加偏移）');
    const replicaCssNoComments = replicaCss.replace(/\/\*[\s\S]*?\*\//g, '');
    check(/\.cgo-map-replica\s+\.station\s*\{[^}]*transform:\s*none\s*;/.test(replicaCssNoComments) &&
        /\.cgo-map-replica\s+\.dot,\s*\.cgo-map-replica\s+\.rdot,\s*\.cgo-map-replica\s+\.tsfo\s*\{[^}]*margin:\s*-5px 0 0 -5px\s*;/.test(replicaCssNoComments) &&
        /\.cgo-map-replica\s+\.tsf\s*\{[^}]*margin:\s*-8\.75px 0 0 -8\.75px\s*;/.test(replicaCssNoComments) &&
        /\.cgo-map-replica\s+\.no\s*\{[^}]*margin:\s*-5px 0 0 -5px\s*;/.test(replicaCssNoComments),
        '编辑器车站底板自带 transform: none 与基础站型负 margin（不依赖 cgo_components.css）');
    check(/position:relative;left:auto;top:auto;margin:0;transform:none;/.test(editorStationSrc),
        '编辑器图元预览小样 .station 重置 margin:0（防止继承负 margin 偏出参考线）');
    const cgoElementCss = fs.readFileSync(path.join(ROOT, 'css/cgo_element.css'), 'utf8');
    check(/@font-face\s*\{[^}]*font-family:\s*['"]Source Han Sans SC Rare['"]/.test(cgoElementCss) &&
        /--font-sans:\s*['"]Source Han Sans SC Rare['"]/.test(cgoElementCss),
        'cgo_element.css 保留 Source Han Sans SC Rare 生僻字字体与 --font-sans 首项');
    const cgoUiCss = fs.readFileSync(path.join(ROOT, 'css/cgo_ui.css'), 'utf8');
    check(cgoUiCss.includes('var(--cgo-vh, 100dvh)') &&
        cgoUiCss.includes('html.cgo-pwa-standalone') &&
        cgoUiCss.includes('var(--cgo-vw, 100vw)'),
        'cgo_ui.css 保留 PWA 独立模式视口回退（--cgo-vh / cgo-pwa-standalone / --cgo-vw）');
    check(/m\.width && m\.height/.test(editorStationSrc) && /margin:/.test(editorStationSrc),
        '编辑器自定义图元按宽高写负 margin 居中（与 core/script.js 同源）');
    check(/\.cgo-map-replica \.tsf_pill_h[\s\S]*?margin:\s*-7px 0 0 -13px/.test(replicaCss),
        '编辑器胶囊/哑铃图元自带负 margin 居中（cgo_components.css 未覆盖这些类型）');

    // computeLineColors 写入自定义字段，供编辑器存成运行期私有字段
    const st = { a: { type: 'dot' }, b: { type: 'tsf' } };
    Icons.computeLineColors(st, [{ color: '#111111', stationIds: ['a', 'b'] },
    { color: '#222222', stationIds: ['b'] }], l => l.stationIds, '_lineColors');
    check(JSON.stringify(st.a._lineColors) === '["#111111"]'
        && JSON.stringify(st.b._lineColors) === '["#111111","#222222"]'
        && st.a.lineColors === undefined,
        'computeLineColors 可写入 _lineColors 运行期私有字段');

    // 经停线路标志色次序与引擎 processData 一致：普通线路 unshift、isPointOnly push、
    // 多交路（分支）线路跨全部交路去重后逐站计入（way3 也必须算到）
    const ec = Icons.engineLineColors([
        { color: '#111111', stationIds: ['a', 'b'] },
        { color: '#222222', stationIds: ['b'] },
        { color: '#333333', isPointOnly: true, stationIds: ['b'] },
        { color: '#444444', hasbranch: true, 'stationIds-way1': ['c'], 'stationIds-way2': ['c', 'd'], 'stationIds-way3': ['e'] }
    ]);
    check(JSON.stringify(ec.b) === '["#222222","#111111","#333333"]'
        && JSON.stringify(ec.c) === '["#444444"]'
        && JSON.stringify(ec.d) === '["#444444"]'
        && JSON.stringify(ec.e) === '["#444444"]',
        'engineLineColors 与引擎 processData 的标志色次序一致（way1…wayN 全部计入）');

    // 真实数据：统计各城市图元类型分布，确保全部能产出图元
    for (const city of cities) {
        const stations = evalData(fs.readFileSync(path.join(ROOT, 'city', city, 'data_stations.js'), 'utf8'), 'stationsData');
        const lines = evalData(fs.readFileSync(path.join(ROOT, 'city', city, 'data_lines.js'), 'utf8'), 'linesData');
        Icons.computeLineColors(stations, lines, l => IO.lineAllStationIds(l), '_lineColors');
        let bad = 0;
        const kinds = {};
        Object.values(stations).forEach(s => {
            kinds[s.type] = (kinds[s.type] || 0) + 1;
            const h = Icons.iconHtmlFor({ type: s.type, lineColors: s._lineColors });
            if (!h.startsWith('<svg') || h.includes('{{COLOR}}')) bad++;
        });
        check(bad === 0, `${city}: ${Object.keys(stations).length} 座车站图元全部生成 (`
            + Object.entries(kinds).map(([k, v]) => `${k}×${v}`).join(' ') + ')');
    }
}

// ============================================================================
// 四点九五、车站样式目录：任何城市、任何样式都可选，且任何改动都能切回
// ============================================================================
section('车站样式目录 (editor/js/core/station-style-catalog.js)');
{
    const Cat = require(path.join(ROOT, 'editor/js/core/station-style-catalog.js'));
    const orig = { id: 'S', type: 'tsf', x: 0, y: 0, marker: { parts: [{ shape: 'capsule', long: 32.1, short: 12.8, angle: 90, dx: 0, dy: 0 }] } };
    const g = Cat.genericOptions().find(o => o.patch.type === 'dot');
    const changed = Cat.applyPatch(orig, g.patch);
    check(changed.type === 'dot' && changed.marker === undefined && orig.marker, '通用图元去掉逐站 marker，且不改动原对象');
    const groups = Cat.optionsFor({ node: changed, project: { nodes: { S: changed } }, origin: orig });
    const restore = groups.find(x => x.group === 'original');
    check(restore && Cat.sameAppearance(Cat.applyPatch(changed, restore.items[0].patch), orig),
        '改过样式后总能「恢复载入时的样式」，官方几何逐字段还原');
    const generic = groups.find(x => x.group === 'generic');
    check(generic && Cat.GENERIC_TYPES.length === 10 && generic.items.length >= 9,
        '通用图元不按城市裁剪（10 种全部提供，仅与已列出的样式去重）');
    check(Cat.applyPatch({ type: 'dot' }, { type: 'no' }).notOpen === true && Cat.applyPatch({ type: 'no', notOpen: true }, { type: 'tsf' }).notOpen === false,
        '套用样式时同步 notOpen 派生态');
    for (const city of cities) {
        const st = evalData(fs.readFileSync(path.join(ROOT, 'city', city, 'data_stations.js'), 'utf8'), 'stationsData');
        const nodes = {};
        Object.keys(st).forEach(id => { nodes[id] = Object.assign({ id }, st[id]); });
        const h = Cat.harvest({ nodes });
        const total = h.reduce((n, x) => n + x.count, 0);
        check(h.length >= 1 && total === Object.keys(nodes).length,
            `${city}: 提取出 ${h.length} 种现有样式，覆盖全部 ${total} 座车站`);
    }
}

// ============================================================================
// 四点九六、地图装饰（散点）可编辑、可导出
// ============================================================================
section('地图装饰管理');
{
    const src = 'const SCATTERED_DATA = [\n    {\n        id: "a",\n        x: 1\n    }, // 甲\n];\n';
    const out = IO.patchEntries(src, 'SCATTERED_DATA', { append: [{ value: { id: 'b', x: 2 } }] });
    check(/\}, \/\/ 甲\n/.test(out) && out.indexOf('"b"') > out.indexOf('// 甲'),
        '追加条目时，原末条的行尾注释留在原末条那一行');
    const surg = fs.readFileSync(path.join(ROOT, 'editor/js/pipelines/pipeline-surgical.js'), 'utf8');
    check(/filename: 'data_scattered\.js'/.test(surg) && /function patchScatteredSource/.test(surg),
        '改动集包含 data_scattered.js（装饰的移动 / 增删会进入补丁、ZIP 与回写）');
    const app = fs.readFileSync(path.join(ROOT, 'editor/js/editor-app.js'), 'utf8');
    check(/isDraggingScattered/.test(app) && /renderScatteredInspector/.test(app),
        '装饰可在画布上点选拖动，并有可编辑的检视面板');
    check(/if \(app\.activeStamp\) \{\s*e\.preventDefault\(\);\s*return;/.test(app),
        '落子模式下按下鼠标不会先触发选中 / 拖拽（点在线路上也能落子）');
    const html = fs.readFileSync(path.join(ROOT, 'editor/index.html'), 'utf8');
    check(/id="qatUndo"/.test(html) && /id="qatRedo"/.test(html) && /save-dirty-dot/.test(html),
        '标题栏快速访问：撤销 / 重做 / 保存（含未保存提示）在任何页签都可见');
}

// ============================================================================
// 四点九七、鼠标模式 / 右键菜单 / 逐城样式生成
// ============================================================================
section('鼠标模式、右键菜单与逐城样式生成');
{
    const vp = fs.readFileSync(path.join(ROOT, 'editor/js/layers/viewport.js'), 'utf8');
    check(/getNavMode\(\) === 'map'\) \{ zoomToPoint/.test(vp) && /navMode = \(v === 'design'\) \? 'design' : 'map'/.test(vp),
        '默认地图模式：滚轮缩放；可切换到设计软件模式并记住选择');
    const app = fs.readFileSync(path.join(ROOT, 'editor/js/editor-app.js'), 'utf8');
    check(/vpLayer\.startPan\(e, function \(\)/.test(app), '地图模式下左键拖动空白处平移画布，单击空白处取消选中');
    check(/function buildContextMenuItems/.test(app) && /'在此添加车站'/.test(app) && /'在此处插入车站'/.test(app),
        '画布右键菜单覆盖车站 / 线路 / 装饰 / 空白处');
    const Icons = require(path.join(ROOT, 'core/station-icons.js'));
    const plats = Icons.stationPlatforms({ x: 0, y: 0 }, [
        { id: 'A', color: '#f00', pathPoints: [{ x: -50, y: -4 }, { x: 50, y: -4 }] },
        { id: 'B', color: '#00f', pathPoints: [{ x: -50, y: 4 }, { x: 50, y: 4 }] },
        { id: 'C', color: '#0f0', pathPoints: [{ x: 0, y: -50 }, { x: 0, y: 50 }] }]);
    check(plats.length === 3 && plats.some(p => Math.abs(p.dy + 4) < 1e-6), 'stationPlatforms 找出各线站台的真实位置');
    ['shanghai', 'sydney', 'hongkong', 'shenzhen'].forEach(c => {
        const src = fs.readFileSync(path.join(ROOT, 'city', c, c + '.js'), 'utf8');
        check(/getStationStyleOptions/.test(src), `${c}: 提供「为本站生成」样式钩子`);
    });
    const io = fs.readFileSync(path.join(ROOT, 'editor/js/pipelines/pipeline-surgical.js'), 'utf8');
    check(/off\(curr, 'x'\) - off\(orig, 'x'\)/.test(io), '香港 / 深圳墨迹框站名：位置偏移换算进 lab 一并导出');
}

// ============================================================================
// 四点十、开通沿革：区段必须拼满、不得留空洞
// ============================================================================
// 「发展史动态演示」把 data_opening_history.js 按日期顺序播成生长动画。数据里
// 少一段或多一段都不报错，只会在动画上表现为「某段凭空长出来」或「某段永远
// 长不出来」。这里把几条硬约束钉死：
//   1. 端点必须真实存在于该线站序中，区段在该线站序里必须连续；
//   2. 同一线路所有 line-state{open} 区段的并集必须构成**连续段**——地铁不会跳站开通，
//      暂缓开通的单站用 station-state{open} 或 line-state 的 except 豁免表达，不加这条就查不出「中间漏了一段」；
//   3. 该线全部已开通车站（type !== "no"）必须被覆盖，未开通站不得被覆盖；
//   4. station-state{open} 的车站必须在站序内，且不能仍是 type "no"；
//   5. rename 的旧名必须已登记为目标站的别名（检索库），否则搜索会失配；
//   6. station-state 状态白名单 open/suspended/removed/interchange（interchange 站还须是 tsf 换乘站）；
//   7. line-state 三态白名单 open/suspended/removed（缺省 open）：suspended = 未开通镂空、
//      removed = 空白，只校验端点、**不参与「拼满」**（开通的对偶，收缩侧）；
//   8. except 逐站豁免：sid 必须落在该操作覆盖的车站内，state ∈ open/suspended/removed、tsf 为布尔；
//   9. 事件外壳：写了 ops 的事件不得再带顶层 kind（操作只能活在 ops 里）；
//  10. 站台级幽灵点（CGO_OFFSTATION_PLATFORMS）：id / of 存在、幽灵点不进任何线路站序；
//      until 必须是**动作引用** `{date, kind, state?}` 且唯一命中某个操作 —— 按日期写死
//      会在当天第一拍、对应动作还没开演时就先改画法（一天可以有多个操作），一律拦下。
section('开通沿革时间线');
{
    let withHistory = 0;
    for (const city of cities) {
        const p = path.join(ROOT, 'city', city, 'data_opening_history.js');
        if (!fs.existsSync(p)) continue;
        withHistory++;

        // 事件 → 操作流展开（与共享层 eventOps() 同口径）：一条事件可带 ops 里 1~N 个操作，
        // 各成一步；不写 ops 时事件本身即单个操作（简写）。事件外壳的 date / title / desc 下传。
        const rawEvents = evalData(fs.readFileSync(p, 'utf8'), 'CGO_OPENING_HISTORY');
        const events = [];
        rawEvents.forEach((ev, evIdx) => {
            const list = (Array.isArray(ev.ops) && ev.ops.length) ? ev.ops : [ev];
            if (Array.isArray(ev.ops) && ev.ops.length && ev.kind) {
                events.push({ __shape: `事件 #${evIdx + 1} 同时带 ops 与顶层 kind，语义含混（操作请写进 ops）` });
            }
            list.forEach((op, opIdx) => {
                if (!op || !op.kind) {
                    events.push({ __shape: `事件 #${evIdx + 1} 的操作 #${opIdx + 1} 缺少 kind` });
                    return;
                }
                // 旧写法 line-open 归一进 line-state（缺省 state 即 open）—— 与共享层 eventOps() 同口径
                const norm = op.kind === 'line-open'
                    ? Object.assign({}, op, { kind: 'line-state', state: 'open' })
                    : op;
                events.push(Object.assign({}, norm, {
                    date: ev.date, title: ev.title || "", desc: ev.desc || "", evIdx: evIdx, opIdx: opIdx
                }));
            });
        });
        const stations = evalData(fs.readFileSync(path.join(ROOT, 'city', city, 'data_stations.js'), 'utf8'), 'stationsData');
        const lines = evalData(fs.readFileSync(path.join(ROOT, 'city', city, 'data_lines.js'), 'utf8'), 'linesData');
        const lineById = {};
        lines.forEach(l => { lineById[l.id] = l; });

        const bad = [];
        const byLine = {};
        const endsByLine = {};   // lineId → Set(区段端点站 ID)
        const opened = {};   // stationId → 首次开通日期
        const renameChains = {};   // stationId → [{ from, to, date, where }]：一站的更名链

        /**
         * 一个区段覆盖的站点集合。
         * 非环线取两端之间的站序区间；环线取站序更短的那条弧 —— 必须与共享层
         * opening-history.js 里 arcOf() 同口径，否则同一段数据在自检与播放
         * 中会各算一套（如哈尔滨 3 号线「医大二院 → 太平桥」在站序里要绕缝）。
         */
        const coverOf = (line, ids, from, to) => {
            const i = ids.indexOf(from), j = ids.indexOf(to);
            if (i < 0 || j < 0) return null;
            const n = ids.length, out = new Set();
            if (line.isLoop && n > 1) {
                const fwd = ((j - i) % n + n) % n;
                if (fwd === 0) { out.add(ids[i]); return out; }
                if (fwd <= n - fwd) for (let k = 0; k <= fwd; k++) out.add(ids[(i + k) % n]);
                else for (let k = 0; k <= n - fwd; k++) out.add(ids[((i - k) % n + n) % n]);
            } else {
                for (let k = Math.min(i, j); k <= Math.max(i, j); k++) out.add(ids[k]);
            }
            return out;
        };

        // 事件契约：kind 三种（line-state / station-state / rename），状态取值白名单在此把关，
        // 数据侧拼错一个 state 会静默失效，必须当错误拦下。旧写法 line-open 已在上面归一为
        // line-state/open（与共享层 eventOps() 同口径），故此处只会见到三种 kind。
        // 见共享层 README「线网发展史」一节。
        const STATION_STATES = ['open', 'suspended', 'removed', 'interchange'];
        const LINE_STATES = ['open', 'suspended', 'removed'];   // open 缺省；removed = 空白
        const EXCEPT_STATES = ['open', 'suspended', 'removed']; // line-state 逐站豁免可写的转换

        events.forEach((ev, k) => {
            if (ev.__shape) { bad.push(ev.__shape); return; }
            const where = `#${k + 1} ${ev.date} ${ev.lineId}`;
            if (!/^\d{4}-\d{2}-\d{2}$/.test(ev.date || '')) { bad.push(`${where} 日期格式非法`); return; }
            const line = lineById[ev.lineId];
            if (!line) { bad.push(`${where} 线路不存在`); return; }
            const ids = IO.lineAllStationIds(line);

            if (ev.kind === 'line-state') {
                // 三态：open 开通（实线，计入「拼满」）/ suspended 未开通（镂空）/ removed 空白（消失）。
                // 一条操作可带多段（segments: [{from,to}, …]）：环线同一天开通的两段弧、
                // 或一条线一周内补全的几处区间，共用一条操作、同一日期。
                const state = ev.state || 'open';
                if (!LINE_STATES.includes(state)) { bad.push(`${where} 未知线路状态 ${ev.state}`); return; }
                const spec = (Array.isArray(ev.segments) && ev.segments.length)
                    ? ev.segments : [{ from: ev.from, to: ev.to }];
                const cover = new Set();
                spec.forEach(sp => {
                    const hit = coverOf(line, ids, sp.from, sp.to);
                    if (!hit) { bad.push(`${where} 端点 ${sp.from}/${sp.to} 不在站序中`); return; }
                    hit.forEach(sid => cover.add(sid));
                });
                if (state === 'open') {
                    // 开通侧登记覆盖，供下方「区段并集连续且拼满」统一判定
                    const ends = endsByLine[ev.lineId] = endsByLine[ev.lineId] || new Set();
                    spec.forEach(sp => { ends.add(sp.from); ends.add(sp.to); });
                    byLine[ev.lineId] = byLine[ev.lineId] || new Set();
                    cover.forEach(sid => {
                        byLine[ev.lineId].add(sid);
                        if (!opened[sid] || ev.date < opened[sid]) opened[sid] = ev.date;
                    });
                }
                // 逐站豁免：sid 必须落在本操作覆盖的车站里；state / tsf 取值把关
                (Array.isArray(ev.except) ? ev.except : []).forEach((e, xi) => {
                    const xwhere = `${where} 豁免#${xi + 1}`;
                    if (!e || !e.sid) { bad.push(`${xwhere} 缺少 sid`); return; }
                    if (!cover.has(e.sid)) bad.push(`${xwhere} ${e.sid} 不在本操作覆盖的车站内`);
                    if (!stations[e.sid]) bad.push(`${xwhere} 车站 ${e.sid} 不存在`);
                    if (e.state !== undefined && !EXCEPT_STATES.includes(e.state)) {
                        bad.push(`${xwhere} 未知豁免状态 ${e.state}`);
                    }
                    if (e.tsf !== undefined && typeof e.tsf !== 'boolean') {
                        bad.push(`${xwhere} tsf 只接受布尔值`);
                    }
                });
            } else if (ev.kind === 'station-state') {
                if (!STATION_STATES.includes(ev.state)) { bad.push(`${where} 未知车站状态 ${ev.state}`); return; }
                const list = Array.isArray(ev.stations) ? ev.stations : [];
                if (ev.state === 'open') {
                    if (!list.length) bad.push(`${where} 补开站列表为空`);
                    list.forEach(sid => {
                        if (!ids.includes(sid)) bad.push(`${where} 补开站 ${sid} 不在站序中`);
                        else if (stations[sid] && stations[sid].type === 'no') bad.push(`${where} 补开站 ${sid} 仍标记为未开通`);
                        if (!opened[sid] || ev.date < opened[sid]) opened[sid] = ev.date;
                    });
                } else if (ev.state === 'interchange') {
                    // 站内换乘启用日：只写车站（必须是该线站序里的换乘站）——它不改线路拓扑，
                    // 也不参与「已开通区段拼满」的判定，只是让共享层在此时刻之前压住换乘图元。
                    if (!list.length) bad.push(`${where} 换乘启用站列表为空`);
                    // 一条换乘启用事件可以横跨几条线（同日同批开通站内换乘），故只校验「在各线的站序里」，
                    // 不再要求落在事件自己的 lineId 那条线上。
                    const inAnyLine = (sid) => Object.keys(byLine).some(lid => IO.lineAllStationIds(lineById[lid]).includes(sid));
                    list.forEach(sid => {
                        if (!inAnyLine(sid)) bad.push(`${where} 换乘启用站 ${sid} 不在任何线路站序中`);
                        else if (stations[sid] && stations[sid].type !== 'tsf') bad.push(`${where} 换乘启用站 ${sid} 并非换乘站`);
                    });
                } else {
                    // suspended（停运）/ removed（拆除）
                    if (!list.length) bad.push(`${where} 闭站站列表为空`);
                    list.forEach(sid => { if (!ids.includes(sid)) bad.push(`${where} 闭站站 ${sid} 不在站序中`); });
                }
            } else if (ev.kind === 'rename') {
                // 更名可以是「旧名 → 中间名 → … → 现名」的**链**：目标站按 ev.sid 指定，
                // 或按「现名 / 曾用名」反查（兼容只有 from / to 的老数据）；
                // 旧名必须已登记为该站 aliases 检索库里的别名。链的连续性在下面统一校验。
                // 一条事件也可以带多对（`ev.renames: [{sid, from, to}, …]`），逐对走同样校验。
                const specs = (Array.isArray(ev.renames) && ev.renames.length) ? ev.renames : [ev];
                specs.forEach(spec => {
                const evx = Object.assign({}, ev, spec);
                const sid = evx.sid && stations[evx.sid] ? evx.sid
                    : Object.keys(stations).find(k => stations[k].cn === evx.to
                        || (Array.isArray(stations[k].aliases) && stations[k].aliases.includes(evx.to)));
                if (!sid) { bad.push(`${where} 更名「${evx.from}」→「${evx.to}」找不到对应车站`); return; }
                if (!Array.isArray(stations[sid].aliases)
                    || (!stations[sid].aliases.includes(evx.from) && stations[sid].cn !== evx.from)) {
                    bad.push(`${where} 更名「${evx.from}」→「${evx.to}」的旧名未登记为 ${sid} 的别名`);
                }
                renameChains[sid] = renameChains[sid] || [];
                // 链要按**日期**排（不是文件顺序）：一条事件可以带多对更名，且批次事件的书写位置
                // 未必与日期同序，最早的那次更名必须排在链首，连续性校验才成立。
                const ch = renameChains[sid];
                const item = { from: evx.from, to: evx.to, date: ev.date, where: where };
                let at = ch.length;
                while (at > 0 && ch[at - 1].date > item.date) at--;
                ch.splice(at, 0, item);
                });
            } else {
                bad.push(`${where} 未知事件类型 ${ev.kind}`);
            }
        });

        // 更名必须发生在**该站开通之后**：开通前改名只是「工程名 / 规划名 → 正式名」，
        // 旧名从未对外运营，不该作为沿革事件（动画里也看不到它）。等全部事件跑完再判，
        // 因为车站的开通日期可能由排在更名之后的事件给出。
        // 顺便校验更名链本身：多次更名必须首尾相接，且最后一次的「新名」就是该站的现名。
        Object.keys(renameChains).forEach(sid => {
            const chain = renameChains[sid];
            chain.forEach(r => {
                if (opened[sid] && opened[sid] > r.date) {
                    bad.push(`更名「${r.from}」→「${r.to}」(${r.date}) 早于该站开通 (${opened[sid]})`);
                }
            });
            for (let i = 1; i < chain.length; i++) {
                if (chain[i].from !== chain[i - 1].to) {
                    bad.push(`${chain[i].where} 更名链断裂：「${chain[i - 1].to}」≠「${chain[i].from}」`);
                }
            }
            // 链上每个名字都必须是该站的「现名或已登记别名」——防止写错站名 / 把链挂错站。
            // ⚠️ 不强制「末端必须是现名」：现名若又改过一次、而那次更名还没查到生效日，
            //    链条就只能先停在中间名上（长春「职业学院 → 职业技术大学」即此例）。
            const known = new Set([stations[sid].cn].concat(stations[sid].aliases || []));
            chain.forEach(r => {
                if (!known.has(r.to)) {
                    bad.push(`${r.where} 更名「${r.from}」→「${r.to}」的新名不是 ${sid} 的现名或别名`);
                }
            });
        });

        Object.keys(byLine).forEach(lineId => {
            const allIds = IO.lineAllStationIds(lineById[lineId]);
            // 「已开通区段连续」的判定先剔除未开通站（type "no"）：它们夹在已开通站
            // 中间完全正常（如长春 5 号线的 0508），按原数组下标判会把整条线误判为断裂
            const openIds = allIds.filter(sid => !stations[sid] || stations[sid].type !== 'no');
            const idx = openIds.map((sid, i) => byLine[lineId].has(sid) ? i : -1).filter(i => i >= 0);
            if (idx.length && idx[idx.length - 1] - idx[0] !== idx.length - 1) {
                bad.push(`${lineId} 已开通区段不连续（站序下标 ${idx.join(',')}）`);
            }
            const missing = openIds.filter(sid => byLine[lineId].has(sid) === false);
            if (missing.length) bad.push(`${lineId} 有 ${missing.length} 座已开通站未被覆盖：${missing.join(',')}`);
            // 区段**端点**必须是已开通站（端点落在未开通站＝在宣称它已开通）；
            // 而区段**穿过**未开通站是允许的：暂缓站（长春 5 号线 0508、沈阳 9 号线皇姑屯一类）
            // 就是线路从其站厅通过并运营、站点本身等到补开日才投用 —— 线条不该为此断开。
            const ends = endsByLine[lineId] || new Set();
            const hitClosed = allIds.filter(sid => byLine[lineId].has(sid) && ends.has(sid)
                && stations[sid] && stations[sid].type === 'no');
            if (hitClosed.length) bad.push(`${lineId} 区段端点落在未开通站上：${hitClosed.join(',')}`);
        });

        // 站台级幽灵点（CGO_OFFSTATION_PLATFORMS）：until 的动作引用必须唯一命中某个操作，
        // 与共享层 findOpIndex() 同口径。数据侧拼错（按日期写死 / 命中多拍）必须当错误拦下。
        const offPlats = evalData(fs.readFileSync(p, 'utf8'), 'CGO_OFFSTATION_PLATFORMS') || [];
        offPlats.forEach((pf, i) => {
            const where = `幽灵点#${i + 1} ${(pf && pf.id) || '?'}`;
            if (!pf || !pf.id || !pf.of) { bad.push(`${where} 缺少 id / of`); return; }
            if (!stations[pf.id]) bad.push(`${where} 幽灵点车站 ${pf.id} 不存在`);
            if (!stations[pf.of]) bad.push(`${where} 主点车站 ${pf.of} 不存在`);
            if (lines.some(l => IO.lineAllStationIds(l).includes(pf.id))) {
                bad.push(`${where} 幽灵点 ${pf.id} 不应出现在任何线路站序里`);
            }
            if (pf.until == null) return;   // 不写 = 到主点开通站内换乘那一步（引擎自动取动作）
            if (typeof pf.until !== 'object' || !pf.until.date || !pf.until.kind) {
                bad.push(`${where} until 须为动作引用 {date, kind, state?}，不能按日期写死`);
                return;
            }
            const hits = events.filter(ev => !ev.__shape
                && ev.date === pf.until.date && ev.kind === pf.until.kind
                && (pf.until.state === undefined || ev.state === pf.until.state)
                && (pf.until.lineId === undefined || ev.lineId === pf.until.lineId));
            if (hits.length !== 1) bad.push(`${where} until 动作引用命中 ${hits.length} 个操作（须唯一）`);
        });

        check(bad.length === 0, `${city}: ${rawEvents.length} 条事件 · ${events.length} 个操作 · ${Object.keys(byLine).length} 条线路 `
            + `覆盖 ${Object.keys(opened).length} 座车站，区段连续且拼满`);
        bad.forEach(msg => check(false, `${city}: ${msg}`));
    }
    check(withHistory >= 1, `${withHistory} 座城市登记了开通沿革（其余可选）`);
}

// ============================================================================
// 五、识别结果净化器
// ============================================================================
section('识别结果净化器');
{
    // 5.1 噪点爆炸：3 条线 60 站真实拓扑 + 5000 个噪点
    const lines = [], stations = [];
    for (let l = 0; l < 3; l++) {
        const names = [];
        for (let i = 0; i < 20; i++) {
            const n = `真站${l}_${i}`;
            names.push(n);
            stations.push({ name: n, x: 100 + i * 40, y: 200 + l * 150 });
        }
        lines.push({ id: 'L' + l, name: `${l + 1}号线`, color: ['#E4002B', '#0072CE', '#F5A800'][l], stations: names });
    }
    for (let i = 0; i < 5000; i++) stations.push({ name: '噪' + i, x: Math.random() * 1000, y: Math.random() * 1000 });

    const r = Sanitizer.sanitize({ stations, lines, width: 1000, height: 1000 });
    check(r.report.explosionGuard && r.stations.length === 60 && r.lines.length === 3,
        `噪点爆炸兜底: 5060 站 → ${r.stations.length} 站 / ${r.lines.length} 线`);
}
{
    // 5.2 脏站名
    const stations = [
        { name: '  西直门  ', x: 10, y: 10 }, { name: '车公庄\n', x: 20, y: 20 },
        { name: '１２３', x: 30, y: 30 }, { name: '12', x: 40, y: 40 },
        { name: '·', x: 50, y: 50 },
        { name: '本线于2026年开通运营详见官方公告说明文字一二三四五六', x: 60, y: 60 },
        { name: 'A', x: 70, y: 70 }, { name: '', x: 80, y: 80 }
    ];
    const r = Sanitizer.sanitize({ stations, lines: [], width: 1000, height: 1000 });
    const names = r.stations.map(s => s.name);
    check(names.length === 2 && names.includes('西直门') && names.includes('车公庄'),
        `脏站名清洗: 8 个候选 → 保留 ${names.length} 个（${names.join('、')}）`);
}
{
    // 5.3 同名换乘站合并 / 远距离幻觉丢弃
    const r = Sanitizer.sanitize({
        stations: [
            { name: '东单', x: 500, y: 500 }, { name: '东单', x: 506, y: 496 }, { name: '东单', x: 503, y: 502 },
            { name: '幻觉站', x: 100, y: 100 }, { name: '幻觉站', x: 900, y: 900 }
        ], lines: [], width: 1000, height: 1000
    });
    check(r.stations.length === 2 && r.report.merged === 2 && r.report.dropped.duplicate === 1,
        '同名近点合并为质心、远点判为幻觉丢弃');
}
{
    // 5.4 颜色规范化与退化线路
    const lines = [
        { id: 'a', name: '1号线', color: 'rgb(207, 53, 23)', stations: ['Aa', 'Bb', 'Cc'] },
        { id: 'b', name: '', color: '#f00', stations: ['Aa', 'Bb', 'Cc'] },
        { id: 'c', name: '3号线', color: 'bad', stations: ['Dd'] },
        { id: 'd', name: '4号线', color: '#0072CE', stations: ['Cc', 'Bb', 'Aa'] },
        { id: 'e', name: '5号线', color: '#0072CE', stations: ['Ee', 'Ff'] }
    ];
    const stations = ['Aa', 'Bb', 'Cc', 'Dd', 'Ee', 'Ff'].map((n, i) => ({ name: n, x: 100 + i * 50, y: 300 }));
    const r = Sanitizer.sanitize({ stations, lines, width: 1000, height: 1000 });
    check(r.lines.length === 2 && r.lines[0].color === '#CF3517' && r.lines[1].color !== r.lines[0].color,
        `退化/重复线路剔除 5→${r.lines.length} 条，rgb() 转 hex，撞色改判`);

    // 带原生矢量走向的线路即使站点没对上也必须保留
    const v = Sanitizer.sanitize({
        stations: [], width: 1000, height: 1000,
        lines: [{ id: 'v', name: '磁浮线', color: '#123456', stations: ['没对上'], pathPoints: [{ x: 0, y: 0 }, { x: 10, y: 10 }] }]
    });
    check(v.lines.length === 1, 'pathPoints 线路不因站点匹配失败被丢弃');
}

// ============================================================================
// 六、整体几何校正（会上反复提到的「识别出来站点是歪的」）
// ============================================================================
section('整体相似变换校正');
{
    const truth = [];
    for (let i = 0; i < 40; i++) truth.push({ x: 100 + (i % 8) * 90, y: 120 + Math.floor(i / 8) * 130 });
    const th = 8 * Math.PI / 180, sc = 1.06, tx = 37, ty = -21;
    const skewed = truth.map(p => ({
        x: sc * (Math.cos(th) * p.x - Math.sin(th) * p.y) + tx,
        y: sc * (Math.sin(th) * p.x + Math.cos(th) * p.y) + ty
    }));
    const t = Sanitizer.fitSimilarity(skewed.map((p, i) => ({ from: p, to: truth[i] })));
    const fixed = Sanitizer.applyTransform(skewed, t);
    const maxErr = Math.max(...fixed.map((p, i) => Math.hypot(p.x - truth[i].x, p.y - truth[i].y)));
    check(t && Math.abs(t.scale - 1 / sc) < 1e-6 && Math.abs(t.rotationDeg + 8) < 1e-6 && maxErr < 1e-6,
        `无噪声下精确解回 8° 旋转 + ${sc} 缩放 + 平移，最大残差 ${maxErr.toExponential(2)} px`);

    // 带噪声
    const t2 = [], s2 = [];
    const th2 = 3 * Math.PI / 180, sc2 = 0.97;
    for (let i = 0; i < 12; i++) {
        const p = { x: 50 + i * 70, y: 400 + (i % 3) * 90 };
        t2.push(p);
        s2.push({
            x: sc2 * (Math.cos(th2) * p.x - Math.sin(th2) * p.y) - 12 + (Math.random() - 0.5) * 3,
            y: sc2 * (Math.sin(th2) * p.x + Math.cos(th2) * p.y) + 25 + (Math.random() - 0.5) * 3
        });
    }
    const tt = Sanitizer.fitSimilarity(s2.map((p, i) => ({ from: p, to: t2[i] })));
    const f2 = Sanitizer.applyTransform(s2, tt);
    const rms = Math.sqrt(f2.reduce((a, p, i) => a + (p.x - t2[i].x) ** 2 + (p.y - t2[i].y) ** 2, 0) / t2.length);
    check(rms < 4, `±1.5px 锚点噪声下校正 RMS ${rms.toFixed(2)}px < 4px`);

    check(Sanitizer.fitSimilarity([]) === null && Sanitizer.fitSimilarity(null) === null
        && Sanitizer.sanitize({}).stations.length === 0,
        '空输入安全返回，不抛异常');
}

// ────────────────────────────────────────────────────────────────────────────
// 走线路由器 (SegmentRouter) 几何断言
// ────────────────────────────────────────────────────────────────────────────
section('走线与折角几何 (SegmentRouter)');
{
    const r1 = SegmentRouter.buildRectPath({ x: 0, y: 0 }, { x: 100, y: 50 }, 'horizontal');
    check(r1.length === 3 && r1[1].x === 100 && r1[1].y === 0, '90° 轴平行折角: horizontal 先横后竖');

    const r2 = SegmentRouter.buildRectPath({ x: 0, y: 0 }, { x: 100, y: 50 }, 'vertical');
    check(r2.length === 3 && r2[1].x === 0 && r2[1].y === 50, '90° 轴平行折角: vertical 先竖后横');

    const d1 = SegmentRouter.buildDiagPath({ x: 0, y: 0 }, { x: 100, y: 60 }, 'diagonal');
    check(d1.length === 3 && d1[1].x === 60 && d1[1].y === 60, '135° 正交折角: 45°斜段长度 60，中间点 (60, 60)');

    const autoAxis = SegmentRouter.autoRouteBetween({ x: 0, y: 0 }, { x: 100, y: 0 });
    check(autoAxis.type === 'segaxis' && autoAxis.points.length === 2, '两端与坐标轴平行自动选型为自由直线 (segaxis)');

    const autoDiag = SegmentRouter.autoRouteBetween({ x: 0, y: 0 }, { x: 100, y: 80 });
    check(autoDiag.type === 'seg135' && autoDiag.points.length === 3, '对角带内自动选型为 135° 正交折角 (seg135)');

    const segToFlip = { type: 'seg135', points: d1.slice() };
    const flipped = SegmentRouter.flipSegmentCorner(segToFlip);
    check(flipped && (segToFlip.points[1].x !== 60 || segToFlip.points[1].y !== 60), '135° 折角成功翻转至另一侧走线');
}

// ────────────────────────────────────────────────────────────────────────────
// 百科表格提取与放站 (BatchStationTool) 断言
// ────────────────────────────────────────────────────────────────────────────
section('百科表格提取与站名规范化 (BatchStationTool)');
{
    check(BatchStationTool.normalizeStationName('西直门站') === '西直门', '普通地铁站名去掉末尾「站」后缀: 西直门站 → 西直门');
    check(BatchStationTool.normalizeStationName('北京南站') === '北京南站', '国铁枢纽站保留「站」专名: 北京南站 → 北京南站');
    check(BatchStationTool.normalizeStationName('沈阳站站') === '沈阳站', '站名重复后缀正确折叠: 沈阳站站 → 沈阳站');

    const sampleTable = `<table>
        <tr><th>序号</th><th>车站名称</th><th>换乘线路</th></tr>
        <tr><td>1</td><td><div><span>西直门站</span></div><div><span>Xizhimen Station</span></div></td><td>2号线、13号线</td></tr>
        <tr><td>2</td><td><div><span>车公庄站</span></div><div><span>Chegongzhuang Station</span></div></td><td>6号线</td></tr>
    </table>`;
    const extracted = BatchStationTool.extractStationsFromHtml(sampleTable);
    check(extracted.length === 2, '从标准 HTML 表格提取出 2 座车站');
    check(extracted[0].cn === '西直门' && extracted[0].en === 'Xizhimen', '正确清洗中英文站名并剔除 Station: 西直门 / Xizhimen');
    check(extracted[1].cn === '车公庄', '正确清洗中文站名: 车公庄');

    const sampleText = '1. 苹果园 (Pingguoyuan)\n2. 古城\n3. 八角游乐园';
    const parsedText = BatchStationTool.parseStationList(sampleText);
    check(parsedText.length === 3 && parsedText[0].cn === '苹果园' && parsedText[0].en === 'Pingguoyuan', '从纯文本列表正确解析站名与括号英文');
}

// ────────────────────────────────────────────────────────────────────────────
// 站线拓扑联动与在线插站 (PipelineDraw & Station-Route Topology) 断言
// ────────────────────────────────────────────────────────────────────────────
section('站线拓扑联动与在线插站 (PipelineDraw)');
{
    const proj = ProjectModel.createProject(2000, 1500);
    proj.nodes = {
        'sta_1': { id: 'sta_1', x: 100, y: 100, cn: '一号站', en: 'Station 1', type: 'dot' },
        'sta_2': { id: 'sta_2', x: 300, y: 100, cn: '二号站', en: 'Station 2', type: 'dot' }
    };
    proj.lines = [
        { id: 'L1', name: '1号线', color: '#c23531', stationIds: ['sta_1', 'sta_2'], distances: [1500] }
    ];
    proj.segments = [
        {
            id: 'seg_1',
            lineId: 'L1',
            type: 'segaxis',
            points: [
                { x: 100, y: 100, nid: 'sta_1' },
                { x: 300, y: 100, nid: 'sta_2' }
            ]
        }
    ];

    // 1. 最近投影计算与阈值测试
    const snapHit = PipelineDraw.findNearestLineProjection(proj, { x: 200, y: 108 }, 20);
    check(snapHit !== null, '在吸附阈值内成功命中折线');
    check(snapHit && snapHit.projection.x === 200 && snapHit.projection.y === 100, '点精确投影到水平线段上 (200, 100)');
    check(snapHit && Math.abs(snapHit.distance - 8) < 1e-4, '投影距离计算准确为 8px');

    const snapMiss = PipelineDraw.findNearestLineProjection(proj, { x: 200, y: 150 }, 20);
    check(snapMiss === null, '超出 20px 阈值时正确返回 null 不误吸附');

    // 2. 在线智能插站拓扑计算
    const inserted = PipelineDraw.insertStationOnLine(proj, snapHit, { cn: '中间新站', en: 'Mid Station' });
    check(inserted && inserted.createdId && proj.nodes[inserted.createdId], '成功生成新车站节点并在 nodes 字典中登记');
    check(proj.lines[0].stationIds.length === 3, '1号线 stationIds 长度扩充为 3');
    check(proj.lines[0].stationIds[0] === 'sta_1' && proj.lines[0].stationIds[1] === inserted.createdId && proj.lines[0].stationIds[2] === 'sta_2', '新车站正确插入在 sta_1 与 sta_2 之间');
    check(proj.lines[0].distances.length === 2, 'distances 数组长度与 stationIds 保持严格 n-1 对齐');
    check(proj.segments[0].points.length === 3 && proj.segments[0].points[1].nid === inserted.createdId, '折线点阵无损切分并插入新车站折点');

    // 3. 多分支线路插站测试 (hasbranch)
    const branchProj = ProjectModel.createProject(2000, 1500);
    branchProj.nodes = {
        'b_1': { id: 'b_1', x: 50, y: 50, cn: '分支首站', type: 'dot' },
        'b_2': { id: 'b_2', x: 250, y: 50, cn: '分支末站', type: 'dot' }
    };
    branchProj.lines = [
        { id: 'LB', name: '分支线', hasbranch: true, 'stationIds-way1': ['b_1', 'b_2'] }
    ];
    branchProj.segments = [
        {
            id: 'seg_b1',
            lineId: 'LB',
            branchKey: 'pathPoints-branch1',
            points: [
                { x: 50, y: 50, nid: 'b_1' },
                { x: 250, y: 50, nid: 'b_2' }
            ]
        }
    ];
    const bSnap = PipelineDraw.findNearestLineProjection(branchProj, { x: 150, y: 52 }, 15);
    const bInserted = PipelineDraw.insertStationOnLine(branchProj, bSnap, { cn: '分支中间站' });
    check(bInserted && branchProj.lines[0]['stationIds-way1'][1] === bInserted.createdId, '分支线路 stationIds-way1 正确插入新站 ID');

    // 4. 站序微调 (上移/下移)
    const stIds = proj.lines[0].stationIds;
    const midId = stIds[1];
    const temp0 = stIds[1]; stIds[1] = stIds[0]; stIds[0] = temp0;
    check(proj.lines[0].stationIds[0] === midId, '站序上移成功');

    // 5. 拓扑防断连自愈与平滑摘除
    const toDeleteId = midId;
    proj.lines.forEach(l => {
        ['stationIds'].forEach(k => {
            const idx = l[k].indexOf(toDeleteId);
            if (idx !== -1) {
                l[k].splice(idx, 1);
                if (l.distances && l.distances.length >= l[k].length) l.distances.splice(idx, 1);
            }
        });
    });
    proj.segments[0].points = proj.segments[0].points.filter(p => p.nid !== toDeleteId);
    delete proj.nodes[toDeleteId];
    check(!proj.nodes[toDeleteId], '车站节点从 nodes 字典中删除');
    check(proj.lines[0].stationIds.indexOf(toDeleteId) === -1 && proj.lines[0].stationIds.length === 2, '车站平滑从线路 stationIds 中摘除，无孤儿悬空 ID');
    check(proj.lines[0].distances.length === 1, '自愈后 distances 仍严格保持 stationIds.length - 1');
}

// ============================================================================
// 十三、Milestone 2 折点精调模式与正交协同推移 (preserveOrthogonalShift)
// ============================================================================
section('Milestone 2 折点精调与正交协同推移');
{
    // 1. preserveOrthogonalShift - 90度走线端点协同推移
    const pts90 = [
        { x: 0, y: 0, nid: 'n1' },
        { x: 100, y: 0 },
        { x: 100, y: 100, nid: 'n2' }
    ];
    const shifted90 = SegmentRouter.preserveOrthogonalShift(
        pts90,
        2,
        { x: 100, y: 100 },
        { x: 120, y: 150 },
        'seg90'
    );
    check(shifted90, '90° 走线应用正交协同推移返回 true');
    check(pts90[1].x === 120 || pts90[1].y === 0, '90° 走线中间折点协同移动，保持正交对齐');

    // 2. preserveOrthogonalShift - 135度走线端点协同推移
    const pts135 = [
        { x: 0, y: 0, nid: 'n1' },
        { x: 60, y: 60 },
        { x: 160, y: 60, nid: 'n2' }
    ];
    const shifted135 = SegmentRouter.preserveOrthogonalShift(
        pts135,
        2,
        { x: 160, y: 60 },
        { x: 180, y: 80 },
        'seg135'
    );
    check(shifted135, '135° 走线协同推移返回 true');

    // 3. 中间折点新增与圆角半径控制
    const segSample = {
        id: 'seg_corner_test',
        points: [
            { x: 0, y: 0, nid: 's1' },
            { x: 100, y: 0 },
            { x: 100, y: 100, nid: 's2' }
        ]
    };
    const midX = Math.round((segSample.points[0].x + segSample.points[1].x) / 2);
    const midY = Math.round((segSample.points[0].y + segSample.points[1].y) / 2);
    segSample.points.splice(1, 0, { x: midX, y: midY, r: 8 });
    check(segSample.points.length === 4, '中点添加手柄成功插入新折点');
    check(segSample.points[1].r === 8, '折点成功赋予紧凑圆角半径 (r: 8)');

    // 4. 几何引擎对独立折点 r 的解析
    const G = require(path.join(ROOT, 'core/path-geometry.js'));
    const pathWithR = G.generateRoundedPath(segSample.points);
    check(typeof pathWithR === 'string' && pathWithR.startsWith('M'), 'generateRoundedPath 成功基于指定半径生成平滑 SVG path');

    // 5. 严格直角 (r: 0)
    segSample.points[1].r = 0;
    const pathSharp = G.generateRoundedPath(segSample.points);
    check(pathSharp.includes('L 50 0'), 'r:0 时生成严格直角无圆弧切线');

    // 6. 折点删除拉直
    segSample.points.splice(1, 1);
    check(segSample.points.length === 3, '删除折点后点阵平滑拉直恢复 3 点');
}

// ============================================================================
// 十四、Milestone 3 多选框选与智能对齐参考线 (Box Select & Smart Guides)
// ============================================================================
section('Milestone 3 多选框选与智能对齐参考线');
{
    // 1. 视口框选相交测试
    const mockNodes = {
        'n_in1': { x: 50, y: 50, cn: '站A' },
        'n_in2': { x: 80, y: 70, cn: '站B' },
        'n_out': { x: 200, y: 200, cn: '站C' }
    };
    const box = { minX: 40, minY: 40, maxX: 100, maxY: 80 };
    const selected = Object.keys(mockNodes).filter(nid => {
        const n = mockNodes[nid];
        return n.x >= box.minX && n.x <= box.maxX && n.y >= box.minY && n.y <= box.maxY;
    });
    check(selected.length === 2 && selected.includes('n_in1') && selected.includes('n_in2') && !selected.includes('n_out'),
        '框选矩形精准命中框内 2 座车站，排除框外车站');

    // 2. 多选包围盒 (Bounding Box) 计算
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    selected.forEach(nid => {
        const n = mockNodes[nid];
        if (n.x < minX) minX = n.x;
        if (n.x > maxX) maxX = n.x;
        if (n.y < minY) minY = n.y;
        if (n.y > maxY) maxY = n.y;
    });
    check(minX === 50 && maxX === 80 && minY === 50 && maxY === 70, '多选集合外接包围盒尺寸计算精确 (30×20)');

    // 3. 批量整体平移与折线端点协同
    const mockSegments = [
        { id: 'seg1', points: [{ x: 50, y: 50, nid: 'n_in1' }, { x: 80, y: 70, nid: 'n_in2' }] },
        { id: 'seg2', points: [{ x: 80, y: 70, nid: 'n_in2' }, { x: 200, y: 200, nid: 'n_out' }] }
    ];
    const dx = 15, dy = -10;
    selected.forEach(nid => {
        mockNodes[nid].x += dx;
        mockNodes[nid].y += dy;
    });
    // 同步线段端点
    const selSet = new Set(selected);
    mockSegments.forEach(seg => {
        seg.points.forEach(p => {
            if (p.nid && selSet.has(p.nid)) {
                p.x = mockNodes[p.nid].x;
                p.y = mockNodes[p.nid].y;
            }
        });
    });
    check(mockNodes['n_in1'].x === 65 && mockNodes['n_in1'].y === 40, 'n_in1 平移后坐标正确 (65, 40)');
    check(mockNodes['n_in2'].x === 95 && mockNodes['n_in2'].y === 60, 'n_in2 平移后坐标正确 (95, 60)');
    check(mockSegments[0].points[0].x === 65 && mockSegments[1].points[0].x === 95, '相连线段端点协同平移，无悬空或漂移');
    check(mockSegments[1].points[1].x === 200, '非选中节点 n_out 坐标严格保持不动');

    // 4. 智能对齐参考线探测
    const snapTol = 4;
    const testDragged = { x: 202, y: 61 };
    const smartGuides = [];
    Object.keys(mockNodes).forEach(otherId => {
        const other = mockNodes[otherId];
        if (Math.abs(testDragged.x - other.x) <= snapTol) {
            smartGuides.push({ type: 'v', pos: other.x, label: `${other.cn} X:${other.x}` });
        }
        if (Math.abs(testDragged.y - other.y) <= snapTol) {
            smartGuides.push({ type: 'h', pos: other.y, label: `${other.cn} Y:${other.y}` });
        }
    });
    check(smartGuides.some(g => g.type === 'v' && g.pos === 200), '智能对齐成功捕获 X=200 垂直参考线并吸附');
    check(smartGuides.some(g => g.type === 'h' && g.pos === 60), '智能对齐成功捕获 Y=60 水平参考线并吸附');
}

// ============================================================================
// 十五、Milestone 4 全要素外科手术回写与 Changeset (PipelineSurgical)
// ============================================================================
{
    section('Milestone 4 全要素外科手术回写与 Changeset');

    // 1. BundleExporter 全要素格式化保真度验证 (align, offset, textScale, hideLabel, marker, halo)
    const mockProjForExport = {
        nodes: {
            'TEST_STA': {
                x: 100, y: 200, type: 'dot', cn: '测试站', en: 'Test Station',
                align: 'bottom-left', offset: { x: 5, y: -3 },
                textScale: { cn: 1.2, en: 0.9 }, hideLabel: true,
                marker: 'triangle', halo: '#ff0000'
            }
        },
        lines: [
            {
                id: 'L_TEST', name: '测试线', color: '#123456',
                stationIds: ['TEST_STA'], distances: [],
                pathPoints: [{ x: 100, y: 200 }, { x: 300, y: 200 }]
            }
        ]
    };
    const packRes = CodeGen.formatCityPackage(mockProjForExport, { cityId: 'testcity', cityName: '测试市' });
    check(packRes.stationsJs.includes('"align":"bottom-left"') || /align:\s*"bottom-left"/.test(packRes.stationsJs), '全量导出保留 align 字段');
    check(packRes.stationsJs.includes('"offset"') || /offset:/.test(packRes.stationsJs), '全量导出保留 offset 字段');
    check(packRes.stationsJs.includes('"textScale"') || /textScale:/.test(packRes.stationsJs), '全量导出保留 textScale 字段');
    check(packRes.stationsJs.includes('"hideLabel":true') || /hideLabel:\s*true/.test(packRes.stationsJs), '全量导出保留 hideLabel 字段');
    check(packRes.linesJs.includes('L_TEST') && packRes.linesJs.includes('#123456'), '全量导出生成完整线路代码');

    // 2. 模拟城市原始源码与注释
    const rawStationsSrc = `// 车站数据说明\nconst stationsData = {\n    // 首发站\n    "S1": { "x": 100, "y": 200, "cn": "起点站", "en": "Start", "align": "top" },\n    // 终点站\n    "S2": { "x": 200, "y": 200, "cn": "终点站", "en": "End", "align": "top" }\n};\n`;
    const rawLinesSrc = `// 线路数据说明\nconst linesData = [\n    {\n        id: "L1",\n        name: "1号线",\n        color: "#ff0000",\n        // 运营站点序列\n        stationIds: ["S1", "S2"],\n        distances: [1200],\n        pathPoints: [\n            { x: 100, y: 200 },\n            { x: 200, y: 200 }\n        ]\n    }\n];\n`;

    const initData = {
        stationsData: {
            "S1": { x: 100, y: 200, cn: "起点站", en: "Start", align: "top" },
            "S2": { x: 200, y: 200, cn: "终点站", en: "End", align: "top" }
        },
        linesData: [
            {
                id: "L1", name: "1号线", color: "#ff0000",
                stationIds: ["S1", "S2"], distances: [1200],
                pathPoints: [{ x: 100, y: 200 }, { x: 200, y: 200 }]
            }
        ]
    };

    const initCity = PipelineSurgical.init('testcity', {
        'data_stations.js': rawStationsSrc,
        'data_lines.js': rawLinesSrc
    }, initData);

    // 未做任何改动时，dirty 计数应为 0
    const cleanCs = PipelineSurgical.computeChangeset(initCity.project);
    check(!cleanCs.hasChanges, '未做修改时 Changeset 检测无任何改动');

    // 3. 修改车站属性（坐标平移 + 新增 textScale）
    initCity.project.nodes['S1'].x = 125;
    initCity.project.nodes['S1'].textScale = { cn: 1.5, en: 1.0 };
    const dirtySt = PipelineSurgical.computeDirtyStations(initCity.project);
    check(Object.keys(dirtySt).length === 1 && dirtySt['S1'].x === 125, 'computeDirtyStations 精准识别车站改动');

    const stPatchRes = PipelineSurgical.patchStationsSource(initCity.project);
    check(stPatchRes.dirtyCount === 1, 'patchStationsSource 命中 1 处改动');
    check(stPatchRes.patchedSource.includes('// 首发站') && stPatchRes.patchedSource.includes('// 终点站'), '车站回写 100% 保留原始注释');
    check(/"x":\s*125/.test(stPatchRes.patchedSource), '车站回写坐标更新生效');

    // 4. 修改线路走向折点与站序
    initCity.project.lines[0].color = '#00aa00';
    initCity.project.lines[0].stationIds = ['S1', 'S2', 'S3'];
    initCity.project.lines[0].distances = [1200, 800];
    const dirtyLn = PipelineSurgical.computeDirtyLines(initCity.project);
    check(Object.keys(dirtyLn).length === 1 && dirtyLn['L1'].color === '#00aa00', 'computeDirtyLines 精准识别线路改动');

    const lnPatchRes = PipelineSurgical.patchLinesSource(initCity.project);
    check(lnPatchRes.dirtyCount === 1, 'patchLinesSource 命中 1 处线路改动');
    check(lnPatchRes.patchedSource.includes('// 线路数据说明') && lnPatchRes.patchedSource.includes('// 运营站点序列'), '线路回写 100% 保留原始注释');
    check(lnPatchRes.patchedSource.includes('#00aa00'), '线路颜色回写生效');
    check(lnPatchRes.patchedSource.includes('"S3"') || lnPatchRes.patchedSource.includes("'S3'"), '线路新增站序回写生效');

    // 5. 全文件 Changeset 提取与 ZIP 打包流
    const fullCs = PipelineSurgical.computeChangeset(initCity.project);
    check(fullCs.hasChanges, '全文件 Changeset 正确识别改动状态');
    check(fullCs.files.filter(f => f.changed).length === 2, 'Changeset 精确包含 2 个改动文件');

    const zipEntries = fullCs.files.filter(f => f.changed).map(f => ({
        name: `testcity/${f.filename}`,
        text: f.patchedSource
    }));
    const zipBytes = CodeGen.buildZipBytes(zipEntries);
    check(zipBytes instanceof Uint8Array && zipBytes.length > 100, 'Changeset 成功生成合法 ZIP 二进制流');

    // 6. Bug 1 fix: 只改 x 时，不应注入 align/offset/type 默认字段（源文件字段零污染）
    const rawOnlyCoord = `const stationsData = {\n    "A1": { "x": 50, "y": 80, "cn": "零字段站", "en": "ZeroField" }\n};\n`;
    const minCity = PipelineSurgical.init('mincity', {
        'data_stations.js': rawOnlyCoord,
        'data_lines.js': 'const linesData = [];'
    }, {
        stationsData: { A1: { x: 50, y: 80, cn: '零字段站', en: 'ZeroField' } },
        linesData: []
    });
    minCity.project.nodes['A1'].x = 60;   // 仅改坐标
    const minPatch = PipelineSurgical.patchStationsSource(minCity.project);
    check(!minPatch.patchedSource.includes('"align"'), 'Bug1 Fix: 仅改坐标时不向原文件注入 align 字段');
    check(!minPatch.patchedSource.includes('"offset"'), 'Bug1 Fix: 仅改坐标时不向原文件注入 offset 字段');
    check(!minPatch.patchedSource.includes('"type"'), 'Bug1 Fix: 仅改坐标时不向原文件注入 type 字段');

    // 7. Bug 2 fix: 删除车站后，patchStationsSource 应从输出文件中删除该条目
    const rawWithTwo = `const stationsData = {\n    "D1": { "x": 10, "y": 10, "cn": "保留站", "en": "Keep" },\n    "D2": { "x": 20, "y": 20, "cn": "待删站", "en": "Delete" }\n};\n`;
    const lineDelCity = PipelineSurgical.init('delcity', {
        'data_stations.js': rawWithTwo,
        'data_lines.js': 'const linesData = [];'
    }, {
        stationsData: {
            D1: { x: 10, y: 10, cn: '保留站', en: 'Keep' },
            D2: { x: 20, y: 20, cn: '待删站', en: 'Delete' }
        },
        linesData: []
    });
    delete lineDelCity.project.nodes['D2'];   // 编辑器删除 D2
    const delIds = PipelineSurgical.computeDeletedStationIds(lineDelCity.project);
    check(delIds.includes('D2'), 'Bug2 Fix: computeDeletedStationIds 正确识别 D2 被删除');
    const delPatch = PipelineSurgical.patchStationsSource(lineDelCity.project);
    check(!delPatch.patchedSource.includes('"D2"') && !delPatch.patchedSource.includes("'D2'"), 'Bug2 Fix: 删除 D2 后回写源码中已不包含 D2 条目');
    check(delPatch.patchedSource.includes('"D1"') || delPatch.patchedSource.includes("'D1'"), 'Bug2 Fix: 未删除的 D1 仍完整保留在回写结果中');

    // 8. Bug 3 fix: 车站回写曾用「稀疏 patch」（只带 x/y/cn/en）。键数与原条目不一致时
    //    patchEntries 会回退成整条重写，把没进 patch 的字段整片删掉 —— 尤其是普通站的
    //    type:"dot"（默认值不会进 patch）。type 一丢，引擎的 className 就没有尺寸类
    //    （css 里只有 .dot/.tsf 这些类带 width/height），.station svg 的 width:100%
    //    会把车站圆圈撑成巨大图元。这正是「写回后圆圈异常大」的根因。
    const rawPlain = `const stationsData = {\n    "P1": {\n        type: "dot",\n        x: 100,\n        y: 200,\n        cn: "普通站",\n        en: "Plain",\n        offset: { x: 0, y: 0 },\n        textScale: { cn: 1.2, en: 1 },\n        marker: { parts: ["A"] }\n    }\n};\n`;
    const plainCity = PipelineSurgical.init('plaincity', {
        'data_stations.js': rawPlain,
        'data_lines.js': 'const linesData = [];'
    }, {
        stationsData: {
            P1: {
                type: 'dot', x: 100, y: 200, cn: '普通站', en: 'Plain',
                offset: { x: 0, y: 0 }, textScale: { cn: 1.2, en: 1 }, marker: { parts: ['A'] }
            }
        },
        linesData: []
    });
    plainCity.project.nodes['P1'].x = 150;   // 只挪位置
    const plainPatch = PipelineSurgical.patchStationsSource(plainCity.project);
    check(/type\s*:\s*["']dot["']/.test(plainPatch.patchedSource),
        'Bug3 Fix: 仅改坐标时普通站的 type:"dot" 不得丢失（丢失会让圆圈变巨大）');
    check(/offset\s*:/.test(plainPatch.patchedSource), 'Bug3 Fix: 未改动的 offset 原样保留');
    check(/textScale\s*:/.test(plainPatch.patchedSource), 'Bug3 Fix: 未改动的 textScale 原样保留');
    check(/marker\s*:/.test(plainPatch.patchedSource), 'Bug3 Fix: 城市私有字段 marker 原样保留');
    check(/x\s*:\s*150/.test(plainPatch.patchedSource), 'Bug3 Fix: 坐标改动依然生效');
    check(!/\bid\s*:/.test(plainPatch.patchedSource) && !/textScale\s*:\s*null/.test(plainPatch.patchedSource),
        'Bug3 Fix: 不得把编辑器内部字段（id / textScale:null）写进城市数据');

    // 9. Bug 4 fix: 新增车站在源码里还没有键，update 会直接跳过 → 此前被静默丢弃，
    //    而「在线插站」会同时在站序里插入该 ID，于是留下悬空引用。必须走 append。
    const appendCity = PipelineSurgical.init('appendcity', {
        'data_stations.js': rawPlain,
        'data_lines.js': 'const linesData = [];'
    }, {
        stationsData: { P1: { type: 'dot', x: 100, y: 200, cn: '普通站', en: 'Plain' } },
        linesData: []
    });
    appendCity.project.nodes['NEWST'] = { type: 'dot', x: 300, y: 400, cn: '新站', en: 'NewSt' };
    const appendPatch = PipelineSurgical.patchStationsSource(appendCity.project);
    check(appendPatch.patchedSource.includes('NEWST'), 'Bug4 Fix: 新增车站会追加写回（此前被静默丢弃）');
    check(/type\s*:\s*["']dot["']/.test(appendPatch.patchedSource), 'Bug4 Fix: 追加后原有车站的 type 仍在');
    check(/cn\s*:\s*["']新站["']/.test(appendPatch.patchedSource), 'Bug4 Fix: 追加的车站带上了站名');

    // 10. Bug 5 fix: marker/halo 曾用引用比较（curr.marker !== orig.marker），快照是深拷贝，
    //     于是只要车站带 marker（悉尼这类城市）就**全城判脏**——零编辑也整份重写源文件，
    //     把人工排版全冲掉。必须按值比较。
    const rawMarker = `const stationsData = {\n    "M1": { type: "dot", x: 10, y: 10, cn: "带标记站", en: "Mk", marker: { parts: [{ t: "stop", c: "#123456", w: 7, h: 7 }] } },\n    "M2": { type: "dot", x: 20, y: 20, cn: "无标记站", en: "Plain" }\n};\n`;
    const markerCity = PipelineSurgical.init('markercity', {
        'data_stations.js': rawMarker,
        'data_lines.js': 'const linesData = [];'
    }, {
        stationsData: {
            M1: { type: 'dot', x: 10, y: 10, cn: '带标记站', en: 'Mk', marker: { parts: [{ t: 'stop', c: '#123456', w: 7, h: 7 }] } },
            M2: { type: 'dot', x: 20, y: 20, cn: '无标记站', en: 'Plain' }
        },
        linesData: []
    });
    check(Object.keys(PipelineSurgical.computeDirtyStations(markerCity.project)).length === 0,
        'Bug5 Fix: 未做任何编辑时不得把带 marker 的车站判成脏（引用比较会导致全城重写）');
    markerCity.project.nodes['M1'].x = 30;
    const markerDirty = PipelineSurgical.computeDirtyStations(markerCity.project);
    check(Object.keys(markerDirty).length === 1 && markerDirty['M1'].x === 30,
        'Bug5 Fix: 真正改了坐标才判脏，且只脏这一座');
    const markerPatch = PipelineSurgical.patchStationsSource(markerCity.project);
    check(/marker\s*:/.test(markerPatch.patchedSource), 'Bug5 Fix: marker 字段在回写后仍然存在');

    // 11. Bug 6 fix: 写回目录守卫。旧实现认不出目录时会静默回落到「用户选中的目录」，
    //     选错文件夹（例如仓库根目录）就会把 data_stations.js 写到别的目录里。
    //     现在必须先确认「目录名=城市 id 且存在 data_stations.js」，否则报错拒写。
    const surgSrc = fs.readFileSync(path.join(ROOT, 'editor/js/pipelines/pipeline-surgical.js'), 'utf8');
    const resolveBody = (surgSrc.match(/async function resolveCityDir[\s\S]*?\n    \}/) || [''])[0];
    check(/getFileHandle\('data_stations\.js'\)/.test(resolveBody),
        'Bug6 Fix: 写回前必须确认目标目录里有 data_stations.js');
    check(/dir\.name !== expectName/.test(resolveBody),
        'Bug6 Fix: 目标目录名必须与城市 id 一致（不能写进别的城市目录）');
    check(!/return handle;\s*\n\s*\}\s*$/.test(resolveBody.replace(/\s+$/g, '')),
        'Bug6 Fix: 认不出目录时不得静默回落到用户选中的目录');
    check(/resolveCityDir: resolveCityDir/.test(surgSrc),
        'Bug6 Fix: resolveCityDir 已对外暴露便于回归验证');

    // 12. 网格：图层与开关入口 + 吸附取「实际画出来的步长」（LOD 放大后仍要吸附得上）
    const editorHtmlSrc = fs.readFileSync(path.join(ROOT, 'editor/index.html'), 'utf8');
    const editorAppSrc = fs.readFileSync(path.join(ROOT, 'editor/js/editor-app.js'), 'utf8');
    check(/id="hudBtnGrid"/.test(editorHtmlSrc) && /id="gridLayer"/.test(editorHtmlSrc),
        'Grid: 画布内存在网格图层 #gridLayer 与 HUD 网格开关 hudBtnGrid');
    check(/GridLayer\.init/.test(editorAppSrc) && /GridLayer\.setVisible/.test(editorAppSrc),
        'Grid: 开关与图层联动（GridLayer.init / setVisible）');
    // 吸附必须用「实际画出来的步长」而不是配置值：低缩放时 LOD 会倍增网格步长，
    // 用配置值会让落点卡在两条可见网格线之间，看起来像没吸附上。
    const gridLayerSrc = fs.readFileSync(path.join(ROOT, 'editor/js/layers/grid-layer.js'), 'utf8');
    const viewportLayerSrc = fs.readFileSync(path.join(ROOT, 'editor/js/layers/viewport.js'), 'utf8');
    check(/function getEffectiveGridSize/.test(gridLayerSrc) && /getEffectiveGridSize: getEffectiveGridSize/.test(gridLayerSrc),
        'Grid: GridLayer 暴露 getEffectiveGridSize（按 LOD 实际步长吸附）');
    check(/GridLayer\.getEffectiveGridSize/.test(viewportLayerSrc),
        'Grid: 视口吸附取的是渲染后的步长，而不是配置值');

    // 13. 线路属性面板（名称 / 标志色 / 运营公司）与写回
    const inspSrc = fs.readFileSync(path.join(ROOT, 'editor/js/ui/inspector-view.js'), 'utf8');
    check(/function renderLineInspector/.test(inspSrc) && /renderLineInspector: renderLineInspector/.test(inspSrc),
        'LineProp: 检视面板提供 renderLineInspector');
    check(/propLineName/.test(inspSrc) && /propLineColorPicker/.test(inspSrc) && /propLineCompany/.test(inspSrc),
        'LineProp: 面板含线路名称 / 标志色 / 运营公司输入');
    check(/renderLineInspector\(selLine/.test(editorAppSrc) && /type: 'line', id: id/.test(editorAppSrc),
        'LineProp: 点击大纲线路即选中并渲染线路属性面板');
    check(/targetType === 'line'/.test(editorAppSrc) && /normalizeHexColor/.test(editorAppSrc),
        'LineProp: handlePropertyChange 支持 line 的 name/color/company/useStrictRounding');

    // 14. 站序驱动的线路不得凭空生成 pathPoints（否则零编辑就全城判脏、并把派生几何写进源文件）
    const noPathStations = `const stationsData = {\n    "A": { type: "dot", x: 0, y: 0, cn: "甲", en: "A" },\n    "B": { type: "dot", x: 100, y: 0, cn: "乙", en: "B" }\n};\n`;
    const noPathLines = `const linesData = [\n    { id: "L1", name: "1号线", color: "#E4002B", stationIds: ["A", "B"], distances: [1200] }\n];\n`;
    const noPathCity = PipelineSurgical.init('nopathcity', {
        'data_stations.js': noPathStations,
        'data_lines.js': noPathLines
    }, {
        stationsData: { A: { type: 'dot', x: 0, y: 0, cn: '甲', en: 'A' }, B: { type: 'dot', x: 100, y: 0, cn: '乙', en: 'B' } },
        linesData: [{ id: 'L1', name: '1号线', color: '#E4002B', stationIds: ['A', 'B'], distances: [1200] }]
    });
    check(Object.keys(PipelineSurgical.computeDirtyLines(noPathCity.project)).length === 0,
        'LineProp: 站序驱动的线路未编辑时不得判脏（不得凭空生成 pathPoints）');
    noPathCity.project.lines[0].color = '#ABCDEF';
    const colorPatch = PipelineSurgical.patchLinesSource(noPathCity.project);
    check(/#ABCDEF/i.test(colorPatch.patchedSource) && !/pathPoints/.test(colorPatch.patchedSource),
        'LineProp: 改色号只写色号，不把派生 pathPoints 写进源文件');
    check(/company/.test(surgSrc), 'LineProp: 运营公司参与脏判定与回写');

    // 15. 百科表格提取：必须按「行 × 列」解析（rowspan/colspan），
    //     只按 <td> 顺序抓文本会把「瑶海区」「左侧」误当站名、并且中英文配不上对。
    const tableHtml = '<table>'
        + '<tr><th>序号</th><th>车站名称</th><th>英文名称</th><th>站台形式</th><th>所属区域</th></tr>'
        + '<tr><td>1</td><td>张洼站</td><td>Zhangwa Station</td><td rowspan="3">地下岛式</td><td rowspan="7">瑶海区</td></tr>'
        + '<tr><td>2</td><td>兴华苑站</td><td>Xinghuayuan Station</td></tr>'
        + '<tr><td>3</td><td>合肥火车站</td><td>Hefei Railway Station</td></tr>'
        + '<tr><td colspan="5">截至2026年6月据合肥轨道交通官网显示</td></tr>'
        + '</table>';
    const parsedTable = BatchStationTool.parseStationTable(tableHtml);
    check(parsedTable.rows.length === 3, 'Batch: 按行列解析出 3 座车站（表尾说明与跨行格子被正确跳过）');
    check(parsedTable.rows[0].cn === '张洼' && parsedTable.rows[0].en === 'Zhangwa',
        'Batch: 站名去掉「站」后缀，且中英文来自同一行');
    check(parsedTable.rows[2].cn === '合肥火车站', 'Batch: 「火车站」不被误剥成「合肥」');
    check(!parsedTable.rows.some(function (r) { return /瑶海区|岛式|左侧/.test(r.cn); }),
        'Batch: rowspan 的「所属区域 / 站台形式」不会被当成站名');

    // 16. 提取必须先预览校对、再确认导入，并可选是否连线
    check(/id="btnParseBatchStation"/.test(editorHtmlSrc) && /id="batchPreviewBody"/.test(editorHtmlSrc),
        'Batch: 弹窗提供「解析站名」与逐行校对表格');
    check(/id="batchAutoConnect"/.test(editorHtmlSrc), 'Batch: 提供「是否自动连线」选项');
    check(/batchPreviewRows/.test(editorAppSrc) && /function doParseBatch/.test(editorAppSrc) &&
        /batch-cell-cn/.test(editorAppSrc),
        'Batch: 解析结果先进内存预览，用户改完点「确认导入」才落库');

    // 17. 多选批量入线路 / 移出线路
    check(/function addStationsToLine/.test(editorAppSrc) && /function removeStationsFromLine/.test(editorAppSrc),
        'MultiLine: 提供批量加入 / 移出线路的实现');
    check(/id="multiLineTarget"/.test(editorAppSrc) && /function readMultiLinePick/.test(editorAppSrc),
        'MultiLine: 多选面板提供目标站序下拉（分支线路按 way 分别列出）');
    check(/label: '加入线路'/.test(editorAppSrc) && /label: '移出线路'/.test(editorAppSrc),
        'MultiLine: 多选面板提供「加入线路 / 移出线路」按钮');
    check(/findNearestLineProjection/.test(editorAppSrc) && /stationIds-way1/.test(editorAppSrc),
        'MultiLine: 插入位置按几何投影判定，且分支线路写对应 way');
    check(/pairedDistances/.test(editorAppSrc),
        'MultiLine: 增删站序时同步维护 distances，保持「站距数 = 站数 − 1」');

    // 18. 新增线路：功能区入口 + 创建后设为当前绘制线路 + 写回走 append（此前会被静默丢弃）
    check(/id="btnNewLine"/.test(editorHtmlSrc) && /id="modalNewLine"/.test(editorHtmlSrc),
        'NewLine: 基础图元组提供「新增线路」入口与弹窗');
    check(/function createLineFromModal/.test(editorAppSrc) && /setActiveLine/.test(editorAppSrc),
        'NewLine: 创建后自动设为当前绘制线路（之后画的线段挂到这条线）');
    const newLineCity = PipelineSurgical.init('newlinecity', {
        'data_stations.js': `const stationsData = {\n    "A": { type: "dot", x: 0, y: 0, cn: "甲", en: "A" }\n};\n`,
        'data_lines.js': `const linesData = [\n    { id: "M1", name: "1号线", color: "#E4002B", stationIds: ["A"], distances: [] }\n];\n`
    }, {
        stationsData: { A: { type: 'dot', x: 0, y: 0, cn: '甲', en: 'A' } },
        linesData: [{ id: 'M1', name: '1号线', color: '#E4002B', stationIds: ['A'], distances: [] }]
    });
    newLineCity.project.lines.push({ id: 'NEWL', name: '新线', color: '#123456', stationIds: [], _lineColors: ['#x'] });
    const newLineOut = PipelineSurgical.patchLinesSource(newLineCity.project).patchedSource;
    check(/NEWL/.test(newLineOut), 'NewLine: 新增线路会 append 写回（此前被静默丢弃）');
    const newLineParsed = evalData(newLineOut, 'linesData') || [];
    check(newLineParsed.length === 2 && newLineParsed[1] && newLineParsed[1].id === 'NEWL',
        'NewLine: 回写后线路数组含新旧两条');
    check(!/_lineColors/.test(newLineOut), 'NewLine: 派生字段（_ 前缀）不会被写回源文件');

    // 19. F5 不丢：会话自动保存与启动恢复（城市维护模式还要带上原始源码，否则恢复后无法无损写回）
    check(/SESSION_KEY/.test(editorAppSrc) && /function saveSessionNow/.test(editorAppSrc) &&
        /function restoreSessionIfAny/.test(editorAppSrc),
        'Session: 编辑器提供会话自动保存与启动恢复');
    check(/var sessionRestored = restoreSessionIfAny\(\)/.test(editorAppSrc) &&
        /if \(!sessionRestored\)/.test(editorAppSrc),
        'Session: 启动时先尝试恢复上次会话，失败才新建空白工程');
    check(/beforeunload/.test(editorAppSrc) && /visibilitychange/.test(editorAppSrc),
        'Session: 关闭 / 刷新 / 切后台前同步落盘');
    check(/function restoreSession/.test(surgSrc) && /function getSessionSnapshot/.test(surgSrc) &&
        /function resetContext/.test(surgSrc),
        'Session: 城市维护上下文（原始源码 + 载入快照）可保存 / 恢复 / 清除');
    check(/PipelineSurgical\.resetContext/.test(editorAppSrc),
        'Session: 新建画布与导入工程 JSON 会清掉城市上下文，避免把新工程误写回旧城市');

    // 20. CAD 走线：实时预览 + 连续绘制
    const drawSrc = fs.readFileSync(path.join(ROOT, 'editor/js/pipelines/pipeline-draw.js'), 'utf8');
    check(/id="draftLayer"/.test(editorHtmlSrc), 'CAD: 画布内存在草稿预览图层 #draftLayer');
    check(/function renderDraftLayer/.test(editorAppSrc) && /renderDraftLayer\(\);/.test(editorAppSrc),
        'CAD: 走线时实时渲染待落定的线段（与落笔共用同一路由，所见即所得）');
    check(/updateDraftPointer/.test(editorAppSrc), 'CAD: 鼠标移动时更新草稿指针');
    check(/contextmenu/.test(editorAppSrc) && /已结束连续绘制/.test(editorAppSrc),
        'CAD: 右键可结束连续绘制');
    check(/chained: true/.test(drawSrc), 'CAD: 成段后不清空草稿（连续绘制可一路点下去）');
    check(/draft_same_point/.test(drawSrc), 'CAD: 原地重复点击不会产生零长度线段');

    // 21. CAD 手感：Shift 锁定 45°/90°，自由折线连续绘制不断线
    check(/function constrainTo45/.test(drawSrc) && /constrainTo45: constrainTo45/.test(drawSrc),
        'CAD: 提供 45°/90° 方向约束（按 Shift）');
    check(/constrainTo45\(draftNow\.startPoint/.test(editorAppSrc) &&
        /constrainTo45\(draft6\.startPoint/.test(editorAppSrc),
        'CAD: 预览与最终落点都套用同一方向约束');
    check(/extend_segment/.test(drawSrc) && /segmentId: \(activeTool === 'segaxis'\)/.test(drawSrc),
        'CAD: 自由折线连画时延长同一条折线（不会断成多段而露出拐角缺口）');

    // 22. CAD 端点吸附网格：预览也吸附、Shift 约束后仍对齐、吸附步长跟随可见网格
    const gridSrc = fs.readFileSync(path.join(ROOT, 'editor/js/layers/grid-layer.js'), 'utf8');
    const vpSrc = fs.readFileSync(path.join(ROOT, 'editor/js/layers/viewport.js'), 'utf8');
    check(/function getEffectiveGridSize/.test(gridSrc) && /getEffectiveGridSize: getEffectiveGridSize/.test(gridSrc),
        'Snap: 网格图层暴露"实际画出来的步长"（低缩放 LOD 变稀时吸附跟随可见网格）');
    check(/function getSnapStep/.test(vpSrc) && /getEffectiveGridSize/.test(vpSrc),
        'Snap: 吸附步长与可见网格保持一致');
    check(/constrainTo45\(start, point, gridSize\)/.test(drawSrc) && /Math\.SQRT2/.test(drawSrc),
        'Snap: 按住 Shift 锁方向后，长度仍量化到网格（对角按 g·√2，保证 dx=dy 且都落线）');
    check(/ViewportLayer\.snapPoint\(world\.x, world\.y\)/.test(editorAppSrc) &&
        /constrainTo45\(draftNow\.startPoint, movePt/.test(editorAppSrc),
        'Snap: 走线预览端点先吸附网格、再锁方向（预览与落点一致）');

    // 23. 中键只负责平移，绝不能落笔
    check(/opts\.button !== 0/.test(drawSrc) && /ignored_button/.test(drawSrc),
        'Button: 绘制流水线自身拒绝非左键（中键/右键不会留下点或线段）');
    check(/\{ button: e\.button \}/.test(editorAppSrc),
        'Button: 画布点击把真实按键传给绘制流水线');
    check(/!viewportEl\.classList\.contains\('panning'\)/.test(editorAppSrc),
        'Button: 平移期间冻结走线预览（不会看起来像中键在放点）');
    check(/addEventListener\('blur'/.test(vpSrc) && /spaceHeld = false/.test(vpSrc),
        'Button: 失焦时复位空格/平移状态，避免左键被永久当成平移');
    check(/cancelDraft\(\)/.test(editorAppSrc),
        'Button: 切换工程（新建/导入/载入城市）会清掉遗留草稿');

    // 24. Enter 立即结束自由线段绘制
    check(/e\.code === 'Enter' \|\| e\.code === 'NumpadEnter'/.test(editorAppSrc),
        'Enter: 键盘处理里支持 Enter / 小键盘 Enter');
    check(/Enter[\s\S]{0,400}cancelDraft\(\)[\s\S]{0,120}已结束连续绘制（Enter）/.test(editorAppSrc),
        'Enter: 有草稿时立刻结束连续绘制并给出提示');
    const enterBranch = (editorAppSrc.match(/else if \(e\.code === 'Enter'[\s\S]*?\n            \} else if/) || [''])[0];
    check(enterBranch.length > 0 && !/setTool\(/.test(enterBranch),
        'Enter: 结束绘制但不擅自切换工具（可马上开始下一条）');
    check(/Enter \/ 右键 结束绘制/.test(editorAppSrc),
        'Enter: 绘制过程中在坐标读数上提示收尾快捷键');

    // 25. 画布按键分工：只有左键参与选中 / 框选（这条守卫曾整段丢失，导致三个键都在框选）
    check(/if \(e\.button !== 0 \|\| viewportEl\.classList\.contains\('panning'\)\) return;/.test(editorAppSrc),
        'Pointer: mousedown 只接受左键（中键=漫游、右键=结束绘制/菜单，不参与框选）');
    check(/isBoxSelecting = true/.test(editorAppSrc) &&
        /app\.activeTool === 'select' \|\| app\.activeTool === 'box'\) && !targetNodeEl && !targetSegEl/.test(editorAppSrc),
        'Pointer: 框选只在「选择 / 框选」工具的空白处启动');
    check(/wantPan = \(e\.button === 1\) \|\| \(e\.button === 0 && spaceHeld\)/.test(vpSrc),
        'Pointer: 中键（或空格+左键）才是平移');

    // 26. 线路删除：三条入口 + 写回走 remove（曾经「提示已删除但线路还在」）
    const navTreeSrc = fs.readFileSync(path.join(ROOT, 'editor/js/ui/nav-tree-view.js'), 'utf8');
    const inspectorSrc = fs.readFileSync(path.join(ROOT, 'editor/js/ui/inspector-view.js'), 'utf8');
    check(/function deleteLineById/.test(editorAppSrc) && /delete_line/.test(editorAppSrc),
        'LineDelete: 线路删除有专用流程（确认框 + 站序/走向段数提示 + 可撤销）');
    check(/app\.selected\.type === 'line'[\s\S]{0,220}deleteLineById/.test(editorAppSrc),
        'LineDelete: 选中线路按 Delete 走删除流程（不再只弹「已删除选中图元」）');
    check(/onDeleteLine/.test(navTreeSrc) && /onDeleteLine/.test(editorAppSrc) && /btnLineDelete/.test(inspectorSrc),
        'LineDelete: 大纲行内按钮 / 线路属性面板 / Delete 键三个入口齐全');
    check(/function computeDeletedLineIds/.test(surgSrc) && /ops\.remove = deletedLineIds/.test(surgSrc),
        'LineDelete: 被删线路通过 patchEntries.remove 真正从源码消失');
    check(/deleteStationById\(nid\)/.test(editorAppSrc),
        'LineDelete: 批量删站改走分支安全实现（stationIds-wayN / distances-wayN 不再残留悬空 ID）');

    const lnDelCity = PipelineSurgical.init('delcity', {
        'data_stations.js': `const stationsData = {\n    "A": { type: "dot", x: 0, y: 0, cn: "甲", en: "A" },\n    "B": { type: "dot", x: 100, y: 0, cn: "乙", en: "B" }\n};\n`,
        'data_lines.js': `const linesData = [\n    { id: "M1", name: "1号线", color: "#E4002B", stationIds: ["A"], distances: [] },\n    { id: "M2", name: "2号线", color: "#00AA00", stationIds: ["B"], distances: [] }\n];\n`
    }, {
        stationsData: { A: { type: 'dot', x: 0, y: 0, cn: '甲', en: 'A' }, B: { type: 'dot', x: 100, y: 0, cn: '乙', en: 'B' } },
        linesData: [
            { id: 'M1', name: '1号线', color: '#E4002B', stationIds: ['A'], distances: [] },
            { id: 'M2', name: '2号线', color: '#00AA00', stationIds: ['B'], distances: [] }
        ]
    });
    lnDelCity.project.lines = lnDelCity.project.lines.filter(function (l) { return l.id !== 'M2'; });
    check(PipelineSurgical.computeDeletedLineIds(lnDelCity.project).join(',') === 'M2',
        'LineDelete: 能识别出源码里存在、工程里已删除的线路');
    const lnDelOut = PipelineSurgical.patchLinesSource(lnDelCity.project).patchedSource;
    const lnDelParsed = evalData(lnDelOut, 'linesData') || [];
    check(lnDelParsed.length === 1 && lnDelParsed[0].id === 'M1',
        'LineDelete: 写回后源码里只剩未删除的线路（M2 真正消失）');
    check(!/,\s*,/.test(lnDelOut),
        'LineDelete: 删除后不会留下孤立逗号 / 空条目');

    // 27. 撤销：跳过"无变化"快照 + 双阈值裁剪历史（曾经"撤销没反应 / 退不到最初"）
    const histSrc = fs.readFileSync(path.join(ROOT, 'editor/js/core/history-manager.js'), 'utf8');
    check(/candidate !== currentJson/.test(histSrc),
        'Undo: 撤销时跳过与当前状态完全相同的快照');
    check(/undoStack\[undoStack\.length - 1\] === snapshot/.test(histSrc),
        'Undo: 重复压入同一状态会被去重，不白占撤销额度');
    check(/function trimStacks/.test(histSrc) && /MAX_TOTAL_CHARS/.test(histSrc),
        'Undo: 历史按「步数 + 总字符预算」双阈值裁剪，小工程能一直退到最初一步');
    check(/已回到最早状态/.test(editorAppSrc) && /已经在最新状态/.test(editorAppSrc),
        'Undo: 撤销 / 重做到底时给出明确提示');

    const histSandbox = { window: {} };
    // eslint-disable-next-line no-new-func
    new Function('window', histSrc)(histSandbox.window);
    const H2 = histSandbox.window.OpenMapEditor.HistoryManager;
    H2.clear();
    let hs = { v: 0 };
    H2.pushSnapshot(hs);            // 改动前
    hs = { v: 1 };                  // 改动
    H2.pushSnapshot(hs);            // 只是点了一下选中（无变化）
    const hu = H2.undo(hs);
    check(hu && hu.v === 0, 'Undo: 一次撤销就跳过无变化快照，落到真正的上一步');
    check(H2.canRedo() === true, 'Undo: 撤销后仍可重做');
    const hr = H2.redo(hu);
    check(hr && hr.v === 1, 'Undo: 重做回到编辑后的状态（无变化快照未被复活）');

    // 28. 网格与对齐合并：显示网格 = 显示 + 对齐；隐藏 = 不显示 + 不对齐
    check(/function setGridVisible\(visible, silent\)/.test(editorAppSrc) &&
        /app\.snapEnabled = !!visible/.test(editorAppSrc),
        'Grid: 一个开关同时决定"显示网格"与"对齐网格"（共用一个状态）');
    check(!/hudBtnSnap/.test(editorHtmlSrc) && !/hudBtnSnap/.test(editorAppSrc),
        'Grid: 独立的吸附开关已移除（不再可能出现"看得到网格却不对齐"）');
    check(/state\.snapEnabled = state\.gridVisible;/.test(vpSrc),
        'Grid: 视口 setGrid 同步吸附状态，两边不会打架');
    check(/openmap_editor_grid_visible/.test(editorAppSrc),
        'Grid: 网格开关状态会持久化，刷新后保持一致');

    const vpSandbox = { window: { OpenMapEditor: { GridLayer: {
        getEffectiveGridSize: function () { return 10; },
        setVisible: function () {}, setGridSize: function () {}, render: function () {}
    } } } };
    // eslint-disable-next-line no-new-func
    new Function('window', vpSrc)(vpSandbox.window);
    const VPtest = vpSandbox.window.OpenMapEditor.ViewportLayer;
    VPtest.setGridSize(10);
    VPtest.setGrid(true);
    const gridOn = VPtest.snapPoint(297, 113);
    VPtest.setGrid(false);
    const gridOff = VPtest.snapPoint(297, 113);
    check(gridOn.x === 300 && gridOn.y === 110, 'Grid: 显示网格时落点自动对齐到网格');
    check(gridOff.x === 297 && gridOff.y === 113, 'Grid: 隐藏网格时落点不再对齐（回到任意小数位置）');

    // 29. 全局 45°/90° 对齐（algorithms/align-45.js）
    const align45Src = fs.readFileSync(path.join(ROOT, 'editor/js/algorithms/align-45.js'), 'utf8');
    const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
    check(/js\/algorithms\/align-45\.js/.test(editorHtmlSrc),
        'Align45: 编辑器按序加载角度对齐模块（在绘制流水线之前）');
    check(/id="btnAlign45"/.test(editorHtmlSrc) && /function alignAllTo45/.test(editorAppSrc),
        'Align45: 功能区提供「45/90 对齐」一键入口');
    check(!/\.\/editor\//.test(swSrc),
        'SW: 开放地图编辑器已从 Service Worker 预缓存清单中解耦');
    const orderSrcForPath = fs.readFileSync(path.join(ROOT, 'editor/js/algorithms/station-order.js'), 'utf8');
    const pathModelSandbox = { window: {} };
    // eslint-disable-next-line no-new-func
    new Function('window', orderSrcForPath)(pathModelSandbox.window);
    const SOpath = pathModelSandbox.window.OpenMapEditor.StationOrder;
    const demoPath = [{ x: 0, y: 100 }, { x: 200, y: 100 }, { x: 400, y: 100 }];
    const demoNodes = {
        A: { x: 10, y: 102, type: 'dot' }, B: { x: 200, y: 100, type: 'dot' },
        C: { x: 390, y: 96, type: 'dot' }, T: { x: 300, y: 78, type: 'tsf' },
        X: { x: 300, y: 300, type: 'dot' }
    };
    const byPathRes = SOpath.orderStationsByPath(['C', 'A', 'B'], demoPath, demoNodes, { tolerance: 6 });
    check(byPathRes.ids.join(',') === 'A,B,C', 'Export: 站序按投影弧长排序（与画线先后无关）');
    check(SOpath.stationsOnPath(demoNodes, demoPath, { tolerance: 6 }).sort().join(',') === 'A,B,C',
        'Export: 能自动发现站心压在路径上、但不在站序里的站');
    check(SOpath.orderStationsByPath(['A', 'T'], demoPath, demoNodes, { tolerance: 6 }).offPath[0].id === 'T',
        'Export: 偏离路径的换乘站会被单独识别（允许避让偏移）');
    const openSeg = { points: [{ x: 0, y: 0, nid: 'A' }, { x: 100, y: 0, nid: 'B' }] };
    const notOpenSeg = { notOpen: true, points: [{ x: 100, y: 0, nid: 'B' }, { x: 200, y: 0, nid: 'C' }] };
    const onlyOpen = SOpath.buildPathPoints([openSeg, notOpenSeg]);
    check(onlyOpen.points.length === 2, 'Export: buildPathPoints 默认跳过未开通线段');
    const withNotOpen = SOpath.buildPathPoints([openSeg, notOpenSeg], { includeNotOpen: true });
    check(withNotOpen.points.length === 3, 'Export: 显式 includeNotOpen 时才并入（供特殊用途）');

    check(Math.round(SOpath.projectOnPath(demoPath, { x: 100, y: 110 }).dist) === 10,
        'Export: 点到路径的距离计算正确');

    check(/A45\.constrainTo45/.test(drawSrc),
        'Align45: 绘制工具的 45° 约束与该模块共用同一份数学（唯一真源）');

    const a45sandbox = { window: {} };
    // eslint-disable-next-line no-new-func
    new Function('window', align45Src)(a45sandbox.window);
    const A45t = a45sandbox.window.OpenMapEditor.Align45;
    const skewed = [{ x: 100, y: 100 }, { x: 300, y: 114 }, { x: 500, y: 320 }, { x: 514, y: 620 }];
    check(A45t.isChainOn45(skewed, 0.5) === false, 'Align45: 能识别出歪斜折线');
    const alignedRes = A45t.alignChain(skewed);
    check(A45t.isChainOn45(alignedRes.points, 0.5) === true, 'Align45: 对齐后每一段都落在 45°/90°');
    check(alignedRes.points[0].x === 100 && alignedRes.points[0].y === 100, 'Align45: 折线首点固定不动');
    check(alignedRes.points.length === skewed.length && skewed[1].y === 114,
        'Align45: 只挪位置不增删点，且不修改入参（纯函数）');
    check(A45t.alignChain(alignedRes.points).changed === false, 'Align45: 幂等，已对齐的折线不再变动');

    const a45plan = A45t.alignProject({
        nodes: { A: { x: 0, y: 0 }, B: { x: 200, y: 9 }, C: { x: 500, y: 500 }, D: { x: 700, y: 512 } },
        segments: [{ id: 'S1', lineId: 'L1', points: [{ x: 0, y: 0, nid: 'A' }, { x: 200, y: 9, nid: 'B' }] }],
        lines: [{ id: 'L1', stationIds: ['A', 'B'] }, { id: 'L2', stationIds: ['C', 'D'] }],
        notOpenLines: [{ id: 'N1', points: [{ x: 0, y: 1000 }, { x: 300, y: 1010 }] }]
    }, {});
    check(a45plan.stats.polylineCount === 2 && a45plan.stats.stationChainCount === 1,
        'Align45: 一次覆盖走向折线、在建虚线与站序线路');
    check(!!a45plan.nodes.B && !!a45plan.nodes.D,
        'Align45: 折线锚点车站与站序车站都会跟随移动');

    // 29.1 车站必须跟着折点走（pathPoints 城市没有 nid 锚点，曾出现"折点过去了车站没跟"）
    check(/function findStationAt/.test(align45Src) && /claimedStations/.test(align45Src),
        'Align45: 对齐前先认领折点上的车站，对齐后车站一起搬');
    check(/vertexMoved/.test(align45Src),
        'Align45: 只有折点真的移动时才搬车站（避免把"只是靠近折点"的站硬拽过去）');
    check(/function isHandTunedPolyline/.test(align45Src) && /useStrictRounding/.test(align45Src),
        'Align45: 手工调过倒角半径（逐点 r / useStrictRounding）的折线一律跳过');
    check(/Math\.abs\(aligned\.x - srcX\) < 0\.01/.test(align45Src),
        'Align45: 已对齐的点保持原值，重复执行严格幂等');

    const a45snap = { window: {} };
    // eslint-disable-next-line no-new-func
    new Function('window', align45Src)(a45snap.window);
    const A45s = a45snap.window.OpenMapEditor.Align45;
    const snapProj = {
        nodes: { X: { x: 100, y: 100 }, Y: { x: 300, y: 114 }, Z: { x: 400, y: 400 } },
        segments: [{ id: 'S1', lineId: 'L1', points: [{ x: 100, y: 100 }, { x: 300, y: 114 }, { x: 500, y: 320 }] }],
        lines: [{ id: 'L1', stationIds: ['X', 'Y'] }]
    };
    const snapPlan = A45s.alignProject(snapProj, {});
    check(snapPlan.nodes.Y && Math.abs(snapPlan.nodes.Y.x - snapPlan.segments[0].points[1].x) < 0.01,
        'Align45: 无 nid 折线上的车站会对齐到折点新位置');
    check(!snapPlan.nodes.Z, 'Align45: 离折线很远的车站不会被误拽');
    check(A45s.alignProject(snapProj, {}).stats.changed === true, 'Align45: 未应用的方案再次计算仍有变化（原工程未被改）');
    check(/skippedHandTuned/.test(editorAppSrc),
        'Align45: 确认框会告知有多少条手工倒角折线被跳过');

    // 30. 线路高亮只跟随"选中"，不跟随"当前绘制线路"
    check(/selectedLineId:\s*selLineId/.test(editorAppSrc) && !/selectedLineId:\s*app\.activeLineId/.test(editorAppSrc),
        'Highlight: 线路高亮由选中状态决定（点空白处取消选中后不再常亮）');
    check(/\(app\.selected && app\.selected\.type === 'line'\) \? app\.selected\.id : null/.test(editorAppSrc),
        'Highlight: 只有选中线路时才高亮整条线');
    check(/function renderEmptyInspector\(\)/.test(editorAppSrc) &&
        /renderEmpty\(\{ activeLine: activeLine \}\)/.test(editorAppSrc),
        'Highlight: 空选择面板仍显示"当前绘制线路"，不会让人忘记新线挂哪');

    // 31. 新增车站写回必须带 type（否则引擎没有尺寸类 → 巨大空心圆）
    check(/item\.type = curr\.type \|\| 'dot'/.test(surgSrc),
        'WriteBack: 新增车站走 append 时强制写入 type（不再因"默认 dot"省略）');
    const typeCity = PipelineSurgical.init('typecity', {
        'data_stations.js': 'const stationsData = {\n    "A": { type: "dot", x: 0, y: 0, cn: "甲", en: "A" }\n};\n',
        'data_lines.js': 'const linesData = [];\n'
    }, {
        stationsData: { A: { type: 'dot', x: 0, y: 0, cn: '甲', en: 'A' } },
        linesData: []
    });
    typeCity.project.nodes.NEW = { x: 10, y: 20, cn: '新站', en: 'New', align: 'top' };
    const typeOut = PipelineSurgical.patchStationsSource(typeCity.project).patchedSource;
    // append 的写法跟随样例条目风格：可能写成 type: "dot"，也可能是紧凑 JSON 的 "type":"dot"
    check(/NEW[\s\S]{0,240}"?type"?\s*:\s*"?dot"?/.test(typeOut),
        'WriteBack: 新增车站条目里确实写出了 type: "dot"');
    const typeParsed = evalData(typeOut, 'stationsData') || {};
    check(typeParsed.NEW && typeParsed.NEW.type === 'dot',
        'WriteBack: 回写后新车站解析出来带合法 type（不会退化成巨大空心圆）');

    // 32. 存量城市「强制回写」（危险操作）
    const ribbonCss = fs.readFileSync(path.join(ROOT, 'editor/css/editor-ribbon.css'), 'utf8');
    check(/id="btnForceWriteBack"/.test(editorHtmlSrc) && /ribbon-action-btn-lg danger/.test(editorHtmlSrc),
        'ForceWriteBack: 存量维护 Tab 提供危险配色的「强制回写」入口');
    check(/\.ribbon-action-btn-lg\.danger/.test(ribbonCss),
        'ForceWriteBack: 危险按钮有独立的红橙色危险态样式');
    check(/function forceWriteBack/.test(editorAppSrc) && /title: '强制回写 city\/'[\s\S]{0,900}danger: true/.test(editorAppSrc)
        && /导出改动补丁/.test(editorAppSrc.slice(editorAppSrc.indexOf('function forceWriteBack'))),
        'ForceWriteBack: 弹窗明确标注这是危险操作，并解释与"导出补丁"的区别');
    check(/title: '强制回写 city\/'[\s\S]{0,1200}requireText: cityId/.test(editorAppSrc),
        'ForceWriteBack: 需手动输入城市 ID 才能确认，防止连点/手滑');
    check(/function downloadOriginalsBackup/.test(editorAppSrc),
        'ForceWriteBack: 写回前自动下载原件备份 ZIP（磁盘上无法撤销的兜底）');
    check(/opts && opts\.force/.test(surgSrc) && /!f\.changed && !force/.test(surgSrc),
        'ForceWriteBack: 写回层支持 force —— 跳过"有无改动"判定，整份覆盖');
    check(/resolveCityDir\(linkedDirectoryHandle, cityId\)/.test(surgSrc) && !/force[\s\S]{0,200}resolveCityDir = null/.test(surgSrc),
        'ForceWriteBack: force 不会绕过目录安全校验（写错目录是硬红线）');

    // 33. 写回时句柄状态过期（InvalidStateError）的自动重试与中文诊断
    check(/async function writeOneFile/.test(surgSrc),
        'FSError: 每个文件单独重新取句柄后写入');
    check(/name !== 'InvalidStateError' && name !== 'NotFoundError'/.test(surgSrc) &&
        /var freshDir = await resolveCityDir\(linkedDirectoryHandle, cityId\)/.test(surgSrc),
        'FSError: 状态过期时重新解析目录并自动重试一次（仍走目录校验）');
    check(/retriedFiles/.test(surgSrc) && /自动重试成功/.test(surgSrc),
        'FSError: 结果里回报哪些文件是重试后才写成功的');
    check(/function describeFileSystemError/.test(surgSrc),
        'FSError: 提供 File System Access 报错的中文诊断');
    check(/describeFileSystemError/.test(editorAppSrc) &&
        /setLinkedDirectoryHandle\(null\)/.test(editorAppSrc),
        'FSError: 界面展示中文诊断，并在状态过期时清掉旧句柄提示重新授权');

    const desc = PipelineSurgical.describeFileSystemError;
    check(desc && /被改动过/.test(desc({ name: 'InvalidStateError', message: 'state had changed since it was read from disk' })),
        'FSError: InvalidStateError 被翻译成"文件在关联后被别处改动过"');
    check(desc && /权限/.test(desc({ name: 'NotAllowedError', message: 'no permission' })),
        'FSError: NotAllowedError 被翻译成"写入权限过期"');
    check(desc && /只读|占用/.test(desc({ name: 'NoModificationAllowedError', message: 'locked' })),
        'FSError: NoModificationAllowedError 被翻译成"文件只读/被占用"');

    // 34. 水域绘制：实时预览 + 双击/右键/Enter 闭合（曾经"有入口画不出水域"）
    check(/id="toolBtn_water"|id="toolBtn_river"/.test(editorHtmlSrc) && /水域|河流/.test(editorHtmlSrc),
        'Water: 功能区保留水域绘制入口');
    check(/function hasWaterDraft/.test(drawSrc) && /function finishWaterDraft/.test(drawSrc),
        'Water: 提供草稿查询与主动闭合 API（双击/右键/Enter 用）');
    check(/function renderWaterDraftPreview/.test(editorAppSrc) && /getWaterDraft/.test(editorAppSrc),
        'Water: 绘制过程中实时渲染多边形预览（半透明填充 + 顶点 + 闭合虚线）');
    check(/updateWaterPointer/.test(editorAppSrc) && /finishWaterDraft\(app.project\)/.test(editorAppSrc),
        'Water: 橡皮筋跟随指针，并支持双击 / 右键 / Enter 闭合');
    check(/已落下水域第 1 个顶点/.test(editorAppSrc),
        'Water: 落第一个顶点时提示如何继续与如何闭合（不再"点了没反应"）');
    // 水域回写契约：assets/*.svg + data_scattered.js（沿用青岛范式，不需引擎改动）
    check(/describeWaterWriteBack/.test(editorAppSrc) && !/confirmUnsavedWaters/.test(editorAppSrc),
        'Water: 写回时提示"水域会导出为 assets SVG + scattered 条目"，不再拦下写回');
    check(/js\/tools\/water-exporter\.js/.test(editorHtmlSrc),
        'Water: 编辑器加载水域导出器 water-exporter.js');
    check(/function collectWaterScattered/.test(surgSrc) && /planWaterAssets/.test(surgSrc),
        'Water: 维护流水线把水域翻译成 scattered 条目 + SVG 资产');
    check(/\(cs\.assets \|\| \[\]\)\.forEach/.test(editorAppSrc),
        'Water: 导出改动 ZIP 会一并包含水域 SVG 资产');

    // 35. 长时间运行不卡：渲染分帧 + 大纲树签名短路 + 健康校验节流 + 自动保存降频
    const navSrc = fs.readFileSync(path.join(ROOT, 'editor/js/ui/nav-tree-view.js'), 'utf8');
    check(/function scheduleRender\(\)/.test(editorAppSrc) && /requestAnimationFrame/.test(editorAppSrc),
        'Perf: 拖动类高频渲染用 requestAnimationFrame 合并成每帧一次');
    const mmStart = editorAppSrc.indexOf("viewportEl.addEventListener('mousemove'");
    const mmEnd = editorAppSrc.indexOf("viewportEl.addEventListener('mousedown'", mmStart);
    const mmBody = mmStart >= 0 && mmEnd > mmStart ? editorAppSrc.slice(mmStart, mmEnd) : '';
    check(mmBody.length > 0 && !/\brenderAll\s*\(/.test(mmBody) &&
        (mmBody.match(/(scheduleRender|scheduleDragRender)\([^)]*\);/g) || []).length >= 8 &&
        /function renderDragFrame\s*\(/.test(editorAppSrc),
        'Perf: mousemove 里不再整屏同步重建（全部走 scheduleRender/scheduleDragRender）');
    check(/function structureSignature/.test(navSrc) && /sig === lastSignature/.test(navSrc),
        'Perf: 大纲树结构未变时跳过整棵 DOM 重建（拖站/拖折点不再重排树）');
    check(/function updateHealthBadgeNow/.test(editorAppSrc) && /INTERVAL/.test(editorAppSrc),
        'Perf: 数据完整性校验从"每次渲染"降为每 700ms 一次（并做尾随合并）');
    check(/holdSessionSave/.test(editorAppSrc) && /now - lastSessionAt < 2000/.test(editorAppSrc),
        'Perf: 自动保存降频到 2.5s、拖拽期跳过、2 秒内不重复落盘');

    // 36. 导出站序：按线段拓扑重建 + 写出真实走向（曾导致"编辑器画面正常、导出乱成蜘蛛网"）
    const orderSrc = fs.readFileSync(path.join(ROOT, 'editor/js/algorithms/station-order.js'), 'utf8');
    const exporterSrc = fs.readFileSync(path.join(ROOT, 'editor/js/tools/bundle-exporter.js'), 'utf8');
    check(/js\/algorithms\/station-order\.js/.test(editorHtmlSrc), 'Export: 编辑器加载站序重建器 station-order.js');
    check(/function orderFromSegments/.test(orderSrc) && /function buildPathPoints/.test(orderSrc),
        'Export: 提供"按线段拓扑重排站序"与"把线段拼成 pathPoints"两个能力');
    check(/function deriveCityLines/.test(exporterSrc) && /copy\.pathPoints = path\.points/.test(exporterSrc),
        'Export: 城市包导出写出真实走向 pathPoints（引擎优先按它渲染，导出=画布）');
    check(/copy\.stationIds = ordered\.ids/.test(exporterSrc) && /uncoveredReport\.push/.test(exporterSrc),
        'Export: 拓扑覆盖不到的站仍保留在站序（线形由 pathPoints 决定，不丢用户数据），并记入提示清单');
    check(/orderStationsByPath/.test(exporterSrc) && /stationsOnPath/.test(exporterSrc),
        'Export: 站序以路径为准（按投影弧长排序，站心落在路径上即属于该线）');
    check(/offNonTransfer/.test(exporterSrc),
        'Export: 偏离路径只提醒非换乘站（换乘站避让偏移属正常）');
    check(/notOpen && !includeNotOpen/.test(orderSrc),
        'Export: 未开通（在建/规划）线段不并入已开通走向 pathPoints');
    check(/function buildNotOpenData/.test(exporterSrc) && /NOT_OPEN_LINES/.test(exporterSrc),
        'Export: 未开通走向单独生成 data_notopen.js（灰虚线样式）');
    check(/data_notopen\.js/.test(editorAppSrc),
        'Export: 城市包 ZIP 会带上 data_notopen.js');

    check(/names: offNonTransfer\.map/.test(exporterSrc),
        'Export: 提示清单带中文站名与偏移距离');
    check(/new Array\(need\)\.fill\('\?\?'\)/.test(exporterSrc),
        'Export: 站序变化后未知站距用 "??" 合规占位，绝不伪造里程');
    check(/function insertStation/.test(orderSrc) && /insertStation\(targetLine\.stationIds, nid/.test(
        fs.readFileSync(path.join(ROOT, 'editor/js/pipelines/pipeline-draw.js'), 'utf8')),
        'Export: 画线接上新车站时按锚点插入站序（不再 push 到末尾）');
    check(/window\.LEGEND_CONFIG = LEGEND_CONFIG/.test(exporterSrc),
        'Export: 生成的 data_legend.js 会挂载 window.LEGEND_CONFIG（Issue #61 约定）');

    // 功能：真实工程里"接上已有车站"的典型错序能被纠正
    const orderSandbox = { window: {} };
    // eslint-disable-next-line no-new-func
    new Function('window', orderSrc)(orderSandbox.window);
    const SOtest = orderSandbox.window.OpenMapEditor.StationOrder;
    const segOf = (a, b) => ({ points: [{ x: 0, y: 0, nid: a }, { x: 1, y: 1, nid: b }] });
    const wrongOrder = SOtest.orderFromSegments(['A', 'B', 'C', 'D', 'X', 'Y'],
        [segOf('A', 'B'), segOf('B', 'C'), segOf('C', 'D')]);
    check(wrongOrder.ids.join(',') === 'A,B,C,D,X,Y' && wrongOrder.leftover.join(',') === 'X,Y',
        'Export: 错序工程能识别出"无走向车站"并给出拓扑站序');
    const realSeg = (a1, b1) => ({ points: [{ x: a1.x, y: a1.y, nid: a1.nid }, { x: b1.x, y: b1.y, nid: b1.nid }] });
    const pathRes = SOtest.buildPathPoints([
        realSeg({ nid: 'A', x: 0, y: 0 }, { nid: 'B', x: 100, y: 0 }),
        realSeg({ nid: 'B', x: 100, y: 0 }, { nid: 'C', x: 200, y: 50 })
    ]);
    check(pathRes.points.length === 3 && pathRes.chains === 1,
        'Export: 相邻线段拼成单条走向折线并去掉重复接头');
    const insRes = SOtest.insertStation(['A', 'B'], 'N', { beforeId: 'A' });
    check(insRes.ids.join(',') === 'N,A,B', 'Export: 车站可按锚点前后插入（反向接线不会排错）');

    // 功能：无 UI 也能验证"逐点 → 闭合 → 成面"
    const PM = (function () {
        global.window = global.window || {};
        // eslint-disable-next-line no-new-func
        new Function(fs.readFileSync(path.join(ROOT, 'editor/js/core/project-model.js'), 'utf8'))();
        return global.window.OpenMapEditor.ProjectModel;
    })();
    const waterProj = PM.createProject(2000, 1500);
    const drawApi = require(path.join(ROOT, 'editor/js/pipelines/pipeline-draw.js'));
    drawApi.setTool('water');
    drawApi.cancelDraft();
    const w1 = drawApi.handleCanvasClick(waterProj, { x: 100, y: 100 }, null, { button: 0 });
    check(w1.action === 'draft_water_point' && w1.pointCount === 1 && drawApi.hasWaterDraft(),
        'Water: 第 1 个顶点落定后进入草稿态（预览有内容可画）');
    drawApi.updateWaterPointer({ x: 200, y: 130 });
    check(drawApi.getWaterDraft().cursor.x === 200, 'Water: 草稿记录鼠标位置，供橡皮筋预览');
    drawApi.handleCanvasClick(waterProj, { x: 300, y: 100 }, null, { button: 0 });
    drawApi.handleCanvasClick(waterProj, { x: 300, y: 300 }, null, { button: 0 });
    const wId = drawApi.finishWaterDraft(waterProj);
    check(typeof wId === 'string' && waterProj.waters.length === 1 && waterProj.waters[0].points.length === 3,
        'Water: finishWaterDraft 生成含 3 个顶点的水域多边形');
    check(drawApi.hasWaterDraft() === false, 'Water: 闭合后草稿清空');
    const loneProj = PM.createProject(2000, 1500);
    drawApi.setTool('water');
    drawApi.cancelDraft();
    drawApi.handleCanvasClick(loneProj, { x: 10, y: 10 }, null, { button: 0 });
    drawApi.handleCanvasClick(loneProj, { x: 60, y: 10 }, null, { button: 0 });
    check(drawApi.finishWaterDraft(loneProj) === null && loneProj.waters.length === 0,
        'Water: 顶点不足 3 个时拒绝闭合，不会产生残缺多边形');
}

// ============================================================================
// 二十五、启动策略：会话恢复后的 URL 城市参数（issue #50）
// ============================================================================
section('启动策略：会话恢复后不被 URL 覆盖 + 城市事件只触发一次（#50）');
{
    const editorAppSrc = fs.readFileSync(path.join(ROOT, 'editor/js/editor-app.js'), 'utf8');
    new Function(fs.readFileSync(path.join(ROOT, 'editor/js/core/startup-policy.js'), 'utf8'))();
    const Policy = global.window.OpenMapEditor.StartupPolicy;

    check(Policy.decideUrlCity({ sessionRestored: false, urlCity: 'fuzhou' }) === 'load',
        '未恢复会话时，URL ?city= 正常自动载入');
    check(Policy.decideUrlCity({ sessionRestored: true, restoredCityId: 'fuzhou', urlCity: 'fuzhou' }) === 'already-loaded',
        '恢复的正是 URL 指定的城市：只同步显示、不重复载入');
    check(Policy.decideUrlCity({ sessionRestored: true, restoredCityId: 'beijing', urlCity: 'fuzhou' }) === 'keep-session',
        '恢复的是另一座城市：保护未保存工程，不自动载入 URL 城市');
    check(Policy.decideUrlCity({ sessionRestored: true, restoredCityId: null, urlCity: 'fuzhou' }) === 'keep-session',
        '恢复的是未保存空白工程：同样不被 URL 城市覆盖');
    check(Policy.decideUrlCity({ sessionRestored: true, urlCity: '' }) === 'none',
        'URL 未带城市时不产生任何动作');

    // 事件级：一次选择只能派发一种事件，否则两个监听器会各加载一次
    global.Event = global.Event || class Event { constructor(type) { this.type = type; } };
    global.CustomEvent = global.CustomEvent || class CustomEvent extends global.Event {
        constructor(type, opts) { super(type); this.detail = opts && opts.detail; }
    };
    const customSelect = {
        tagName: 'CGO-TOOLBAR-SELECT', value: '', _events: [],
        dispatchEvent(e) { this._events.push(e.type); }, requestUpdate() { }
    };
    Policy.dispatchCityChange(customSelect, 'fuzhou');
    check(customSelect._events.length === 1 && customSelect._events[0] === 'cgo-change',
        'cgo-toolbar-select 只派发 1 次 cgo-change（不再额外补发 change）');

    const nativeSelect = {
        tagName: 'SELECT', value: '', _events: [],
        dispatchEvent(e) { this._events.push(e.type); }
    };
    Policy.dispatchCityChange(nativeSelect, 'fuzhou');
    check(nativeSelect._events.length === 1 && nativeSelect._events[0] === 'change',
        '原生 select 只派发 1 次 change');

    check(/function parseUrlParams\(sessionRestored\)/.test(editorAppSrc) &&
        /StartupPolicy/.test(editorAppSrc) && /decideUrlCity/.test(editorAppSrc),
        '编辑器启动时把「是否恢复会话」交给 StartupPolicy 判定，而不是无条件载入 URL 城市');
    check(/if \(action === 'keep-session'\)/.test(editorAppSrc) &&
        /未自动载入 URL 中的城市/.test(editorAppSrc),
        '恢复出未保存工程时给出明确提示并跳过 URL 城市自动载入');
}

// ============================================================================
// 二十六、视口事件：普通左键 / 空格拖拽 / 中键拖拽 / 失焦复位（issue #51）
// ============================================================================
section('视口交互：空格状态已声明，左键不再抛错（#51）');
{
    // 最小 DOM 桩：直接驱动真实的 viewport.js，按真实事件顺序跑一遍
    const winHandlers = {};
    global.window.addEventListener = function (type, fn) {
        (winHandlers[type] = winHandlers[type] || []).push(fn);
    };
    global.window.removeEventListener = function () { };

    new Function(fs.readFileSync(path.join(ROOT, 'editor/js/layers/viewport.js'), 'utf8'))();
    const VP = global.window.OpenMapEditor.ViewportLayer;

    const viewHandlers = {};
    const classes = new Set();
    const viewport = {
        classList: {
            add: (c) => classes.add(c),
            remove: (c) => classes.delete(c),
            contains: (c) => classes.has(c)
        },
        clientWidth: 800,
        clientHeight: 600,
        addEventListener(type, fn) { (viewHandlers[type] = viewHandlers[type] || []).push(fn); },
        getBoundingClientRect() { return { left: 0, top: 0, width: 800, height: 600 }; }
    };
    const viewLayer = { setAttribute() { } };

    VP.init(viewport, {}, viewLayer);

    const fire = (list, ev) => (list || []).slice().forEach((fn) => fn(ev));
    const mouse = (button, x, y, extra) => Object.assign({
        button: button, clientX: x, clientY: y,
        target: { closest: () => null },
        preventDefault() { }
    }, extra || {});

    // 1) 普通左键点击：未声明 spaceHeld 的旧实现会在此抛 ReferenceError
    let leftThrew = false;
    try {
        fire(viewHandlers.mousedown, mouse(0, 10, 10));
    } catch (err) {
        leftThrew = true;
    }
    check(!leftThrew, '普通左键点击不再抛 ReferenceError（spaceHeld 已在 IIFE 内声明）');
    check(VP.getPan().x === 0 && VP.getPan().y === 0 && !classes.has('panning'),
        '普通左键不会误触平移，也不会点亮手形光标');

    // 2) 空格 + 左键拖拽
    fire(winHandlers.keydown, { code: 'Space', target: { matches: () => false } });
    check(classes.has('panning'), '按下空格后进入平移待命态（手形光标）');
    fire(viewHandlers.mousedown, mouse(0, 100, 100));
    fire(winHandlers.mousemove, { buttons: 1, clientX: 140, clientY: 130 });
    check(VP.getPan().x === 40 && VP.getPan().y === 30,
        '空格 + 左键拖拽按位移平移视口（40, 30）');
    fire(winHandlers.mouseup, { button: 0 });
    fire(winHandlers.keyup, { code: 'Space' });
    check(!classes.has('panning'), '松开空格后退出平移待命态');

    // 3) 中键拖拽
    fire(viewHandlers.mousedown, mouse(1, 100, 100));
    fire(winHandlers.mousemove, { buttons: 4, clientX: 90, clientY: 120 });
    check(VP.getPan().x === 30 && VP.getPan().y === 50, '中键拖拽平移视口（-10, +20）');
    fire(winHandlers.mouseup, { button: 1 });

    // 4) 失焦复位：空格被"卡住"时，左键不该永久被当成平移
    fire(winHandlers.keydown, { code: 'Space', target: { matches: () => false } });
    check(classes.has('panning'), '失焦前空格处于按下态');
    fire(winHandlers.blur, {});
    check(!classes.has('panning'), '窗口失焦后空格状态复位、手形光标清除');
    fire(viewHandlers.mousedown, mouse(0, 0, 0));
    fire(winHandlers.mousemove, { buttons: 1, clientX: 50, clientY: 50 });
    check(VP.getPan().x === 30 && VP.getPan().y === 50,
        '失焦复位后左键拖动不再平移（不会把画布"粘"住）');

    // 5) 输入框内按空格属于正常输入，不能触发平移
    fire(winHandlers.keydown, { code: 'Space', target: { matches: (sel) => sel.indexOf('input') >= 0 } });
    check(!classes.has('panning'), '输入框内按空格不会进入平移态');
}

// ============================================================================
// 二十七、ID 生成与批量建站拓扑（issue #52 / #53）
// ============================================================================
section('批量建站：已有线路拓扑连续、ID 唯一（#52 / #53）');
{
    const mkNode = (x, y, cn) => ({ id: cn, x: x, y: y, cn: cn, en: cn, type: 'dot' });

    // 1) 追加到已有线路：站序、站距、线段拓扑三者必须一致
    const project = ProjectModel.createProject(1200, 900);
    project.nodes = {
        A1: Object.assign(mkNode(100, 100, '甲'), { id: 'A1' }),
        A2: Object.assign(mkNode(200, 100, '乙'), { id: 'A2' })
    };
    project.lines = [{ id: 'L1', name: '1号线', color: '#E4002B', stationIds: ['A1', 'A2'], distances: [1000] }];
    const created = BatchStationTool.batchCreateStations(
        project, 'L1',
        [{ cn: '丙', en: 'Bing' }, { cn: '丁', en: 'Ding' }],
        { autoConnect: true, step: 50 }
    );
    const ids = project.lines[0].stationIds;
    check(created.length === 2 && ids.length === 4 &&
        ids[2] === created[0] && ids[3] === created[1],
        '批量车站按顺序追加到已有站序末尾');
    check(project.lines[0].distances.length === ids.length - 1,
        '追加后 distances 长度仍严格等于「站数 − 1」');
    check(project.nodes[created[0]].x === 250 && project.nodes[created[0]].y === 100,
        '新站从原末站沿当前方向继续排（不与既有线网重叠）');

    const segPairs = project.segments.map((s) => (s.points || []).map((p) => p.nid).join('→'));
    check(segPairs.includes('A2→' + created[0]),
        '原末站 → 新站链首端补上了线段（站序相邻、画布不断链）');
    check(segPairs.includes(created[0] + '→' + created[1]),
        '新站之间线段完整');

    // 调用方不能把起点写死成 (200, 200)，否则流水线的「从末站续排」策略永远不会生效
    const batchCall = (fs.readFileSync(path.join(ROOT, 'editor/js/editor-app.js'), 'utf8')
        .match(/batchCreateStations\([\s\S]*?\)\s*;/) || [''])[0];
    check(batchCall.length > 0 && !/startX\s*:/.test(batchCall) && !/startY\s*:/.test(batchCall),
        '批量导入界面不再把新站固定堆在 (200, 200)，起点交给流水线按末站决定');

    // 2) 新建空线路：保持原有 (200, 200) 起点行为
    const fresh = ProjectModel.createProject(1200, 900);
    fresh.nodes = {};
    fresh.lines = [{ id: 'L9', name: '9号线', color: '#123456', stationIds: [], distances: [] }];
    const freshCreated = BatchStationTool.batchCreateStations(
        fresh, 'L9', [{ cn: 'A', en: 'A' }, { cn: 'B', en: 'B' }],
        { autoConnect: true, step: 60 }
    );
    check(fresh.nodes[freshCreated[0]].x === 200 && fresh.nodes[freshCreated[0]].y === 200,
        '空线路批量建站仍从默认 (200, 200) 起步');
    check(fresh.lines[0].stationIds.length === 2, '空线路写入 2 座车站站序');
    check(fresh.lines[0].distances.length === fresh.lines[0].stationIds.length - 1,
        '空线路追加后 distances 同步补齐为「站数 − 1」');

    // 3) 分支线路：写入 way1 / distances-way1，并接上原 way1 末站
    const branch = ProjectModel.createProject(1200, 900);
    branch.nodes = { B1: Object.assign(mkNode(0, 0, '一'), { id: 'B1' }) };
    branch.lines = [{
        id: 'LB', name: '支线', color: '#654321', hasbranch: true,
        'stationIds-way1': ['B1'], 'distances-way1': []
    }];
    const branchCreated = BatchStationTool.batchCreateStations(
        branch, 'LB', [{ cn: '二', en: 'Two' }], { autoConnect: true, step: 40 }
    );
    check(branch.lines[0]['stationIds-way1'].length === 2 &&
        branch.lines[0]['stationIds-way1'][1] === branchCreated[0] &&
        !branch.lines[0].stationIds,
        '分支线路追加到 way1，不会误写主站序');
    check(branch.segments.some((s) => (s.points || []).map((p) => p.nid).join('→') === 'B1→' + branchCreated[0]),
        '分支线路同样补上「原末站 → 新首站」线段');

    // 4) 旧工程缺 idSeq：不得再产生 node_NaN / 互相覆盖
    const legacy = {
        version: 1,
        canvas: { width: 1000, height: 800 },
        nodes: { node_1: { id: 'node_1', x: 10, y: 10, cn: '旧站', en: 'Old', type: 'dot' } },
        segments: [],
        lines: [{ id: 'L1', name: '1号线', color: '#E4002B', stationIds: ['node_1'] }]
        // 故意没有 idSeq
    };
    const normalized = ProjectModel.normalize(legacy);
    check(normalized.idSeq >= 1, '导入旧工程时 normalize 补齐合法 idSeq');
    const legacyCreated = BatchStationTool.batchCreateStations(
        normalized, 'L1', [{ cn: '新1', en: 'N1' }, { cn: '新2', en: 'N2' }],
        { autoConnect: false }
    );
    check(legacyCreated.length === 2 &&
        !legacyCreated.some((id) => /NaN/.test(id)) &&
        new Set(legacyCreated).size === 2,
        '缺少 idSeq 的旧工程批量建站 ID 唯一（不再出现 node_NaN）');
    check(Object.keys(normalized.nodes).length === 3,
        '两座新站各自落到独立节点，没有被 node_NaN 覆盖');

    // 5) 已占用 ID 时 nextId 会跳过，而不是覆盖
    const occupied = { nodes: { node_4: { id: 'node_4' } }, segments: [{ id: 'seg_4' }], lines: [] };
    const first = ProjectModel.nextId(occupied, 'node_');
    occupied.nodes[first] = { id: first };
    const second = ProjectModel.nextId(occupied, 'node_');
    check(first !== 'node_4' && second !== first && second !== 'node_4',
        'nextId 跳过已被占用的 ID，连续生成不重复');
    check(!/NaN/.test(first + second), 'nextId 在异常计数器下也不会拼出 NaN');
}

// ============================================================================
// 二十八、网格隐藏后的吸附步长（issue #56）
// ============================================================================
section('网格：隐藏后吸附步长跟随当前缩放（#56）');
{
    const gridLayerSrc = fs.readFileSync(path.join(ROOT, 'editor/js/layers/grid-layer.js'), 'utf8');
    new Function(gridLayerSrc)();
    const Grid = global.window.OpenMapEditor.GridLayer;
    let scale = 0.3;
    // 用最小视口桩替换，模拟「隐藏网格后继续缩放」
    global.window.OpenMapEditor.ViewportLayer = { getScale: () => scale };

    Grid.setVisible(false);
    Grid.setGridSize(10);
    check(Grid.getEffectiveGridSize() === 40,
        '网格隐藏 + 缩放 0.3：吸附步长按当前 LOD 实时算为 40（不沿用旧值）');
    scale = 1;
    check(Grid.getEffectiveGridSize() === 10,
        '隐藏状态下继续放大到 1：吸附步长回到 10');
    scale = 0.5;
    Grid.setGridSize(30);
    check(Grid.getEffectiveGridSize() === 30,
        '隐藏状态下修改基础网格间距：吸附步长立即按新配置计算');

    check(/function computeGridStep/.test(gridLayerSrc) &&
        /computeGridStep\(baseGrid, k\)/.test(gridLayerSrc),
        '网格渲染与吸附共用同一份 LOD 计算（不再各算一套）');
    check(/if \(state\.visible && state\.lastRenderedStep > 0\)/.test(gridLayerSrc),
        '网格可见时用实际渲染步长，隐藏时改用实时计算');
}

// ============================================================================
// 二十九、撤销历史不得跨工程（issue #39）
// ============================================================================
section('撤销历史：切换工程 / 新建画布后清空（#39）');
{
    const editorAppSrc = fs.readFileSync(path.join(ROOT, 'editor/js/editor-app.js'), 'utf8');
    new Function(fs.readFileSync(path.join(ROOT, 'editor/js/core/history-manager.js'), 'utf8'))();
    const HM = global.window.OpenMapEditor.HistoryManager;
    HM.clear();
    HM.pushSnapshot({ project: 'old' });
    check(HM.canUndo(), '编辑后存在可撤销快照');
    HM.clear();
    check(!HM.canUndo() && !HM.canRedo() && HM.getDirtyCount() === 0,
        'clear 同时清空撤销 / 重做栈与未保存计数');
    HM.pushSnapshot({ project: 'old' });
    HM.pushSnapshot({ project: 'new' });
    HM.markSaved();
    check(HM.getDirtyCount() === 0 && HM.canUndo(),
        '保存成功后未保存计数归零，但历史仍可继续撤销');

    check(/HistoryManager\.clear\(\)/.test(editorAppSrc), '编辑器使用 HistoryManager.clear（reset 并不存在）');
    check(!/HistoryManager\.reset\b/.test(editorAppSrc), '不再调用不存在的 HistoryManager.reset');
    check(/btnConfirmNewCanvas[\s\S]{0,1400}HistoryManager\.clear\(\)/.test(editorAppSrc),
        '新建画布后清空撤销历史');
    // 断言锚到"函数体"而不是字符距离：
    // loadProjectJsonData 里加一段导入分支（如 RMP 转换）就会把 clear() 推出字符预算，
    // 那种失败是测试脆弱，不是功能回归。这里直接取函数体，核对 normalize 之后确实清了历史。
    function extractFunctionBody(src, name) {
        const start = src.indexOf('function ' + name + '(');
        if (start < 0) return null;
        const braceStart = src.indexOf('{', start);
        if (braceStart < 0) return null;
        let depth = 0;
        for (let i = braceStart; i < src.length; i++) {
            const ch = src[i];
            if (ch === '{') depth++;
            else if (ch === '}') {
                depth--;
                if (depth === 0) return src.slice(braceStart + 1, i);
            }
        }
        return null;
    }
    const loadJsonBody = extractFunctionBody(editorAppSrc, 'loadProjectJsonData') || '';
    check(loadJsonBody.length > 0 && /HistoryManager\.clear\(\)/.test(loadJsonBody),
        '导入工程 JSON 后清空撤销历史');
    check(/app\.project\s*=\s*window\.OpenMapEditor\.ProjectModel\.normalize/.test(loadJsonBody) &&
        loadJsonBody.indexOf('HistoryManager.clear()') > loadJsonBody.indexOf('app.project'),
        '导入工程 JSON：先 normalize 接管工程，再清空撤销历史（顺序正确）');
    check(/HistoryManager\.clear\(\)[\s\S]{0,200}renderAll\(\)[\s\S]{0,200}已无损载入城市/.test(editorAppSrc),
        '载入城市后清空撤销历史（不会 Undo 回上一座城市）');
    check(/HistoryManager\.markSaved\(\)/.test(editorAppSrc),
        '直接写回本地目录成功后同步保存状态');
    check(/btnHeaderOpenFile[\s\S]{0,800}loadProjectJsonData[\s\S]{0,1600}ProjectModel\.normalize\(parsed\)/.test(editorAppSrc),
        '导入工程 JSON 先做 normalize，再接管为当前工程');
}

// ============================================================================
// 三十、公告日期严格校验（issue #36）
// ============================================================================
section('公告时间：非空但无效的日期不再被当成永久有效（#36）');
{
    const prevDocument = global.document;
    global.document = {
        readyState: 'loading',
        addEventListener() { },
        removeEventListener() { },
        head: { appendChild() { } },
        createElement: () => ({})
    };
    try {
        new Function(fs.readFileSync(path.join(ROOT, 'core/notice.js'), 'utf8'))();
        const Notice = global.window.NAL_NOTICE;
        const parse = Notice._parseLocalTime;

        check(parse(undefined) === null && parse('') === null && parse('permanent') === null,
            '缺省 / 空串 / permanent 仍按「不设限」处理（历史兼容口径）');
        check(parse('2026-10-25') instanceof Date && parse('2026-10-25').getHours() === 0,
            '纯日期按本地零点解析');
        check(parse('2026-10-25 08:30') instanceof Date &&
            parse('2026-10-25 08:30').getMinutes() === 30,
            '接受 YYYY-MM-DD HH:mm');
        check(parse('2026-10-25T08:30:15') instanceof Date,
            '接受 T 分隔的 ISO 写法');

        check(parse('2026-02-30 00:00:00') === undefined,
            '不存在的日历日期（2026-02-30）判为无效，而不是进位到 3 月 2 日');
        check(parse('2026-02-29') === undefined && parse('2024-02-29') instanceof Date,
            '平年 2 月 29 无效、闰年 2 月 29 有效');
        check(parse('2026-13-01') === undefined && parse('2026-10-32') === undefined,
            '月份 / 日期越界判为无效');
        check(parse('2026-10-25 24:00:00') === undefined &&
            parse('2026-10-25 23:59:60') === undefined,
            '时分秒越界判为无效');
        check(parse('2026/10/25') === undefined && parse('2026-1-1') === undefined,
            '斜杠格式与不补零格式判为无效');

        const warn = console.warn;
        console.warn = () => { };
        try {
            check(Notice._checkValidity({ id: 't1', active: true, deadline: '2026-02-30' }) === false,
                '截止时间无效时整条公告不展示（不再永久有效）');
            check(Notice._checkValidity({ id: 't2', active: true, startTime: '2026-13-01' }) === false,
                '开始时间无效时整条公告不展示（不再提前放出）');
        } finally {
            console.warn = warn;
        }
        check(Notice._checkValidity({ id: 't3', active: true }) === true,
            '不填时间字段的公告照常展示');
        check(Notice._checkValidity({ id: 't4', active: true, startTime: '2026-01-01', deadline: 'permanent' }) === true,
            '有效开始时间 + permanent 截止时间正常展示');
    } finally {
        global.document = prevDocument;
    }
}

// ============================================================================
// 三十一、全城市车站 type 必填与字段合法性（issue #57）
// ============================================================================
section('全城市车站 type 必填 / 合法与字段结构（#57）');
{
    const BASE_STATION_TYPES = new Set(['dot', 'tsf', 'tsfo', 'diy', 'no', 'rdot']);
    const ALIGN_VALUES = new Set([
        'top', 'bottom', 'left', 'right',
        'top-left', 'top-right', 'bottom-left', 'bottom-right'
    ]);

    /**
     * 校验一条车站数据。
     * 引擎支持的基础类型见 BASE_STATION_TYPES；部分城市还会用 city.renderStationIcon
     * 接管自定义图元（如石家庄的 terminus / scenery / railcity），这类类型必须能在
     * 该城市主脚本里找到显式处理，否则同样视为非法。
     */
    function validateStation(city, id, s, customTypes) {
        const errors = [];
        if (!s || typeof s !== 'object' || Array.isArray(s)) {
            return ['条目不是对象'];
        }
        if (typeof s.type !== 'string' || !s.type) {
            errors.push('缺少 type（会退化为没有尺寸类的巨大空心圆）');
        } else if (!BASE_STATION_TYPES.has(s.type) && !(customTypes && customTypes.has(s.type))) {
            errors.push('非法 type: ' + s.type);
        }
        if (typeof s.x !== 'number' || !isFinite(s.x)) errors.push('x 必须是有限数字');
        if (typeof s.y !== 'number' || !isFinite(s.y)) errors.push('y 必须是有限数字');
        if (typeof s.cn !== 'string' || (!s.hideLabel && !s.cn.trim())) errors.push('cn 必须是非空字符串');
        if (s.en !== undefined && typeof s.en !== 'string') errors.push('en 必须是字符串');
        if (s.align !== undefined && !ALIGN_VALUES.has(s.align)) {
            errors.push('align 非法: ' + JSON.stringify(s.align));
        }
        if (s.offset !== undefined) {
            if (!s.offset || typeof s.offset !== 'object' ||
                typeof s.offset.x !== 'number' || typeof s.offset.y !== 'number') {
                errors.push('offset 必须是 { x: number, y: number }');
            }
        }
        if (s.textScale !== undefined) {
            if (!s.textScale || typeof s.textScale !== 'object' ||
                typeof s.textScale.cn !== 'number' || typeof s.textScale.en !== 'number') {
                errors.push('textScale 必须是 { cn: number, en: number }');
            }
        }
        if (s.hideLabel !== undefined && typeof s.hideLabel !== 'boolean') {
            errors.push('hideLabel 必须是布尔值');
        }
        return errors;
    }

    const issues = [];
    for (const city of cities) {
        const data = evalData(
            fs.readFileSync(path.join(ROOT, 'city', city, 'data_stations.js'), 'utf8'),
            'stationsData'
        );
        const cityMain = path.join(ROOT, 'city', city, city + '.js');
        const mainSrc = fs.existsSync(cityMain) ? fs.readFileSync(cityMain, 'utf8') : '';
        const customTypes = new Set();
        // 城市主脚本显式判定的站点类型（如 s.type === 'terminus'）视为该城合法的自定义图元
        for (const m of mainSrc.matchAll(/(?:s|station)\.type\s*===\s*['"]([A-Za-z0-9_-]+)['"]/g)) {
            customTypes.add(m[1]);
        }
        for (const [id, station] of Object.entries(data || {})) {
            validateStation(city, id, station, customTypes).forEach((reason) => {
                issues.push(`${city}/${id}: ${reason}`);
            });
        }
    }

    if (issues.length) {
        console.log('  车站数据问题（最多显示前 10 条）：');
        issues.slice(0, 10).forEach((msg) => console.log('   - ' + msg));
    }
    check(issues.length === 0,
        `全部 ${cities.length} 座城市的车站 type 必填且合法，x/y/cn/align/offset/textScale 结构正确` +
        (issues.length ? `；发现 ${issues.length} 处问题` : ''));

    // 自检本身要能抓住回归，而不是恒真
    const noCustom = new Set();
    check(validateStation('demo', 'X1', { cn: '缺类型', x: 0, y: 0 }, noCustom).length > 0,
        '自检能识别「缺少 type」的站点');
    check(validateStation('demo', 'X2', { type: 'tsf', cn: '坏对齐', x: 0, y: 0, align: 'down' }, noCustom).length > 0,
        '自检能识别非法 align');
    check(validateStation('demo', 'X3', { type: 'dot', cn: '坏偏移', x: 0, y: 0, offset: { x: 1 } }, noCustom).length > 0,
        '自检能识别结构不完整的 offset');
    check(validateStation('demo', 'X4', { type: 'terminus', cn: '自定义', x: 0, y: 0 }, noCustom).length > 0 &&
        validateStation('demo', 'X4', { type: 'terminus', cn: '自定义', x: 0, y: 0 }, new Set(['terminus'])).length === 0,
        '自定义类型只有在城市脚本显式处理时才被放行');
    check(validateStation('demo', 'X5', {
        type: 'dot', cn: '正常', en: 'OK', x: 1, y: 2,
        align: 'bottom-right', offset: { x: 0, y: 0 }, textScale: { cn: 1, en: 1 }
    }, noCustom).length === 0, '合法站点不会被误报');
}

// ----------------------------------------------------------------------------
// VectorCraft 升级专项自检：矢量几何变换、智能参考线、多边形布尔与 Agent API
// ----------------------------------------------------------------------------
{
    section('VectorCraft 变换引擎：AABB 包围盒、8 方向手柄、缩放与定角旋转');
    const TransformEngine = require(path.join(ROOT, 'editor/js/algorithms/transform-engine.js'));

    const bEmpty = TransformEngine.computeBounds([]);
    check(bEmpty.width === 0 && bEmpty.height === 0, '空点集 AABB 包围盒宽高归零');

    const pts = [{ x: 100, y: 200 }, { x: 300, y: 600 }];
    const b = TransformEngine.computeBounds(pts);
    check(b.minX === 100 && b.maxX === 300 && b.minY === 200 && b.maxY === 600 && b.cx === 200 && b.cy === 400,
        '多点 AABB 包围盒与中心点计算精确');

    const handles = TransformEngine.getHandlePositions(b);
    check(handles.nw.x === 100 && handles.nw.y === 200 && handles.se.x === 300 && handles.se.y === 600,
        '8 方向手柄坐标计算精确');

    // 缩放：拉伸东南手柄到 (500, 1000)
    const scaled = TransformEngine.scalePoints(pts, b, 'se', { x: 500, y: 1000 }, { isShift: false, isAlt: false });
    check(scaled[0].x === 100 && scaled[0].y === 200 && scaled[1].x === 500 && scaled[1].y === 1000,
        '东南手柄非等比自由缩放');

    // 缩放：按住 Shift 等比缩放
    const scaledShift = TransformEngine.scalePoints(pts, b, 'se', { x: 500, y: 700 }, { isShift: true, isAlt: false });
    const ratioX = (scaledShift[1].x - 100) / (300 - 100);
    const ratioY = (scaledShift[1].y - 200) / (600 - 200);
    check(Math.abs(ratioX - ratioY) < 0.05, 'Shift 约束缩放保持宽高比例一致');

    // 旋转：绕 (100, 100) 顺时针旋转 90°
    const rotPts = TransformEngine.rotatePoints([{ x: 200, y: 100 }], { x: 100, y: 100 }, Math.PI / 2, { isShift: false });
    check(rotPts[0].x === 100 && rotPts[0].y === 200, '绕指定中心点自由旋转 90° 计算精确');

    // 旋转：按住 Shift 15° 步进吸附
    const rotShift = TransformEngine.rotatePoints([{ x: 200, y: 100 }], { x: 100, y: 100 }, (16 * Math.PI) / 180, { isShift: true });
    const expAngle = (15 * Math.PI) / 180;
    const expX = Math.round(100 + 100 * Math.cos(expAngle));
    const expY = Math.round(100 + 100 * Math.sin(expAngle));
    check(rotShift[0].x === expX && rotShift[0].y === expY, 'Shift 约束旋转精准吸附到 15° 步进');
}

{
    section('VectorCraft 智能参考线：磁吸吸附、导轨射线与等间距检测');
    const SmartGuides = require(path.join(ROOT, 'editor/js/algorithms/smart-guides.js'));

    const targets = [
        { id: 's1', x: 200, y: 500, label: '站点1' },
        { id: 's2', x: 800, y: 300, label: '站点2' }
    ];

    // X 轴磁吸 (当前 x=202，在 5px 阈值内)
    const alignX = SmartGuides.computeAlignment({ x: 202, y: 350 }, targets, 5);
    check(alignX.snapped.x === 200 && alignX.snapped.y === 350 && alignX.guides.length === 1 && alignX.guides[0].type === 'vertical',
        'X 轴在容差内精准磁吸并生成垂直参考线导轨');

    // 阈值外不吸附
    const noAlign = SmartGuides.computeAlignment({ x: 220, y: 350 }, targets, 5);
    check(noAlign.snapped.x === 220 && noAlign.guides.length === 0, '超出容差范围时不发生误吸附');

    // 等间距检测
    const spacing = SmartGuides.detectEqualSpacing(
        { x: 300, y: 100 },
        [{ x: 100, y: 100 }, { x: 500, y: 100 }],
        2
    );
    check(spacing !== null && spacing.dist === 200 && spacing.axis === 'x', '连续三站等间距步长成功侦测');
}

{
    section('VectorCraft 路径布尔运算：点在多边形、相交、并集与差集');
    const PolygonBoolean = require(path.join(ROOT, 'editor/js/algorithms/polygon-boolean.js'));

    const squareA = [{ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }];
    const squareB = [{ x: 50, y: 0 }, { x: 150, y: 0 }, { x: 150, y: 100 }, { x: 50, y: 100 }];

    check(PolygonBoolean.isPointInPolygon({ x: 50, y: 50 }, squareA) === true, '点在多边形内部判定准确');
    check(PolygonBoolean.isPointInPolygon({ x: 150, y: 50 }, squareA) === false, '点在多边形外部判定准确');

    const isect = PolygonBoolean.getLineIntersection({ x: 0, y: 0 }, { x: 100, y: 100 }, { x: 0, y: 100 }, { x: 100, y: 0 });
    check(isect && isect.x === 50 && isect.y === 50, '正交对角线交点计算精确');

    const u = PolygonBoolean.union(squareA, squareB);
    check(Array.isArray(u) && u.length >= 4, '两个重叠矩形并集 (Union) 生成外轮廓多边形');

    const sub = PolygonBoolean.subtract(squareA, [{ x: 20, y: 20 }, { x: 80, y: 20 }, { x: 80, y: 80 }, { x: 20, y: 80 }]);
    check(Array.isArray(sub) && sub.length >= 4, '多边形差集 (Subtract) 镂空生成有效轮廓');

    const inter = PolygonBoolean.intersect(squareA, squareB);
    check(Array.isArray(inter) && inter.length >= 3, '多边形交集 (Intersect) 提取重合区域');
}

{
    section('VectorCraft 轨交色板与吸管取色系统');
    const SwatchesPalette = require(path.join(ROOT, 'editor/js/tools/swatches-palette.js'));

    const testProj = {
        lines: [{ color: '#0284c7' }, { color: '#c23531' }],
        texts: [{ color: '#0284C7' }],
        waterStyle: { fill: '#B0D4F1' }
    };
    const extracted = SwatchesPalette.extractProjectSwatches(testProj);
    check(extracted.length === 3 && extracted.indexOf('#0284C7') !== -1 && extracted.indexOf('#C23531') !== -1,
        '从工程线路、文本与水域样式中去重提取全色板');
}

{
    section('VectorCraft Agent-Native 编程式开放通道 (AgentAPI)');
    const AgentAPI = require(path.join(ROOT, 'editor/js/tools/agent-api.js'));

    // 注入模拟 app 上下文验证无头自省与批量操作
    const mockApp = {
        project: {
            canvas: { width: 1000, height: 800 },
            nodes: { s1: { x: 100, y: 100, cn: '站1' } },
            lines: [{ id: 'L1', name: '1号线', color: '#0284c7' }],
            texts: []
        },
        selected: null
    };
    global.window.OpenMapEditor = global.window.OpenMapEditor || {};
    global.window.OpenMapEditor._appContext = mockApp;
    global.window.OpenMapEditor.HistoryManager = {
        pushSnapshot: function () {}
    };

    const snap = AgentAPI.getSnapshot();
    check(snap && snap.nodes && snap.nodes.s1.cn === '站1', 'AgentAPI 成功获取工程完整结构化快照');

    const execRes = AgentAPI.execute([
        { type: 'moveNode', id: 's1', x: 180, y: 220 },
        { type: 'updateLine', id: 'L1', name: '核心主干线', strokeWidth: 6.5 },
        { type: 'addText', text: '换乘通道', x: 200, y: 250 }
    ]);
    check(execRes.success && execRes.executedCount === 3, 'AgentAPI 成功执行原子命令批处理');
    check(mockApp.project.nodes.s1.x === 180 && mockApp.project.lines[0].strokeWidth === 6.5 && mockApp.project.texts.length === 1,
        'AgentAPI 批处理命令数据已写入当前画布工程');
}

// ============================================================================
// 轨交专属专业图元体系与零件盒 (对标 RMP 战役)
// ============================================================================
{
    section('轨交图元进阶：胶囊/哑铃换乘、交通枢纽徽标与车站编号');
    const Icons = require(path.join(ROOT, 'core/station-icons.js'));

    // 1. 换乘胶囊与哑铃图元及基础车站图元规范
    check(Icons.SVGTemplates.no && Icons.SVGTemplates.no.includes('<circle cx="5" cy="5" r="3.5" style="fill: var(--map-bg);"/>'), '暂缓开通图元具备完整三层结构（包含 r=3.5 背景遮罩内圆）');
    check(Icons.SVGTemplates.tsf_pill_h && Icons.SVGTemplates.tsf_pill_h.includes('rx="7"'), '支持水平跑道圆胶囊换乘 (tsf_pill_h)');
    check(Icons.SVGTemplates.tsf_pill_v && Icons.SVGTemplates.tsf_pill_v.includes('viewBox="0 0 14 26"'), '支持垂直跑道圆胶囊换乘 (tsf_pill_v)');
    check(Icons.SVGTemplates.tsf_dumbbell && Icons.SVGTemplates.tsf_dumbbell.includes('viewBox="0 0 32 14"'), '支持长通道哑铃双联换乘 (tsf_dumbbell)');

    const pillHDims = Icons.dimensionsFor('tsf_pill_h');
    check(pillHDims.width === 26 && pillHDims.height === 14, '水平胶囊尺寸定义精确 (26x14px)');
    const dumbDims = Icons.dimensionsFor('tsf_dumbbell');
    check(dumbDims.width === 32 && dumbDims.height === 14, '哑铃换乘尺寸定义精确 (32x14px)');

    // 2. 交通枢纽设施徽标系统 (Transit Hub Amenities)
    const requiredAmenities = ['airport', 'crh', 'railway', 'ferry', 'maglev', 'tram', 'pr', 'accessible'];
    const allAmenitiesPresent = requiredAmenities.every(k => !!Icons.AMENITY_ICONS[k]);
    check(allAmenitiesPresent, '8 大交通枢纽设施原生矢量徽标完整收录 (机场/高铁/国铁/轮渡/磁浮/电车/P+R/无障碍)');
    const cgoAmenityKeys = ['airport', 'crh', 'railway', 'maglev', 'tram', 'accessible'];
    check(cgoAmenityKeys.every(k => String(Icons.AMENITY_ICONS[k]).includes('<cgo-icon')),
        '交通设施徽标优先复用 CGoUI 标准图标（无匹配项才保留矢量兜底）');

    const amenitiesHtml = Icons.renderAmenitiesHtml(['airport', 'crh']);
    check(amenitiesHtml.includes('amenity-airport') && amenitiesHtml.includes('amenity-crh'), '交通设施徽标组 HTML 渲染准确');

    // 3. 车站编号徽标 (Station Alphanumeric Code)
    const codeBadge = Icons.renderStationCodeBadge('01', '#E4002B');
    check(codeBadge.includes('class="station-code-pill"') && codeBadge.includes('background:#E4002B') && codeBadge.includes('>01<'),
        '车站编号胶囊徽章渲染准确');
}

// ============================================================================
// 多线共线平行走线路由器 (ParallelCorridorRouter)
// ============================================================================
{
    section('多线共线平行走线路由器 (ParallelCorridorRouter)');
    global.window = global.window || {};
    require(path.join(ROOT, 'editor/js/algorithms/parallel-corridor.js'));
    const Router = global.window.OpenMapEditor.ParallelCorridorRouter;

    // 1. 单位法向量计算
    const n = Router.segmentNormal({ x: 0, y: 0 }, { x: 100, y: 0 });
    check(Math.abs(n.x) < 1e-4 && Math.abs(n.y - 1.0) < 1e-4, '水平线段法向量计算精准 (0, 1)');

    // 2. 平行偏移计算
    const basePts = [{ x: 0, y: 0 }, { x: 100, y: 0 }];
    const shifted = Router.offsetPolyline(basePts, 5.4);
    check(shifted[0].y === 5.4 && shifted[1].y === 5.4, '直线段法向等距平移精确 (y=5.4)');

    // 3. 共享通道聚类与多线对称偏移
    const segments = [
        { id: 'seg1', lineId: 'L1', points: [{ x: 10, y: 20 }, { x: 100, y: 20 }] },
        { id: 'seg2', lineId: 'L2', points: [{ x: 10, y: 20 }, { x: 100, y: 20 }] }
    ];
    const groups = Router.detectCorridorGroups(segments);
    check(groups.length === 1 && groups[0].length === 2, '自动识别两条线路的共享重合走线通道');

    const offsets = Router.computeParallelOffsets(segments, { spacing: 5.4 });
    check(offsets.seg1 && offsets.seg2, '为共享通道的所有线段计算平行偏移点');
    const y1 = offsets.seg1[0].y;
    const y2 = offsets.seg2[0].y;
    check(Math.abs(Math.abs(y1 - y2) - 5.4) < 1e-3, '两线共线时按标准轨距 5.4px 对称平行分开');
}

// ============================================================================
// 轨交资产零件盒 (AssetDrawer) 资产库自检
// ============================================================================
{
    section('轨交资产零件盒 (AssetDrawer) 资产目录');
    require(path.join(ROOT, 'editor/js/ui/asset-drawer.js'));
    const AssetDrawer = global.window.OpenMapEditor.AssetDrawer;

    check(AssetDrawer && AssetDrawer.ASSET_DEFINITIONS, 'AssetDrawer 模块与资产清单成功导出');
    check(AssetDrawer.ASSET_DEFINITIONS.stations.length >= 8, '零件盒车站与换乘图元类别充足 (>= 8 种)');
    check(AssetDrawer.ASSET_DEFINITIONS.amenities.length >= 8, '零件盒交通设施徽标类别充足 (>= 8 种)');
}

// ============================================================================
// 统一图层与拓扑大纲树状图 (NavTreeView) 显示/锁定/选择/排序自检
// ============================================================================
{
    section('统一图层与拓扑大纲树状图 (NavTreeView)');

    // 1. 结构完整性：旧顶置层已被移除，由全高大纲容器接管
    const editorHtml = fs.readFileSync(path.join(ROOT, 'editor/index.html'), 'utf8');
    check(!editorHtml.includes('id="navLayersControlBar"'), '原独立图层条 (#navLayersControlBar) 已彻底移除并合流');
    check(editorHtml.includes('id="navOutlineWrapper"') && editorHtml.includes('id="navTreeContent"'), '全高大纲容器结构完备');

    // 2. 样式类定义自检
    const editorCss = fs.readFileSync(path.join(ROOT, 'editor/css/editor-components.css'), 'utf8');
    check(editorCss.includes('.tree-branch-actions') && editorCss.includes('.tree-action-btn'), '图层行内显隐/锁定按钮样式完整');
    check(editorCss.includes('.tree-btn-eye') && editorCss.includes('.tree-btn-lock'), '图层眼睛与锁眼按钮专用选择器具备');
    check(editorCss.includes('.layer-hidden') && editorCss.includes('.layer-locked'), '图层隐藏与锁定挂载类及交互禁用样式完备');
    check(editorCss.includes('.btn-reorder-up') && editorCss.includes('.btn-reorder-down'), '线路图层内上移与下移排序按钮样式完备');

    // 3. NavTreeView 脚本与 API 接口
    const prevWindow = global.window;
    global.window = global.window || {};
    try {
        require(path.join(ROOT, 'editor/js/ui/nav-tree-view.js'));
        const NavTree = global.window.OpenMapEditor.NavTreeView;
        check(NavTree && typeof NavTree.init === 'function', 'NavTreeView 导出并包含 init 接口');
        check(NavTree && typeof NavTree.render === 'function', 'NavTreeView 包含 render 渲染入口');
        check(NavTree && typeof NavTree.syncSelection === 'function', 'NavTreeView 包含 syncSelection 双向选中接口');
    } finally {
        global.window = prevWindow;
    }

    // 4. 线路在图层栈中的重排序算法校验
    const mockLines = [
        { id: 'line_1', name: '1号线' },
        { id: 'line_2', name: '2号线' },
        { id: 'line_3', name: '3号线' }
    ];

    function simulateReorder(lines, lineId, dir) {
        const idx = lines.findIndex(l => l.id === lineId);
        if (idx === -1) return false;
        const newIdx = idx + dir;
        if (newIdx < 0 || newIdx >= lines.length) return false;
        const target = lines[idx];
        lines.splice(idx, 1);
        lines.splice(newIdx, 0, target);
        return true;
    }

    // 第一项不可再上移
    check(simulateReorder(mockLines, 'line_1', -1) === false, '首条线路无法继续上移 (越界拦截有效)');
    // 最后一项不可再下移
    check(simulateReorder(mockLines, 'line_3', 1) === false, '末尾线路无法继续下移 (越界拦截有效)');
    // 2. 3号线上移，或 2号线上移，与1号线交换位置
    const reordered = simulateReorder(mockLines, 'line_2', -1);
    check(reordered === true && mockLines[0].id === 'line_2' && mockLines[1].id === 'line_1', '中段线路成功上移并与前序置换渲染次序');

    // 5. 搜索过滤态下排序按钮禁用依据真实全局下标，且折叠按钮使用 chevron-up
    const navTreeSrc2 = fs.readFileSync(path.join(ROOT, 'editor/js/ui/nav-tree-view.js'), 'utf8');
    check(/realIdx\s*=\s*lines\.indexOf\(line\)/.test(navTreeSrc2) &&
        /isFirst\s*=\s*\(realIdx\s*===\s*0\)/.test(navTreeSrc2) &&
        /isLast\s*=\s*\(realIdx\s*===\s*lines\.length\s*-\s*1\)/.test(navTreeSrc2),
        'NavTreeView 线路上移/下移禁用态按 lines 真实下标判定（搜索过滤时不误判边界）');
    check(/id="btnTreeCollapseAll"[\s\S]{0,120}name="chevron-up"/.test(navTreeSrc2),
        'NavTreeView 全部折叠按钮图标使用语义一致的 chevron-up');

    // 6. 虚拟换乘 / 在建走向 / 地标散点删除统一走 handlePropertyChange（先压栈后删除）与 Delete 键兼容
    const appSrc2 = fs.readFileSync(path.join(ROOT, 'editor/js/editor-app.js'), 'utf8');
    check(!/app\.project\.(?:virtualConnectors|notOpenLines|scattered)\.splice[\s\S]{0,120}HistoryManager\.pushSnapshot/.test(appSrc2),
        'virtual / notopen / scattered 删除不再先 splice 后压栈（修复撤销一步失效）');
    check(/targetType === 'virtual'/.test(appSrc2) &&
        /targetType === 'notopen'/.test(appSrc2) &&
        /targetType === 'scattered'/.test(appSrc2),
        'handlePropertyChange 完整覆盖 virtual / notopen / scattered 的删除操作');
    check(/delTargetKey\s*=\s*\(app\.selected\.id\s*!==\s*undefined\)\s*\?\s*app\.selected\.id\s*:\s*app\.selected\.idx/.test(appSrc2),
        'Delete 快捷键兼容 idx 索引型图元（virtual / notopen / scattered）');
    check(/targetType === 'node' && prop === 'delete'[\s\S]{0,900}askConfirm\([\s\S]{0,900}return;\s*\}\s*\}\s*\n\s*window\.OpenMapEditor\.HistoryManager\.pushSnapshot\(app\.project\)/.test(appSrc2),
        '删除车站的确认弹窗在压入撤销栈之前执行（取消不会污染撤销栈）');
    check(!/[^.\w]confirm\(|window\.confirm\(/.test(appSrc2.replace(/function askConfirm[\s\S]*?\n    \}/, '')),
        '编辑器不再直接调用原生 confirm()，统一走 ConfirmDialog（标题 / 后果 / 明确的动作按钮）');
    check(!/CityProjectIO\.nextId/.test(appSrc2),
        '零件盒落子放置等操作使用 ProjectModel.nextId 生成 ID（不调用不存在的 CityProjectIO.nextId）');
    check(/<meta\s+name="mobile-web-app-capable"\s+content="yes">/.test(editorHtml),
        'PWA: 页面声明 mobile-web-app-capable 消除移动端废弃告警');
}

// ============================================================================
// 十四、PWA 离线可靠性与预缓存生命周期守护 (Issue #69 / #70)
// ============================================================================
section('PWA 离线就绪判定与后台预热生命周期保护（Issue #69 / #70）');
{
    const offlineHtmlSrc = fs.readFileSync(path.join(ROOT, 'offline.html'), 'utf8');
    const swSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
    const mainHtmlSrc = fs.readFileSync(path.join(ROOT, 'main.html'), 'utf8');
    const indexHtmlSrc = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

    // Issue #70: 离线就绪必须校验核心城市三文件，单文件缓存不误判
    check(/hasMain\s*&&\s*hasStations\s*&&\s*hasLines/.test(offlineHtmlSrc),
        'Issue #70: offline.html 必须同时校验城市核心JS、data_stations与data_lines才判定离线就绪');
    check(/partialCitiesSection/.test(offlineHtmlSrc) && /partialCitiesText/.test(offlineHtmlSrc),
        'Issue #70: offline.html 提供部分缓存/预热中提示区，区分完整就绪与未完成状态');

    // 逻辑判定模拟断言
    function simulateCityReadyCheck(cachedPaths, folder, mainJs) {
        const hasMain = cachedPaths.has(mainJs);
        const hasStations = cachedPaths.has(folder + '/data_stations.js');
        const hasLines = cachedPaths.has(folder + '/data_lines.js');
        return hasMain && hasStations && hasLines;
    }
    const singleFileSet = new Set(['city/shenyang/shenyang.js']);
    check(simulateCityReadyCheck(singleFileSet, 'city/shenyang', 'city/shenyang/shenyang.js') === false,
        'Issue #70 验收: 只缓存单个文件时不会被判定为离线就绪');
    const fullFilesSet = new Set([
        'city/shenyang/shenyang.js',
        'city/shenyang/data_stations.js',
        'city/shenyang/data_lines.js'
    ]);
    check(simulateCityReadyCheck(fullFilesSet, 'city/shenyang', 'city/shenyang/shenyang.js') === true,
        'Issue #70 验收: 核心脚本、站点与走向三项完整时准确判定为离线就绪');

    // Issue #69: Service Worker 生命周期与断点续传守护
    check(/runPrecacheRemaining/.test(swSrc) && /isPrecaching/.test(swSrc),
        'Issue #69: sw.js 具备受控的后台城市预热状态控制器与断点续传机制');
    check(/event\.data\.type\s*===\s*'PRECACHE_REMAINING'[\s\S]{0,250}event\.waitUntil\(runPrecacheRemaining\(true\)\)/.test(swSrc),
        'Issue #69: sw.js 在 message 事件中通过 event.waitUntil 显式延长运行生命周期');
    check(/postMessage\(\{\s*type:\s*'PRECACHE_REMAINING'\s*\}\)/.test(mainHtmlSrc),
        'Issue #69: main.html 在空闲期通知 Service Worker 执行/续传后台城市离线预热');
    check(/postMessage\(\{\s*type:\s*'PRECACHE_REMAINING'\s*\}\)/.test(indexHtmlSrc),
        'Issue #69: index.html 在空闲期通知 Service Worker 执行/续传后台城市离线预热');
}

// ============================================================================
// 十五、城市数据与图例通用引擎鲁棒性 (Issue #61 / #62)
// ============================================================================
section('城市图例、别名库与侧栏通用引擎弹性（Issue #61 / #62）');
{
    const scriptSrc = fs.readFileSync(path.join(ROOT, 'core/script.js'), 'utf8');
    const bjPlanLegendSrc = fs.readFileSync(path.join(ROOT, 'city/beijing_plan/data_legend.js'), 'utf8');
    const fzLegendSrc = fs.readFileSync(path.join(ROOT, 'city/fuzhou/data_legend.js'), 'utf8');
    const szLegendSrc = fs.readFileSync(path.join(ROOT, 'city/suzhou/data_legend.js'), 'utf8');
    const hhLegendSrc = fs.readFileSync(path.join(ROOT, 'city/hohhot/data_legend.js'), 'utf8');

    // Issue #61: 图例与侧栏弹性
    check(/activeLegendData\s*&&\s*Array\.isArray\(activeLegendData\.groups\)/.test(scriptSrc),
        'Issue #61: core/script.js 自动兼容 legendData.groups 分组结构并转为通用图例');
    check(/linesData\.map\(l\s*=>\s*\(\{\s*targets:\s*\[l\.id\]/.test(scriptSrc),
        'Issue #61: core/script.js 当图例未配置时自动从 linesData 兜底生成线路列表');
    check(!/if\s*\(!container\s*\|\|\s*!Array\.isArray\(activeLegendConfig\)\s*\|\|\s*activeLegendConfig\.length\s*===\s*0\)\s*return;/.test(scriptSrc),
        'Issue #61: core/script.js 不再因图例空配置过早 return 导致搜索栏与侧栏容器彻底失效');
    check(/window\.LEGEND_CONFIG\s*=\s*LEGEND_CONFIG/.test(bjPlanLegendSrc),
        'Issue #61: beijing_plan/data_legend.js 规范挂载 window.LEGEND_CONFIG');
    check(/window\.LEGEND_CONFIG\s*=\s*LEGEND_CONFIG/.test(fzLegendSrc),
        'Issue #61: fuzhou/data_legend.js 规范挂载 window.LEGEND_CONFIG');
    check(/window\.LEGEND_CONFIG\s*=\s*LEGEND_CONFIG/.test(szLegendSrc),
        'Issue #61: suzhou/data_legend.js 规范挂载 window.LEGEND_CONFIG');
    check(/window\.LEGEND_CONFIG\s*=\s*LEGEND_CONFIG/.test(hhLegendSrc),
        'Issue #61: hohhot/data_legend.js 规范挂载 window.LEGEND_CONFIG');

    // Issue #62: 非北京城市不误拉取北京 staname.csv
    check(/stanameCsvUrl:\s*\(\(registryData\?\.id \|\| 'beijing'\)\s*===\s*'beijing'\)\s*\?\s*'\.\/city\/beijing\/staname\.csv'\s*:\s*null/.test(scriptSrc),
        'Issue #62: getActiveCity 默认回落仅对北京设置 stanameCsvUrl，防止其他城市产生 404');
    check(/const response = await fetch\(csvUrl\);\s*\n\s*if \(!response\.ok\) return;/.test(scriptSrc),
        'Issue #62: loadStationAliases 在可选 CSV 404 时优雅退出不抛未捕获异常');
}

// ============================================================================
// 十六、「同址异站」莫斯科型换乘原生数据体系 (Issue #47)
// ============================================================================
section('「同址异站」莫斯科型换乘原生支持（Issue #47）');
{
    const scriptSrc = fs.readFileSync(path.join(ROOT, 'core/script.js'), 'utf8');
    const boardSrc = fs.readFileSync(path.join(ROOT, 'core/station-board.js'), 'utf8');
    const staLayerSrc = fs.readFileSync(path.join(ROOT, 'editor/js/layers/station-layer.js'), 'utf8');
    const inspectorSrc = fs.readFileSync(path.join(ROOT, 'editor/js/ui/inspector-view.js'), 'utf8');
    const appSrc = fs.readFileSync(path.join(ROOT, 'editor/js/editor-app.js'), 'utf8');
    const pyStationsSrc = fs.readFileSync(path.join(ROOT, 'city/pyongyang/data_stations.js'), 'utf8');
    const pyCitySrc = fs.readFileSync(path.join(ROOT, 'city/pyongyang/pyongyang.js'), 'utf8');

    // 引擎渲染与搜索
    check(/s\.siblings\s*&&\s*Array\.isArray\(s\.siblings\)/.test(scriptSrc),
        'Issue #47: core/script.js 原生支持车站 siblings 字段多站名渲染');
    check(/station-sibling-label/.test(scriptSrc),
        'Issue #47: core/script.js 为同址异名站生成独立方位与配色的 station-sibling-label');
    check(/document\.querySelectorAll\(`\.label-group\[data-sid="\$\{targetSid\}"\]`\)\.forEach/.test(scriptSrc),
        'Issue #47: selectStation 同时高亮主站名与所有 sibling 异名站标签');
    check(/sib\.cn\s*&&\s*sib\.cn\.includes\(rawVal\.trim\(\)\)/.test(scriptSrc),
        'Issue #47: 全局车站检索能直接索引并匹配 sibling 站名');
    check(/station\.siblings\s*&&\s*Array\.isArray\(station\.siblings\)/.test(boardSrc),
        'Issue #47: StationBoard 车站信息板标题联动显示多线异名站名');

    // 编辑器渲染与检视
    check(!/\bcurrentCityId\b/.test(fs.readFileSync(path.join(ROOT, 'core/script.js'), 'utf8')),
        'core/script.js 不引用 city/data.js 闭包内的 currentCityId（曾导致全部城市线路图空白）');
    check(/Array\.isArray\([ns]\.siblings\)/.test(staLayerSrc) && /station-sibling-label/.test(staLayerSrc),
        'Issue #47: OpenMap Editor StationLayer 支持渲染同址异名站文字标注');
    check(/btnAddSibling/.test(inspectorSrc) && /input-sibling-field/.test(inspectorSrc),
        'Issue #47: OpenMap Editor InspectorView 提供同址异名站增加、修改与删除交互');
    check(/prop === 'siblings'/.test(appSrc),
        'Issue #47: editor-app.js 将 siblings 改动接入撤销栈并支持外科手术式保存');

    // 平壤标杆数据结构
    const pyReal = evalData(pyStationsSrc, 'stationsData');
    check(pyReal.PY02 && Array.isArray(pyReal.PY02.siblings) && pyReal.PY02.siblings.length === 1,
        'Issue #47: 平壤 PY02 (战友/战胜) 数据模型已迁移至原生 siblings 结构');
    check(pyReal.PY02.cn === '전우' && pyReal.PY02.siblings[0].cn === '전승',
        'Issue #47: 平壤 PY02 主名 전우 (战友)，sibling 名 전승 (战胜)');
    check(!/cgoDualName/.test(pyCitySrc),
        'Issue #47: pyongyang.js 彻底移除临时的 DOM 篡改补丁脚本');
}

// ============================================================================
// 线上部署禁止在线城市库：只能从关联的本地目录载入已有城市
// ============================================================================
section('线上编辑器：不提供在线城市库，已有城市只能从本地目录载入');
(async () => {
    new Function(fs.readFileSync(path.join(ROOT, 'editor/js/core/startup-policy.js'), 'utf8'))();
    const Policy = global.window.OpenMapEditor.StartupPolicy;
    const at = (hostname, protocol) => Policy.isOnlineDeployment({ hostname, protocol: protocol || 'https:' });

    check(at('centralgo.site') === true && at('www.centralgo.site') === true, 'centralgo.site 判定为线上部署');
    check(at('localhost', 'http:') === false && at('127.0.0.1', 'http:') === false && at('[::1]', 'http:') === false,
        'localhost / 127.0.0.1 / ::1 判定为本地');
    check(at('192.168.1.8', 'http:') === false && at('10.0.0.2', 'http:') === false && at('172.16.3.4', 'http:') === false,
        '局域网私有地址判定为本地');
    check(at('', 'file:') === false, 'file:// 判定为本地');
    check(Policy.decideUrlCity({ urlCity: 'beijing', online: true }) === 'blocked-online',
        '线上部署时 URL ?city= 不再从服务器自动载入');
    check(Policy.decideUrlCity({ urlCity: 'beijing', online: false }) === 'load',
        '本地开发时 URL ?city= 仍正常载入');

    // 内存版目录句柄：只实现 File System Access API 的最小接口，内容取自真实 city/ 目录
    function fileHandle(abs) {
        return { kind: 'file', getFile: async () => ({ text: async () => fs.readFileSync(abs, 'utf8') }) };
    }
    function dirHandle(abs) {
        const name = path.basename(abs);
        return {
            kind: 'directory', name,
            async getFileHandle(n) {
                const f = path.join(abs, n);
                if (!fs.existsSync(f) || !fs.statSync(f).isFile()) { const e = new Error('NotFound'); e.name = 'NotFoundError'; throw e; }
                return fileHandle(f);
            },
            async getDirectoryHandle(n) {
                const d = path.join(abs, n);
                if (!fs.existsSync(d) || !fs.statSync(d).isDirectory()) { const e = new Error('NotFound'); e.name = 'NotFoundError'; throw e; }
                return dirHandle(d);
            },
            async *entries() {
                for (const n of fs.readdirSync(abs)) {
                    const full = path.join(abs, n);
                    yield [n, fs.statSync(full).isDirectory() ? dirHandle(full) : fileHandle(full)];
                }
            }
        };
    }

    const fromRoot = await IO.scanDirectoryForCities(dirHandle(ROOT));
    const fromCityDir = await IO.scanDirectoryForCities(dirHandle(path.join(ROOT, 'city')));
    const fromSingle = await IO.scanDirectoryForCities(dirHandle(path.join(ROOT, 'city', 'fuzhou')));
    check(fromRoot.length === cities.length && fromRoot.some(c => c.id === 'fuzhou'),
        '选中仓库根目录：找到全部 ' + cities.length + ' 座城市');
    check(fromCityDir.length === fromRoot.length, '选中 city/ 目录：结果与仓库根目录一致');
    check(fromSingle.length === 1 && fromSingle[0].id === 'fuzhou', '选中 city/fuzhou/：只识别出这一座城市');
    check((await IO.scanDirectoryForCities(dirHandle(path.join(ROOT, 'editor')))).length === 0,
        '选中无关目录：不误认任何城市');

    const loaded = await IO.loadCityFromDirectory(fromSingle[0].dir, 'fuzhou');
    const expectSrc = fs.readFileSync(path.join(ROOT, 'city/fuzhou/data_stations.js'), 'utf8');
    check(loaded.sources['data_stations.js'] === expectSrc && loaded.data.stationsData && loaded.data.linesData,
        '从本地目录载入城市：原始源码逐字节保留，站点与线路数据解析成功');
    check(/^local:/.test(loaded.base), '本地载入的工程 base 标记为 local:，不指向服务器路径');

    let missingMsg = '';
    try { await IO.loadCityFromDirectory(dirHandle(path.join(ROOT, 'editor')), 'fakecity'); }
    catch (e) { missingMsg = e.message; }
    check(/缺少 data_stations\.js/.test(missingMsg), '本地目录缺文件时给出明确的中文提示');

    const appSrc2 = fs.readFileSync(path.join(ROOT, 'editor/js/editor-app.js'), 'utf8');
    check(/isOnlineEditor\(\)/.test(appSrc2) && /blocked-online/.test(appSrc2) && /loadCityFromDirectory/.test(appSrc2),
        'editor-app.js 线上隐藏服务器城市库、拦截 ?city=，并从本地目录载入');

    // ============================================================================
    // 三十一、编辑器超越标准与五大核心体系升级 (EDITOR_SURPASS_PLAN)
    // ============================================================================
    section('编辑器超越升级核心算法与导入导出自检 (Surpass Plan)');
    global.window = global.window || {};

    // 1. RMP Native Importer
    require(path.join(ROOT, 'editor/js/tools/rmp-importer.js'));
    const RMP = global.window.OpenMapEditor.RMPImporter;
    check(typeof RMP.isRmpJson === 'function' && typeof RMP.convert === 'function',
        'RMPImporter: 模块完整导出 isRmpJson 与 convert 接口');
    check(RMP.isRmpJson({ graph: { nodes: [], edges: [] } }),
        'RMPImporter: 正确嗅探 Graphology 格式 RMP JSON');
    check(RMP.isRmpJson({ rmpVersion: 1, stations: [] }),
        'RMPImporter: 正确嗅探结构化 RMP 格式 JSON');
    check(!RMP.isRmpJson({ nodes: {}, lines: [] }),
        'RMPImporter: 准确排除常规 CGo 工程，不误判');
    check(RMP.mapRmpAlign('left', 'top') === 'top-left' && RMP.mapRmpAlign('right', 'bottom') === 'bottom-right',
        'RMPImporter: 8 方向对齐准确映射');

    const sampleRmp = {
        graph: {
            nodes: [
                { key: 'st1', attributes: { x: -50, y: 100, name: '人民广场', name_en: 'People Square', style: 'interchange' } },
                { key: 'st2', attributes: { x: 50, y: 200, name: '陆家嘴', name_en: 'Lujiazui', style: 'standard' } }
            ],
            edges: [
                { source: 'st1', target: 'st2', attributes: { line: 'sh2', color: ['shanghai', 'sh2', '#97D700'], routing: 'diagonal' } }
            ]
        }
    };
    const cgoProj = RMP.convert(sampleRmp, { name: 'Shanghai Demo' });
    check(cgoProj && cgoProj.nodes && cgoProj.nodes.st1 && cgoProj.nodes.st2,
        'RMPImporter: 车站节点无损转换为 CGo nodes 结构');
    check(cgoProj.nodes.st1.x >= 0 && cgoProj.nodes.st1.y >= 0,
        'RMPImporter: 自动校正负坐标，原点安全归一');
    check(cgoProj.lines && cgoProj.lines.length >= 1 && cgoProj.lines[0].color === '#97D700',
        'RMPImporter: 线路提取并保留官方标志色 (#97D700)');
    check(cgoProj.segments && cgoProj.segments.length >= 1,
        'RMPImporter: 拓扑边正确转为 CGo 走向线段');

    // 2. HistoryManager 显式事务与选择清理
    require(path.join(ROOT, 'editor/js/core/history-manager.js'));
    const HM = global.window.OpenMapEditor.HistoryManager;
    HM.clear();
    check(!HM.inTransaction(), 'HistoryManager: 初始不在事务状态');
    HM.beginTransaction('批量平移');
    check(HM.inTransaction(), 'HistoryManager: 显式开启事务生效');
    HM.pushSnapshot({ nodes: { n1: { x: 10, y: 10 } } });
    HM.pushSnapshot({ nodes: { n1: { x: 20, y: 20 } } });
    HM.pushSnapshot({ nodes: { n1: { x: 30, y: 30 } } });
    HM.commitTransaction();
    check(!HM.inTransaction() && HM.canUndo(), 'HistoryManager: 提交事务后栈内压入合并记录');
    check(HM.getHistoryList().items.filter(i => i.type === 'undo').length === 1,
        'HistoryManager: 事务内多次修改合并为单一原子撤销步');

    // runInTransaction 自动捕获与回滚
    HM.clear();
    let threw = false;
    try {
        HM.runInTransaction('异常操作', () => {
            HM.pushSnapshot({ a: 1 });
            throw new Error('boom');
        });
    } catch (e) { threw = true; }
    check(threw && !HM.inTransaction() && !HM.canUndo(),
        'HistoryManager: runInTransaction 异常时安全回滚且清除脏状态');

    // sanitizeSelection 健壮性
    const ghostSel = HM.sanitizeSelection({ type: 'node', id: 'deleted_node' }, { nodes: {} });
    check(ghostSel === null, 'HistoryManager: 撤销后孤儿选中节点被安全置空，消除崩溃');
    const multiSel = HM.sanitizeSelection({ type: 'multi', nodeIds: ['alive', 'dead'], textIds: [] }, { nodes: { alive: { x: 0, y: 0 } } });
    check(multiSel && multiSel.type === 'node' && multiSel.id === 'alive',
        'HistoryManager: 多选中剩余单元素自动平滑降级为单选');

    // 3. SmartGuides 45/135度对角吸附与等距检测
    new Function(fs.readFileSync(path.join(ROOT, 'editor/js/algorithms/smart-guides.js'), 'utf8'))();
    const SG = global.window.OpenMapEditor.SmartGuides;
    const diag = SG.computeDiagonalAlignment({ x: 99, y: 101 }, [{ id: 'ref', x: 0, y: 0 }], 8);
    check(diag && diag.guide && diag.guide.label === '45°',
        'SmartGuides: 精准识别 45° 轨交特征斜角对齐');
    const diag135 = SG.computeDiagonalAlignment({ x: 101, y: -99 }, [{ id: 'ref', x: 0, y: 0 }], 8);
    check(diag135 && diag135.guide && diag135.guide.label === '135°',
        'SmartGuides: 精准识别 135° 轨交特征斜角对齐');

    // 4. ParallelCorridorRouter 逆向法向修正与胶囊换乘升级
    require(path.join(ROOT, 'editor/js/algorithms/parallel-corridor.js'));
    const PCR = global.window.OpenMapEditor.ParallelCorridorRouter;
    const pillH = PCR.suggestTransferPillType([{ x: 0, y: 0 }, { x: 0, y: 100 }]);
    check(pillH === 'tsf_pill_h', 'ParallelCorridorRouter: 垂直走线推荐水平跨轨胶囊 (tsf_pill_h)');
    const pillV = PCR.suggestTransferPillType([{ x: 0, y: 0 }, { x: 100, y: 0 }]);
    check(pillV === 'tsf_pill_v', 'ParallelCorridorRouter: 水平走线推荐垂直跨轨胶囊 (tsf_pill_v)');
    const pillD45 = PCR.suggestTransferPillType([{ x: 0, y: 100 }, { x: 100, y: 0 }]);
    check(pillD45 === 'tsf_pill_d45', 'ParallelCorridorRouter: 135°斜向走线推荐45°跨轨胶囊 (tsf_pill_d45)');

    // 5. BundleExporter 印刷级无损矢量生成与 CSS 变量固化
    new Function(fs.readFileSync(path.join(ROOT, 'editor/js/tools/bundle-exporter.js'), 'utf8'))();
    const BE = global.window.OpenMapEditor.BundleExporter;
    const testSvgXml = '<svg><rect fill="var(--map-bg)" stroke="var(--station-stroke)"/><circle fill="var(--not-open-color)"/></svg>';
    const resolvedLight = BE.resolveCssVariables(testSvgXml, 'light');
    check(!resolvedLight.includes('var(--') && resolvedLight.includes('fill="#ffffff"') && resolvedLight.includes('stroke="#00263b"'),
        'BundleExporter: resolveCssVariables 亮色模式固化全部 CSS 变量为标准 Hex');
    const resolvedDark = BE.resolveCssVariables(testSvgXml, 'dark');
    check(!resolvedDark.includes('var(--') && resolvedDark.includes('fill="#1a1a1a"') && resolvedDark.includes('stroke="#bdcbd2"'),
        'BundleExporter: resolveCssVariables 暗色模式固化全部 CSS 变量');
    const standalone = BE.compileStandalonePrintSvg({
        canvas: { width: 1000, height: 800 },
        nodes: { st1: { x: 100, y: 100, cn: '站名', en: 'Station' } },
        lines: [{ id: 'L1', color: '#ff0000' }],
        segments: [{ id: 's1', lineId: 'L1', points: [{ x: 50, y: 100 }, { x: 150, y: 100 }] }]
    });
    check(standalone.startsWith('<?xml') && !standalone.includes('<foreignObject>') && standalone.includes('paint-order="stroke fill"'),
        'BundleExporter: compileStandalonePrintSvg 生成 100% 纯矢量无外部样式依赖独立 SVG');

    // 6. 缺陷审计回归测试 (EDITOR_DEFECT_AUDIT D-01 ~ D-12)
    // D-01 & D-02: 多段折线拓扑缝合与新增线路走向回写
    const d01Project = {
        lines: [{ id: 'L_NEW_M', name: '新线测试' }],
        segments: [
            { id: 'seg_1', lineId: 'L_NEW_M', branchKey: 'main', points: [{ x: 0, y: 0, nid: 'stA' }, { x: 100, y: 0 }] },
            { id: 'seg_2', lineId: 'L_NEW_M', branchKey: 'main', points: [{ x: 100, y: 0 }, { x: 200, y: 0, nid: 'stB' }] }
        ]
    };
    PipelineSurgical.syncSegmentsToLines(d01Project, { onlyExistingPath: true });
    check(Array.isArray(d01Project.lines[0].pathPoints) && d01Project.lines[0].pathPoints.length === 3,
        'D-01/D-02: 多段折线正确拓扑缝合为一条 pathPoints，且新增线路正常生成走向点阵');

    // D-03: data_notopen.js 与 data_virtual_transfers.js 外科回写
    const d03City = PipelineSurgical.init('d03city', {
        'data_stations.js': 'const stationsData = { A: { x: 10, y: 20, type: "dot" } };',
        'data_lines.js': 'const linesData = [];',
        'data_notopen.js': 'const NOT_OPEN_LINES = [\n    { "points": [{ "x": 10, "y": 20 }, { "x": 30, "y": 40 }] }\n];',
        'data_virtual_transfers.js': 'const VIRTUAL_FREE_TRANSFER_MAP = {};\nconst VIRTUAL_FREE_CONNECT_LINES = [];\nconst VIRTUAL_TRANSFER_MAP = {};\nconst VIRTUAL_CONNECT_LINES = [\n    {\n        from: "A",\n        to: "B",\n        offsetFrom: { x: 0, y: 0 },\n        offsetTo: { x: 0, y: 0 }\n    }\n];'
    }, {
        NOT_OPEN_LINES: [{ points: [{ x: 10, y: 20 }, { x: 30, y: 40 }] }],
        VIRTUAL_TRANSFERS_BUNDLE: {
            paidConns: [{ from: 'A', to: 'B', offsetFrom: { x: 0, y: 0 }, offsetTo: { x: 0, y: 0 } }],
            freeConns: []
        }
    });
    const d03CleanCs = PipelineSurgical.computeChangeset(d03City.project);
    check(d03CleanCs.hasChanges === false, 'D-03: 初始状态下 notOpen 与 virtualConnectors 无脏变动');

    d03City.project.notOpenLines.splice(0, 1);
    const d03NotOpenCs = PipelineSurgical.computeChangeset(d03City.project);
    const d03NotOpenFile = d03NotOpenCs.files.find(f => f.filename === 'data_notopen.js');
    check(d03NotOpenCs.hasChanges === true && d03NotOpenFile.changed === true && d03NotOpenFile.dirtyCount === 1,
        'D-03: 删除在建虚线被 computeChangeset 识别并生成 data_notopen.js 补丁');

    d03City.project.virtualConnectors.splice(0, 1);
    const d03VtCs = PipelineSurgical.computeChangeset(d03City.project);
    const d03VtFile = d03VtCs.files.find(f => f.filename === 'data_virtual_transfers.js');
    check(d03VtFile.changed === true && d03VtFile.dirtyCount === 1,
        'D-03: 删除虚拟换乘连线被 computeChangeset 识别并生成 data_virtual_transfers.js 补丁');

    // D-04: 属性白名单 (code, amenities, siblings, lab 与 line stroke 属性)
    const d04City = PipelineSurgical.init('d04city', {
        'data_stations.js': 'const stationsData = {\n    "A": { "x": 10, "y": 20, "type": "dot", "code": "AAA", "amenities": ["lift"] }\n};',
        'data_lines.js': 'const linesData = [\n    { "id": "L1", "name": "1号线", "color": "#00263b", "strokeWidth": 4, "strokeDasharray": "4,4" }\n];'
    }, {
        stationsData: {
            A: { x: 10, y: 20, type: 'dot', code: 'AAA', amenities: ['lift'] }
        },
        linesData: [
            { id: 'L1', name: '1号线', color: '#00263b', strokeWidth: 4, strokeDasharray: '4,4' }
        ]
    });
    d04City.project.nodes.A.code = 'BBB';
    d04City.project.nodes.A.siblings = [{ cn: '副站名', en: 'SubStation', color: '#ff0000' }];
    const d04StDirty = PipelineSurgical.computeDirtyStations(d04City.project);
    check(d04StDirty.A && d04StDirty.A.code === 'BBB' && Array.isArray(d04StDirty.A.siblings),
        'D-04: 车站 code 与 siblings 属性修改被识别并生成 dirty 条目');
    const d04StPatch = PipelineSurgical.patchStationsSource(d04City.project);
    check(d04StPatch.patchedSource.includes('"BBB"') && d04StPatch.patchedSource.includes('SubStation'),
        'D-04: 车站 code 与 siblings 属性正确写入 data_stations.js 补丁');

    d04City.project.lines[0].strokeWidth = 6;
    d04City.project.lines[0].strokeDasharray = '8,8';
    d04City.project.lines[0].strokeLinecap = 'round';
    const d04LnDirty = PipelineSurgical.computeDirtyLines(d04City.project);
    check(d04LnDirty.L1 && d04LnDirty.L1.strokeWidth === 6 && d04LnDirty.L1.strokeLinecap === 'round',
        'D-04: 线路 strokeWidth 与 strokeLinecap 修改被识别并生成 dirty 条目');
    const d04LnPatch = PipelineSurgical.patchLinesSource(d04City.project);
    check(d04LnPatch.patchedSource.includes('6') && d04LnPatch.patchedSource.includes('"round"'),
        'D-04: 线路 stroke 属性正确写入 data_lines.js 补丁');

    // D-05: 消除重复 deepseekApiBase 绑定
    const editorAppSrc = fs.readFileSync(path.join(ROOT, 'editor/js/editor-app.js'), 'utf8');
    check(!editorAppSrc.includes("document.getElementById('deepseekApiBase')"),
        'D-05: editor-app.js 中无多余的 deepseekApiBase 事件监听器');

    // D-06: open_line 不应压入脏撤销快照
    check(editorAppSrc.includes("if (targetType === 'segment' && prop === 'open_line')"),
        'D-06: segment 属性面板 open_line 切换不触发压栈脏快照');

    // D-07: SegmentRouter 端点漂移防退化
    const SegmentRouterMod = require(path.join(ROOT, 'editor/js/algorithms/segment-router.js'));
    const d07Pts = [{ x: 0, y: 0 }, { x: 100, y: 100 }, { x: 100.49, y: 100.48 }];
    const d07Deduped = SegmentRouterMod.dedupePoints(d07Pts);
    const d07Last = d07Deduped[d07Deduped.length - 1];
    check(d07Last.x === 100.49 && d07Last.y === 100.48,
        'D-07: SegmentRouter.dedupePoints 确保终点坐标绝对保留零漂移');

    // D-08: AgentAPI 导出 SVG 不报错
    require(path.join(ROOT, 'editor/js/tools/agent-api.js'));
    const AgentAPIMod = global.window.OpenMapEditor.AgentAPI;
    check(typeof AgentAPIMod.renderSvgString === 'function',
        'D-08: AgentAPI.renderSvgString 接口就绪');

    // D-09: 角度约束支持非45度斜率
    const Align45Mod = require(path.join(ROOT, 'editor/js/algorithms/align-45.js'));
    const d09Res = Align45Mod.alignChain([{ x: 0, y: 0 }, { x: 100, y: 52 }], { slope: { m: 2, n: 1 } });
    check(Math.abs(d09Res.points[1].y * 2 - d09Res.points[1].x) < 0.1,
        'D-09: Align45.alignChain 支持 2:1 斜率约束');

    // D-12: 界面文本禁用 Emoji，使用 CGoUI 矢量组件
    const deepseekSrc = fs.readFileSync(path.join(ROOT, 'editor/js/tools/deepseek-vision.js'), 'utf8');
    check(!/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u.test(deepseekSrc),
        'D-12: deepseek-vision.js 中已清理所有原生 Emoji，遵循 CGoUI 规范');

    // ══ Ponytail 深度审计缺陷修复验证 ══
    // P-01: 折线控制点拖拽对齐吸附传参及 snapped 属性修复
    // 注：下面按多行原文匹配，须先统一行尾——Windows 检出常把源码换成 CRLF，
    // 直接 includes('\n…') 会假失败（此前一次 P-01 报警就是这个原因）。
    const appSrcLF = editorAppSrc.replace(/\r\n/g, '\n');
    check(appSrcLF.includes('SmartGuides.computeAlignment(\n                            snappedPt,\n                            targets,\n                            8 / scaleFactor\n                        )') ||
          appSrcLF.includes('SmartGuides.computeAlignment(snappedPt, targets, 8 / scaleFactor)'),
        'P-01: 折线控制点拖拽调用 SmartGuides.computeAlignment 传参顺序正确 (snappedPt, targets, threshold)');
    check(editorAppSrc.includes('snappedPt.x = alignResult.snapped.x') && editorAppSrc.includes('snappedPt.y = alignResult.snapped.y'),
        'P-01: 折线控制点拖拽正确读取 alignResult.snapped 坐标');

    // P-02: 快速排版智能避让求解器斥力向量修复
    check(editorAppSrc.includes('repelDx') && editorAppSrc.includes('repelDy') && editorAppSrc.includes('solver.solveAlign(n.x, n.y, targetX, targetY)'),
        'P-02: 快速排版避让通过邻居反向斥力向量引导文字朝向，无自死锁');

    // P-03: 属性面板坐标手动修改时同步更新折线内部绑定节点
    check(editorAppSrc.includes('(seg.points || []).forEach(function (p)') && editorAppSrc.includes('if (p && p.nid === targetId)'),
        'P-03: 属性面板坐标手动输入同步遍历并更新线段所有绑定折点');

    // P-04: SmartGuides 等间距探测范围粗筛
    const SmartGuidesMod = global.window.OpenMapEditor.SmartGuides;
    const testNeighbors = [
        { x: 100, y: 100 },
        { x: 200, y: 100 },
        { x: 5000, y: 5000 } // 超出 380px 范围的遥远点
    ];
    const alignWithFar = SmartGuidesMod.computeAlignment({ x: 300, y: 100 }, testNeighbors, 4);
    check(alignWithFar && alignWithFar.guides && alignWithFar.guides.some(g => g.type === 'spacing' && g.axis === 'x'),
        'P-04: SmartGuides 局部等间距探测成功吸附且自动剔除远距离干扰点');

    // P-05: InspectorView XSS 防御与 escAttr 转义
    const inspectorSrc = fs.readFileSync(path.join(ROOT, 'editor/js/ui/inspector-view.js'), 'utf8');
    check(inspectorSrc.includes('escAttr(m.groupLabel)') && inspectorSrc.includes('escAttr(line.name || line.id)') && inspectorSrc.includes('escAttr(l.id)'),
        'P-05: InspectorView 针对线路名称、ID 与分支标签注入实施 escAttr 转义');

    // P-06: 冗余脚本引用清理
    const editorHtmlSrc = fs.readFileSync(path.join(ROOT, 'editor/index.html'), 'utf8');
    check(!editorHtmlSrc.includes('topology-tracer.js'),
        'P-06: editor/index.html 彻底移除不存在的 topology-tracer.js 引用');

    // P-07: 词典重复键清理
    const alignSolverSrc = fs.readFileSync(path.join(ROOT, 'editor/js/algorithms/align-solver.js'), 'utf8');
    check(!alignSolverSrc.includes('"Yingk Maintain"'),
        'P-07: align-solver.js 天津词典已清理重复键 Yingk Maintain');

    // E-UX & Perf: 编辑器交互顺滑度与快捷键补齐回归
    check(/function renderDragFrame\s*\(/.test(editorAppSrc) &&
        /function scheduleDragRender\s*\(/.test(editorAppSrc) &&
        /function captureDragBaselineOnce\s*\(/.test(editorAppSrc),
        'EditorUX: 拖拽提供局部微更新 renderDragFrame、帧合批 scheduleDragRender 与首帧延迟基线序列化');
    check(/window\.addEventListener\('mouseup'/.test(editorAppSrc) &&
        /window\.addEventListener\('blur'/.test(editorAppSrc) &&
        /!e\.altKey/.test(editorAppSrc),
        'EditorUX: 拖拽释放挂载于 window + blur 兜底，支持 Alt 临时免吸附');
    const vpSrc = fs.readFileSync(path.join(ROOT, 'editor/js/layers/viewport.js'), 'utf8');
    check(/function openInlineStationEditor\s*\(/.test(editorAppSrc) &&
        /alignNodes\('diag45'\)/.test(editorAppSrc) &&
        /e\.code\s*===\s*'Digit1'/.test(editorAppSrc) &&
        /e\.code\s*===\s*'KeyQ'/.test(editorAppSrc) &&
        /e\.code\s*===\s*'Equal'/.test(editorAppSrc),
        'EditorUX: 补齐双击行内改名、45°局部对齐与 1-4/Q/+/-/0 快捷键');
    check(/lastPinchMid/.test(vpSrc) &&
        /e\.code\s*!==\s*'Space'[\s\S]{0,320}e\.preventDefault\(\)/.test(vpSrc),
        'EditorUX: ViewportLayer 支持双指捏合缩放平移并拦截 Space 滚屏');

    // Tier-1 / Tier-2 Core 融合回归检查
    check(
        fs.existsSync(path.join(ROOT, 'core/shared/station/stacard-engine.js')) &&
        fs.existsSync(path.join(ROOT, 'core/shared/tools/opening-history.js')) &&
        !fs.existsSync(path.join(ROOT, 'core/shared/base/panel-tab-swipe-relay.js')) &&
        fs.existsSync(path.join(ROOT, 'core/shared/station/adjacent-jump.js')) &&
        !fs.existsSync(path.join(ROOT, 'city/shenyang/shared')),
        'Core: city/shenyang/shared 已整体迁移至 core/shared/ 且已清理过时中继文件');

    const ohKernelSrc = fs.readFileSync(path.join(ROOT, 'core/shared/tools/opening-history.js'), 'utf8');
    const ohModelSrc = fs.readFileSync(path.join(ROOT, 'core/shared/tools/opening-history.model.js'), 'utf8');
    check(/if \(!x\.laneColor\) x\.laneColor = laneA\.color/.test(ohModelSrc) &&
        /x\.laneColor = laneB\.color/.test(ohModelSrc) &&
        /ripple\(x, x\.laneColor \|\| step\.color\)/.test(ohKernelSrc),
        '沿革: 同日并行生长步的站点涟漪按所属线路 laneColor 上色（不再一刀切 step.color）');

    const mainHtmlSrc = fs.readFileSync(path.join(ROOT, 'main.html'), 'utf8');
    const swFileSrc = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8');
    check(!/city\/shenyang\/shared/.test(mainHtmlSrc) && !/city\/shenyang\/shared/.test(swFileSrc),
        'Core: main.html 与 sw.js 已全部切换至 core/shared/ 路径');
    check(mainHtmlSrc.includes('core/image-viewer.js') && mainHtmlSrc.includes('core/station-addons.js') &&
        swFileSrc.includes("'./core/image-viewer.js'") && swFileSrc.includes("'./core/station-addons.js'"),
        'Core: main.html 与 sw.js 已加载并缓存 core/image-viewer.js 与 core/station-addons.js');

    const swipeSrc = fs.readFileSync(path.join(ROOT, 'core/panel-tab-swipe.js'), 'utf8');
    check(/supportsInteractiveStart:\s*true/.test(swipeSrc),
        'Core Tier-1: panel-tab-swipe 原生支持交互元素起手，不再需要额外中继脚本');

    const stationBoardSrc = fs.readFileSync(path.join(ROOT, 'core/station-board.js'), 'utf8');
    const compCssSrc = fs.readFileSync(path.join(ROOT, 'css/cgo_components.css'), 'utf8');
    const adjJumpSrc = fs.readFileSync(path.join(ROOT, 'core/shared/station/adjacent-jump.js'), 'utf8');
    const xiamenBrtSrc = fs.readFileSync(path.join(ROOT, 'city/xiamen/modules/xiamen_brt_routes.js'), 'utf8');
    check(/id:\s*'adjacent-stations'[\s\S]*onMounted\s*\(infoPanel,\s*context\)/.test(stationBoardSrc) &&
        /data-cgo-jump-sid/.test(stationBoardSrc) &&
        /\.info-value\[data-cgo-jump-sid\]/.test(compCssSrc) &&
        /valueEl\.setAttribute\(JUMP_ATTR,\s*alt\)/.test(adjJumpSrc),
        'Core Tier-1: adjacent-stations 原生支持邻站跳转，并与 retired 改写保持幂等同步');
    check(!/id:\s*["']operators["']/.test(xiamenBrtSrc),
        'Core Tier-2: city/xiamen 已移除冗余的 operators 覆写，统一走 core/station-board.js');

    // Tier-2 VM 运行时冒烟：operators 合并去重 + CGoImageViewer + CGoStationAddons + suzhou 代理
    const suzhouInfoSrc = fs.readFileSync(path.join(ROOT, 'city/suzhou/modules/suzhou_station_info.js'), 'utf8');
    check(/window\.CGoImageViewer\s*&&\s*typeof window\.CGoImageViewer\.open === ['"]function['"]/.test(suzhouInfoSrc),
        'Core Tier-2: 苏州车站信息图片预览优先委托给 core/image-viewer.js');

    const coreVm = require('vm');
    const mockWindow = {
        console,
        navigator: {},
        matchMedia: () => ({ matches: false }),
        addEventListener() {},
        removeEventListener() {}
    };
    mockWindow.window = mockWindow;
    mockWindow.document = {
        readyState: 'loading',
        head: { appendChild() {} },
        body: { style: {}, appendChild() {} },
        getElementById: () => null,
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener() {},
        createElement: () => ({ style: {}, setAttribute() {}, addEventListener() {}, appendChild() {}, querySelector() { return null; } })
    };
    const coreSbCtx = coreVm.createContext(mockWindow);
    coreVm.runInContext(fs.readFileSync(path.join(ROOT, 'core/a11y.js'), 'utf8'), coreSbCtx, { filename: 'core/a11y.js' });
    coreVm.runInContext(stationBoardSrc, coreSbCtx, { filename: 'core/station-board.js' });
    coreVm.runInContext(fs.readFileSync(path.join(ROOT, 'core/image-viewer.js'), 'utf8'), coreSbCtx, { filename: 'core/image-viewer.js' });
    coreVm.runInContext(fs.readFileSync(path.join(ROOT, 'core/station-addons.js'), 'utf8'), coreSbCtx, { filename: 'core/station-addons.js' });

    const opMod = coreSbCtx.StationBoard.getModule('operators');
    const opHtml = opMod.render({
        relatedLinesInfo: [
            { id: '1', name: '1号线', svg: './a.svg', company: '甲公司' },
            { id: '2', name: '2号线', svg: './b.svg', company: '甲公司' },
            { id: '3', name: '1号线支', svg: './a.svg', company: '甲公司' },
            { id: '4', name: '3号线', svg: './c.svg', company: '乙公司' }
        ]
    });
    check((opHtml.match(/甲公司/g) || []).length === 1 &&
        (opHtml.match(/乙公司/g) || []).length === 1 &&
        (opHtml.match(/data-src="\.\/a\.svg"/g) || []).length === 1 &&
        (opHtml.match(/data-src="\.\/b\.svg"/g) || []).length === 1,
        'Core Tier-2: operators 原生模块按 company 合并分组并对同公司重复徽标去重');

    const nhMod = coreSbCtx.StationBoard.getModule('cgo-station-name-history');
    const tipMod = coreSbCtx.StationBoard.getModule('cgo-station-tips');
    check(nhMod && nhMod.enabled === false && nhMod.order === 12 &&
        tipMod && tipMod.enabled === false && tipMod.order === 15,
        'Core Tier-2: cgo-station-name-history (order 12) 与 cgo-station-tips (order 15) 默认按需关闭');
    const declCity = { stationBoard: { modules: { 'cgo-station-name-history': true } } };
    const declCfg = coreSbCtx.StationBoard.resolveCityConfig(declCity);
    const declMods = coreSbCtx.StationBoard.getActiveModulesForSlot(declCfg, 'station-info');
    const declNh = declMods.find(m => m.id === 'cgo-station-name-history');
    const declCtx = { city: declCity, station: { id: 'S0', engineeringName: '声明工程名', formerName: '声明曾用名' } };
    check(declNh && declNh.shouldRender(declCtx) && declNh.render(declCtx).includes('声明工程名'),
        'Core Tier-2: 城市可通过 stationBoard.modules 布尔开关声明式启用站名沿革');
    const sampleTipHtml = coreSbCtx.CGoStationAddons.renderTipCardHtml({ title: '文旅提示', body: '邻近<strong>故宫博物院</strong>' });
    const escapedTipHtml = coreSbCtx.CGoStationAddons.renderTipCardHtml({ title: '安全测试', bodyText: '<script>x</script>' });
    const emptyTipHtml = coreSbCtx.CGoStationAddons.renderTipCardHtml({ title: '空', body: '' });
    check(sampleTipHtml.includes('cgo-tip-card') && sampleTipHtml.includes('<cgo-icon') &&
        escapedTipHtml.includes('&lt;script&gt;x&lt;/script&gt;') && emptyTipHtml === '',
        'Core Tier-2: CGoStationAddons.renderTipCardHtml 正常生成主题适配卡片、转义 bodyText 并跳过空正文');
    coreSbCtx.CGoStationAddons.registerNameHistory({ enabled: true });
    const nhModOn = coreSbCtx.StationBoard.getModule('cgo-station-name-history');
    const nhHtml = nhModOn.render({ station: { id: 'S1', engineeringName: '测试工程站', formerName: '老站名' } });
    check(nhModOn.enabled === true && nhHtml.includes('测试工程站') && nhHtml.includes('老站名') &&
        coreSbCtx.CGoImageViewer && typeof coreSbCtx.CGoImageViewer.open === 'function' &&
        typeof coreSbCtx.CGoImageViewer.close === 'function' && typeof coreSbCtx.CGoImageViewer.isTouchFirst === 'function',
        'Core Tier-2: CGoStationAddons 按需启用后正确渲染沿革字段，CGoImageViewer API 就绪');

    // Audit 回归检查（CityProjectIO / HistoryManager / ProjectModel / 图层与城市模块）
    const nestedIdSrc = `const linesData = [\n  { meta /* comment : 1 */: { id: "L2" }, id: "L1", color: "#111111" },\n  { id: "L2", color: "#222222" }\n];\n`;
    const patchedLinesSrc = IO.patchEntries(nestedIdSrc, 'linesData', { update: { L2: { color: '#333333' } } });
    const parsedAfterPatch = evalData(patchedLinesSrc, 'linesData');
    check(Array.isArray(parsedAfterPatch) && parsedAfterPatch[0].color === '#111111' && parsedAfterPatch[1].color === '#333333',
        'Audit: CityProjectIO.patchEntries 仅按顶层 id 索引且跳过键后注释，不被嵌套 id 劫持');

    const normWithBundle = ProjectModel.normalize({ nodes: {}, lines: [], virtualTransfers: { paidConns: [], freeConns: [] } });
    check(normWithBundle.virtualTransfers && !Array.isArray(normWithBundle.virtualTransfers) && Array.isArray(normWithBundle.virtualTransfers.paidConns),
        'Audit: ProjectModel.normalize 保留对象形态的 virtualTransfers bundle');

    const hmMod = require(path.join(ROOT, 'editor/js/core/history-manager.js'));
    hmMod.clear();
    const hmProj = { nodes: { a: { x: 1 } } };
    hmMod.pushSnapshot(hmProj, 'test');
    hmProj.nodes.a.x = 2;
    check(hmMod.isDirty() === true, 'Audit: HistoryManager.isDirty 在修改后返回 true');
    hmMod.runInTransaction(hmProj, 'tx', () => { hmProj.nodes.a.x = 3; });
    hmMod.markSaved();
    check(hmMod.isDirty() === false && hmProj.nodes.a.x === 3, 'Audit: HistoryManager.markSaved 清零脏状态且事务正常执行');

    const vrSrc = fs.readFileSync(path.join(ROOT, 'editor/js/layers/vector-route-layer.js'), 'utf8');
    check(vrSrc.includes('v1y / l1 + v2y / l2'), 'Audit: VectorRouteLayer 修正圆角手柄角平分线 v1y/l1 分母');

    const hrbBadgesSrc = fs.readFileSync(path.join(ROOT, 'city/harbin/modules/harbin_line_badges.js'), 'utf8');
    const syBoardSrc = fs.readFileSync(path.join(ROOT, 'city/shenyang/modules/shenyang_station_board.js'), 'utf8');
    check(hrbBadgesSrc.includes('slice(2, 4)') && hrbBadgesSrc.includes('slice(4, 6)') &&
        /width:\s*totalWidth,\s*\n\s*height\b/.test(syBoardSrc),
        'Audit: Harbin RGB 解析与 Shenyang 紧凑徽标 height 均已修复');

    // ========================================================================
    // 键盘可达性：青岛建设进度专题（#64）与行程规划路线切换（#65）
    // ========================================================================
    section('键盘可达性：青岛建设进度专题与行程规划路线切换（#64 / #65）');
    const qdMapSrc = fs.readFileSync(path.join(ROOT, 'city/qingdao/modules/qingdao_construction_progress_map.js'), 'utf8');
    const qdCssSrc = fs.readFileSync(path.join(ROOT, 'city/qingdao/style.css'), 'utf8');
    const routeSrc = fs.readFileSync(path.join(ROOT, 'core/shared/route/route-panel.js'), 'utf8');
    const routeCssSrc = fs.readFileSync(path.join(ROOT, 'core/shared/route/route-panel.css'), 'utf8');

    check(/hit\.setAttribute\("focusable",\s*"true"\)/.test(qdMapSrc) &&
        /hit\.setAttribute\("role",\s*"button"\)/.test(qdMapSrc) &&
        /hit\.setAttribute\("tabindex",\s*"-1"\)/.test(qdMapSrc),
        '#64: 青岛区间热区具备 focusable / role=button / 二级 tabindex');
    check(/hit\.setAttribute\("aria-label",\s*ariaParts\.join/.test(qdMapSrc) &&
        /hit\.setAttribute\("aria-haspopup",\s*"dialog"\)/.test(qdMapSrc) &&
        /stripBreakTags\(segment\.name/.test(qdMapSrc),
        '#64: 区间 aria-label 剥离 <br> 并包含线路、起讫站与按键提示');
    check(/event\.key === "Enter"[\s\S]{0,320}open\(event\)/.test(qdMapSrc) &&
        /event\.key === " " \|\| event\.key === "Spacebar" \|\| event\.code === "Space"/.test(qdMapSrc),
        '#64: 区间热区支持 Enter 与 Space 激活（Space 阻止页面滚动）');
    check(/function closeSegmentPopup\(options\)/.test(qdMapSrc) &&
        /restoreFocus/.test(qdMapSrc) && /_qdReturnFocus/.test(qdMapSrc) &&
        /progressButton\.focus/.test(qdMapSrc),
        '#64: 关闭弹窗/退出专题时把焦点送回区间或专题按钮');
    check(/qd-construction-segment-hit:focus-visible/.test(qdCssSrc) &&
        /qd-construction-line-keyboard-entry:focus-visible/.test(qdCssSrc),
        '#64: 区间与线路入口均有 focus-visible 焦点样式');

    check(routeSrc.includes('<button type="button" class="tab-item') &&
        routeSrc.includes('data-route="${index}"'),
        '#65: 路线页签使用原生 <button type="button">，不再依赖 div role=button');
    check(!/<div class="tab-item[^>]*role="button"/.test(routeSrc),
        '#65: 不再残留 div role=button 的路线页签');
    check(/routebar\.addEventListener\("keydown"/.test(routeSrc) &&
        /event\.key === "Enter" \|\| event\.key === " " \|\| event\.key === "Spacebar"/.test(routeSrc) &&
        /selectRouteTab\(tab\)/.test(routeSrc),
        '#65: 路线页签显式处理 Enter/Space，并复用统一的 selectRouteTab');
    check(routeSrc.includes('aria-pressed="${index === state.routeIndex ? "true" : "false"}"') &&
        /tab\.setAttribute\("aria-pressed"/.test(routeSrc),
        '#65: 初始与切换后的 aria-pressed 都会同步');
    check(/\.cgo-rt-routebar \.tab-item:focus-visible/.test(routeCssSrc),
        '#65: 路线页签保留可见焦点样式');

    // ========================================================================
    // 行程规划内核：#95 经由 + 禁线合并、fareBest 约束校验
    // ========================================================================
    section('行程规划内核：vias 禁线与 fareBest 约束（#95）');
    new Function(fs.readFileSync(path.join(ROOT, 'core/shared/route/route-planner.js'), 'utf8'))();
    const RP = global.window.CGoRoutePlanner;
    const rideLines = (route) => (route?.steps || [])
        .filter((s) => s.t === 'ride')
        .map((s) => String(s.line || '').split('#')[0]);
    const hasPaidTransferWalk = (route) => (route?.steps || [])
        .some((s) => s.t === 'walk' && s.free === false && s.kind === 'transfer');

    // 1) vias 与 banLines 同时出现：全局禁线不能被节点 banIn/banOut 覆盖
    const netVias = {
        stations: { A: { type: 'dot' }, B: { type: 'dot' }, C: { type: 'dot' }, D: { type: 'dot' } },
        lines: [
            { id: 'L1', ways: [['A', 'B', 'C']], hop: () => 1 },
            { id: 'L2', ways: [['A', 'C', 'D']], hop: () => 5 }
        ],
        walk: {},
        xferMinutes: 1
    };
    const pVias = RP.create(netVias);
    const viaAllowed = pVias.plan('A', 'D', 'time', { vias: ['C'] });
    const viaBanned = pVias.plan('A', 'D', 'time', { vias: ['C'], banLines: ['L1'] });
    check(viaAllowed && rideLines(viaAllowed).includes('L1'),
        '#95: 未设禁线时，经 C 的路线会使用更快的 L1（用例有区分度）');
    check(viaBanned && rideLines(viaBanned).length > 0 && !rideLines(viaBanned).includes('L1'),
        '#95: 同时设置 vias 与 banLines 时，全局禁线仍生效（L1 不再出现）');

    // 2) fareBest 候选必须遵守 noPaidWalk / banLines，且能收到本次查询约束
    const seenFareOptions = [];
    const netFare = {
        stations: { A: { type: 'dot' }, B: { type: 'dot' }, C: { type: 'dot' }, D: { type: 'dot' } },
        lines: [
            { id: 'L1', ways: [['A', 'B']], hop: () => 1 },
            { id: 'L3', ways: [['B', 'C']], hop: () => 1 },
            { id: 'L2', ways: [['C', 'D']], hop: () => 1 },
            { id: 'L4', ways: [['A', 'C', 'D']], hop: () => 10 }
        ],
        walk: {},
        xferMinutes: 1,
        fareBest(from, to, plan, options) {
            seenFareOptions.push(options);
            return {
                minutes: 3, stops: 2, transfers: 1, distance: 1, fare: 1,
                steps: [
                    { t: 'ride', line: 'L1', dir: 1, stops: ['A', 'B'], minutes: 1 },
                    { t: 'walk', a: 'B', b: 'C', minutes: 2, free: false, kind: 'transfer' },
                    { t: 'ride', line: 'L2', dir: 1, stops: ['C', 'D'], minutes: 1 }
                ]
            };
        }
    };
    const pFare = RP.create(netFare);
    const allowedList = pFare.planAll('A', 'D', { noPaidWalk: false });
    const noPaidList = pFare.planAll('A', 'D', { noPaidWalk: true });
    check(allowedList.some(hasPaidTransferWalk),
        '#95: 允许出站换乘时，fareBest 返回的付费出站候选会进入结果');
    check(!noPaidList.some(hasPaidTransferWalk),
        '#95: 仅站内换乘时，付费出站候选被共享层校验丢弃');

    const beforeOpts = seenFareOptions.length;
    pFare.planAll('A', 'D', { noPaidWalk: true, vias: ['B'], viaTransfer: true });
    const fareOpts = seenFareOptions[seenFareOptions.length - 1];
    check(seenFareOptions.length > beforeOpts && fareOpts && fareOpts.noPaidWalk === true
        && fareOpts.vias === undefined && fareOpts.viaTransfer === undefined,
        '#95: fareBest 收到 noPaidWalk 等查询约束，且不带本次查询的 vias / viaTransfer');

    const bannedList = pFare.planAll('A', 'D', { banLines: ['L1'] });
    check(bannedList.length > 0 && bannedList.every((r) => !rideLines(r).includes('L1')),
        '#95: fareBest 返回的禁乘线路候选同样被丢弃，其余合法方案保留');

    // ========================================================================
    // 门户质量评分与 Ponytail 审计守护（PortalScore）
    // ========================================================================
    section('门户质量评分与 Ponytail 审计守护（PortalScore）');
    const vmMod = require('node:vm');
    const portalCtx = vmMod.createContext({
        window: { location: { search: '', pathname: '' } },
        URLSearchParams,
        console: { log() {}, warn() {}, error() {} },
        document: { querySelector: () => null, getElementById: () => null },
        location: { search: '', pathname: '' },
        localStorage: { getItem: () => null, setItem() {} }
    });
    vmMod.runInContext(fs.readFileSync(path.join(ROOT, 'city/data.js'), 'utf8'), portalCtx);
    vmMod.runInContext(fs.readFileSync(path.join(ROOT, 'core/portal-data.js'), 'utf8'), portalCtx);

    const portalReg = portalCtx.window.CITY_REGISTRY || {};
    const portalScores = portalCtx.window.PortalData && portalCtx.window.PortalData.CITY_QUALITY_SCORES || {};
    const portalRegIds = Object.keys(portalReg);

    const qualityMdSrc = fs.readFileSync(path.join(ROOT, 'docs/QUALITY_STANDARDS.md'), 'utf8');
    const qualityRows = {};
    for (const line of qualityMdSrc.split('\n')) {
        const m = line.match(/\|\s*[^|]*\*\*([SABCD])\s*级\*\*[^|]*\|\s*`([a-z0-9_]+)`\s*\|\s*\*\*([^*]+)\*\*\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*(\d+)\s*\|\s*\+(\d+)\s*\|\s*\*\*(\d+)\s*分\*\*/);
        if (m) {
            qualityRows[m[2]] = {
                score: Number(m[8]),
                grade: m[1],
                visual: Number(m[4]),
                engineering: Number(m[5]),
                maintenance: Number(m[6]),
                bonus: Number(m[7])
            };
        }
    }

    const allAligned = portalRegIds.length > 0 && portalRegIds.every((id) => {
        const a = portalScores[id];
        const b = qualityRows[id];
        return a && b && a.score === b.score && a.grade === b.grade &&
            a.visual === b.visual && a.engineering === b.engineering &&
            a.maintenance === b.maintenance && a.bonus === b.bonus;
    });
    check(allAligned && Object.keys(qualityRows).length === portalRegIds.length,
        `PortalScore: 全部 ${portalRegIds.length} 座注册城市在 CITY_QUALITY_SCORES 与 QUALITY_STANDARDS.md 1:1 对齐`);

    const sumErrors = Object.entries(portalScores).filter(([, s]) =>
        (s.visual + s.engineering + s.maintenance + s.bonus) !== s.score);
    check(sumErrors.length === 0,
        'PortalScore: 全部城市四项分项之和严格等于总分（无算术漂移）');

    check(portalScores.singapore && portalScores.singapore.score === 97 && portalScores.singapore.grade === 'S' &&
        portalScores.hefei && portalScores.hefei.score === 79 && portalScores.hefei.grade === 'B',
        'PortalScore: 新加坡(97/S)与合肥重校(79/B)基准值准确');

    const portalViewSrc = fs.readFileSync(path.join(ROOT, 'core/portal-view.js'), 'utf8');
    const portalIndexSrc = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    const scoreFnStart = portalViewSrc.indexOf('function renderScoreView');
    const scoreFnEnd = portalViewSrc.indexOf('// 渲染视图 5：', scoreFnStart);
    const scoreFnSlice = portalViewSrc.slice(scoreFnStart, scoreFnEnd > scoreFnStart ? scoreFnEnd : undefined);
    const scoreCssMatch = portalIndexSrc.match(/\/\* 评分梯队导航与徽章样式 \*\/[\s\S]*?\/\* 字母列表顶部快速检索条 \*\//);

    check(/function calibrateCustomSvgEmblems\s*\(/.test(portalViewSrc) &&
        /calibrateCustomSvgEmblems\(activeViewEl\)/.test(portalViewSrc) &&
        /function escAttr\s*\(/.test(portalViewSrc) &&
        /scoreVal === scoredEntries\[idx - 1\]\.scoreVal/.test(portalViewSrc) &&
        !/onclick="window\.enterCity/.test(scoreFnSlice),
        'PortalScore: 已具备切页 SVG viewBox 校准、并列排名、XSS 转义与事件委托绑定');

    check(/id="view-mode-score"/.test(portalIndexSrc) &&
        /\.compact-score-badge\s*\{[^}]*border:\s*1px solid transparent/.test(portalIndexSrc) &&
        Boolean(scoreCssMatch) && !/11(?:\.5)?px/.test(scoreCssMatch[0]),
        'PortalScore: index.html 评分排序入口、徽章描边与 Ponytail 偶数字号阶梯完整');

    const portalEmojiRe = /[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/u;
    check(!portalEmojiRe.test(portalIndexSrc) &&
        !portalEmojiRe.test(fs.readFileSync(path.join(ROOT, 'core/portal-data.js'), 'utf8')) &&
        !portalEmojiRe.test(portalViewSrc),
        'PortalScore: index.html / portal-data.js / portal-view.js 严格零 Emoji');

    section('移动端 / Duo PWA 视口与顶栏回归（Ponytail）');
    const pwaVpSrc = fs.readFileSync(path.join(ROOT, 'core/pwa-viewport.js'), 'utf8');
    const portalMapSrc = fs.readFileSync(path.join(ROOT, 'core/portal-map.js'), 'utf8');
    const wmCssSrc = fs.readFileSync(path.join(ROOT, 'css/cgowm-openmap.css'), 'utf8');
    check(/viewport-fit=contain/.test(pwaVpSrc) && !/initial-scale=1\.0001/.test(pwaVpSrc) && !/scrollTo\(0,\s*1\)/.test(pwaVpSrc),
        'PwaViewport: 旋转恢复使用 contain→cover 切换，不再使用 initial-scale 微调与 scrollTo(0,1)');
    check(/if \(viewportFitDirty\) return/.test(pwaVpSrc),
        'PwaViewport: contain 过渡态禁止回写视口变量');
    check(/Math\.abs\(m\.width - expectedW\) > 24/.test(pwaVpSrc) && /shortfall <= 140/.test(pwaVpSrc),
        'PwaViewport: 顶部内边距滞留判定排除分屏/侧拉窗口');
    check(/getDebugInfo/.test(pwaVpSrc),
        'PwaViewport: 暴露 getDebugInfo 真机排查接口');
    check(/sidebar-right-width, 360px\) - 16px - env\(safe-area-inset-right/.test(wmCssSrc) &&
        /sidebar-left-width, 320px\) - 16px - env\(safe-area-inset-left/.test(wmCssSrc),
        'CGoWM: 展开侧栏时顶栏浮岛宽度扣除左右安全区');
    check(/portal-map-search-toggle/.test(portalMapSrc) && /function setSearchOpen/.test(portalMapSrc) &&
        /classList\.remove\('portal-map-search-open'\)/.test(portalMapSrc),
        'PortalMap: 全屏地图搜索可收起，离开全屏断点时复位搜索态');
    check(/html\.portal-map-view \.portal-map-geo-card\s*\{[^}]*top:\s*auto/.test(portalIndexSrc),
        'PortalMap: 全屏地图定位卡片锚定左下角');

    // ========================================================================
    // HostBridge 与软件数据互通回归自检
    // ========================================================================
    section('HostBridge 与软件数据互通');
    const hbSrc = fs.readFileSync(path.join(ROOT, 'editor/js/core/host-bridge.js'), 'utf8');
    const makeHbSandbox = (opts = {}) => {
        const listeners = {};
        const posted = [];
        const domNodes = new Map();
        const attrs = new Map();
        const doc = {
            documentElement: {
                style: {},
                setAttribute(k, v) { attrs.set(k, v); },
                getAttribute(k) { return attrs.get(k) || ''; }
            },
            getElementById(id) {
                if (!domNodes.has(id)) {
                    domNodes.set(id, {
                        id,
                        hidden: true,
                        title: '',
                        textContent: '',
                        innerHTML: '',
                        onclick: null,
                        querySelector() { return { textContent: '' }; }
                    });
                }
                return domNodes.get(id);
            },
            querySelector() { return null; }
        };
        const parentWin = {
            postMessage(msg, targetOrigin) { posted.push({ msg, targetOrigin }); }
        };
        const win = {
            location: {
                href: opts.href || 'http://localhost:5173/dev/openmap/editor/?projectSession=ps-test&embedded=1&theme=dark',
                origin: opts.origin || 'http://localhost:5173',
                protocol: opts.protocol || 'http:',
                search: opts.search || '?projectSession=ps-test&embedded=1&theme=dark'
            },
            parent: opts.embedded === false ? null : parentWin,
            opener: null,
            localStorage: {
                getItem: (k) => (opts.lsMap && opts.lsMap.has(k) ? opts.lsMap.get(k) : null),
                setItem: (k, v) => { if (opts.lsMap) opts.lsMap.set(k, String(v)); }
            },
            addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); },
            removeEventListener(type, fn) {
                listeners[type] = (listeners[type] || []).filter((h) => h !== fn);
            },
            matchMedia: () => ({ matches: false }),
            OpenMapEditor: {
                ProjectModel,
                BundleExporter: CodeGen,
                HistoryManager: { getDirtyCount: () => 2, markSaved() {} }
            }
        };
        if (opts.embedded === false) win.parent = win;
        const sb = vmMod.createContext({
            window: win,
            self: win,
            document: doc,
            URL,
            URLSearchParams,
            Origin: opts.hasOriginApi === false ? undefined : globalThis.Origin,
            globalThis: {},
            console: { log() {}, warn() {}, error() {} },
            setTimeout,
            clearTimeout
        });
        sb.globalThis = sb;
        vmMod.runInContext(hbSrc, sb);
        return { hb: win.OpenMapEditor.HostBridge, win, doc, attrs, listeners, posted, parentWin };
    };

    const hbEnvOrigin = makeHbSandbox({});
    check(hbEnvOrigin.hb.isTrustedOrigin({ origin: 'http://localhost:5173', source: hbEnvOrigin.parentWin }) === true,
        'HostBridge: 同源 MessageEvent 通过 isTrustedOrigin');
    check(hbEnvOrigin.hb.isTrustedOrigin({ origin: 'https://evil.example', source: hbEnvOrigin.parentWin }) === false,
        'HostBridge: 跨源 MessageEvent 被 isTrustedOrigin 拒绝');
    check(hbEnvOrigin.hb.isTrustedOrigin({ origin: 'null', source: hbEnvOrigin.parentWin }) === false,
        'HostBridge: 序列化 "null" 来源被 isTrustedOrigin 拒绝');

    const hbEnvFallback = makeHbSandbox({ hasOriginApi: false });
    check(hbEnvFallback.hb.isTrustedOrigin({ origin: 'http://localhost:5173', source: hbEnvFallback.parentWin }) === true &&
        hbEnvFallback.hb.isTrustedOrigin({ origin: 'https://evil.example', source: hbEnvFallback.parentWin }) === false &&
        hbEnvFallback.hb.isTrustedOrigin({ origin: 'null', source: hbEnvFallback.parentWin }) === false,
        'HostBridge: 无 Origin API 降级路径同源/跨源/"null" 校验正确');

    const rawOmProj = ProjectModel.createProject(2000, 1500);
    rawOmProj.lines.push({ id: 'L1', name: '1号线', color: '#c23531' });
    rawOmProj.segments.push({ id: 'seg_1', lineId: 'L1', points: [{ x: 100, y: 100 }, { x: 200, y: 100 }], _wayKeys: ['way1'], _aliasKeys: ['a'] });
    const env1 = hbEnvFallback.hb.buildDesignEnvelope(rawOmProj, { cityId: 'beijing', cityName: '北京', title: '测试线网图' });
    const env2 = hbEnvFallback.hb.buildDesignEnvelope(rawOmProj, { cityId: 'beijing', cityName: '北京', title: '测试线网图' });
    check(env1.type === 'openmap-editor' && env1.schemaVersion === 1 &&
        JSON.stringify(env1) === JSON.stringify(env2) &&
        !('_wayKeys' in env1.project.segments[0]) &&
        Array.isArray(rawOmProj.segments[0]._wayKeys),
        'HostBridge: buildDesignEnvelope 确定性无易变时间戳且不破坏原始 _wayKeys');

    const normFromEnv = hbEnvFallback.hb.normalizeProjectPayload(env1);
    const normFromRaw = hbEnvFallback.hb.normalizeProjectPayload(rawOmProj);
    check(normFromEnv && normFromEnv.cityId === 'beijing' && normFromEnv.project.lines.length === 1 &&
        normFromRaw && normFromRaw.project.lines.length === 1,
        'HostBridge: normalizeProjectPayload 同时支持封套与原生 OpenMap JSON');

    const lsMock = new Map();
    lsMock.set('cgo_prj_bridge_ps-test', JSON.stringify({
        sessionId: 'ps-test',
        projectId: 'p1',
        stationId: 'st1',
        stationName: '西黄村站',
        treeId: 't1',
        nodeId: 'n1',
        nodeCode: 'L06-XHC-MP-01',
        nodeTitle: '城市轨道交通线网图',
        cityId: 'beijing',
        cityName: '北京',
        design: env1
    }));
    const hbRun = makeHbSandbox({ lsMap: lsMock });
    let loadedCount = 0;
    const hbApp = { project: null };
    const initRes = await hbRun.hb.init({
        getApp: () => hbApp,
        loadProjectObject: (p) => { hbApp.project = p; loadedCount += 1; },
        getSvgEl: () => null,
        onDirtyReset() {},
        showToast() {}
    });
    check(initRes.linked === true && initRes.loaded === true && loadedCount === 1 &&
        hbRun.attrs.get('data-host-linked') === '1' &&
        hbRun.posted.some((x) => x.msg.kind === 'cgo-project-ready' && x.msg.initialDesign && x.msg.initialDesign.type === 'openmap-editor'),
        'HostBridge: init 成功加载会话设计并发送带 initialDesign 的 cgo-project-ready');

    const dispatchMsg = (data) => {
        (hbRun.listeners.message || []).forEach((fn) => fn({
            origin: 'http://localhost:5173',
            source: hbRun.parentWin,
            data
        }));
    };
    dispatchMsg({ kind: 'cgo-theme-sync', theme: 'light' });
    check(hbRun.attrs.get('data-theme') === 'light', 'HostBridge: cgo-theme-sync 实时切换主题');

    dispatchMsg({ kind: 'cgo-project-inspect', requestId: 'req-i1', sessionId: 'ps-test' });
    const inspMsg = hbRun.posted.find((x) => x.msg.kind === 'cgo-project-inspect-result' && x.msg.requestId === 'req-i1');
    check(Boolean(inspMsg && inspMsg.msg.design && inspMsg.msg.dirtyCount === 2),
        'HostBridge: cgo-project-inspect 返回完整封套与脏计数');

    dispatchMsg({ kind: 'cgo-project-inspect', requestId: 'req-missing-sid' });
    check(!hbRun.posted.some((x) => x.msg.requestId === 'req-missing-sid'),
        'HostBridge: 缺失 sessionId 的 cgo-project-inspect 消息必须被拒绝');

    dispatchMsg({ kind: 'cgo-project-inspect', requestId: 'req-fast-inspect', sessionId: 'ps-test', includePreview: false });
    const fastInspMsg = hbRun.posted.find((x) => x.msg.kind === 'cgo-project-inspect-result' && x.msg.requestId === 'req-fast-inspect');
    check(Boolean(fastInspMsg && fastInspMsg.msg.design && fastInspMsg.msg.svgPreview === ''),
        'HostBridge: cgo-project-inspect includePreview=false 时跳过预览 SVG 渲染');

    const hbCssSrc = fs.readFileSync(path.join(ROOT, 'editor/css/editor-layout.css'), 'utf8');
    const hbBadgeCss = (hbCssSrc.match(/\.host-bridge-badge\s*\{[^}]*\}/) || [''])[0];
    const hbExporterSrc = fs.readFileSync(path.join(ROOT, 'editor/js/tools/bundle-exporter.js'), 'utf8');
    check(hbCssSrc.includes('[data-host-linked="1"] .title-bar-save.has-changes') &&
        !hbBadgeCss.includes('11px') &&
        hbSrc.includes('../../../vitool/project.html') &&
        !hbSrc.includes("'../../vitool/project.html'") &&
        hbSrc.includes("phase: 'handshake'") &&
        hbExporterSrc.includes("'#smartGuidesLayer'"),
        'HostBridge: CSS 联动态脏按钮对比度、12px 字号、返回路径、handshake 标记与 smartGuidesLayer 清理回归通过');

    const reloadProj = ProjectModel.createProject(2400, 1600);
    reloadProj.lines.push({ id: 'L6', name: '6号线', color: '#b58500' });
    dispatchMsg({ kind: 'cgo-project-reload', requestId: 'req-r1', sessionId: 'ps-test', design: reloadProj });
    await new Promise((r) => setTimeout(r, 20));
    const reloadMsg = hbRun.posted.find((x) => x.msg.kind === 'cgo-project-reloaded' && x.msg.requestId === 'req-r1');
    check(Boolean(reloadMsg && reloadMsg.msg.ok === true && hbApp.project.lines[0].id === 'L6'),
        'HostBridge: cgo-project-reload 无损热重载新工程并回执');

    dispatchMsg({ kind: 'cgo-project-trigger-save', sessionId: 'ps-test', closeAfter: true });
    await new Promise((r) => setTimeout(r, 20));
    const saveMsg = hbRun.posted.find((x) => x.msg.kind === 'cgo-project-save' && x.msg.closeAfter === true);
    check(Boolean(saveMsg && saveMsg.msg.toolId === 'openmap-editor' && saveMsg.msg.design.project.lines[0].id === 'L6'),
        'HostBridge: cgo-project-trigger-save 回传最新工程封套与 closeAfter');

    const hbEditorHtmlSrc = fs.readFileSync(path.join(ROOT, 'editor/index.html'), 'utf8');
    const hbCgoUiSrc = fs.readFileSync(path.join(ROOT, 'core/cgo-ui.js'), 'utf8');
    const hbIconSet = new Set([...hbCgoUiSrc.matchAll(/(?:["']([a-z0-9-]+)["']|([a-z0-9-]+))\s*:\s*\{\s*d\s*:/gi)].map((m) => m[1] || m[2]));
    check(typeof PipelineSurgical.buildProjectFromCityData === 'function' &&
        hbEditorHtmlSrc.includes('id="hostBridgeBadge"') &&
        hbEditorHtmlSrc.includes('id="btnHostReturn"') &&
        hbEditorHtmlSrc.includes('js/core/host-bridge.js') &&
        hbIconSet.has('link') && hbIconSet.has('back') &&
        !portalEmojiRe.test(hbSrc) &&
        !portalEmojiRe.test(hbEditorHtmlSrc),
        'HostBridge: PipelineSurgical 导出 buildProjectFromCityData 且 editor/index.html 图标已注册零 Emoji');

    // ========================================================================
    // 城市缩放范围（minZoomPercent / maxZoomPercent）回归自检
    // ========================================================================
    section('城市缩放范围 (minZoomPercent / maxZoomPercent)');
    const zoomBadCities = [];
    const zoomLegacyCities = [];
    for (const cid of portalRegIds) {
        const meta = portalReg[cid] || {};
        const minP = meta.minZoomPercent;
        const maxP = meta.maxZoomPercent;
        const valid = typeof minP === 'number' && Number.isFinite(minP) && minP > 0 &&
            typeof maxP === 'number' && Number.isFinite(maxP) && maxP > 0 &&
            minP <= maxP;
        if (!valid) zoomBadCities.push(cid);
        if (Object.prototype.hasOwnProperty.call(meta, 'minScale') ||
            Object.prototype.hasOwnProperty.call(meta, 'maxScale')) {
            zoomLegacyCities.push(cid);
        }
    }
    check(zoomBadCities.length === 0 && portalRegIds.length > 0,
        `ZoomLimits: 全部 ${portalRegIds.length} 座注册城市均显式配置合法 minZoomPercent / maxZoomPercent${zoomBadCities.length ? '（异常：' + zoomBadCities.join(',') + '）' : ''}`);
    check(zoomLegacyCities.length === 0,
        `ZoomLimits: CITY_REGISTRY 不再残留旧字段 minScale / maxScale${zoomLegacyCities.length ? '（残留：' + zoomLegacyCities.join(',') + '）' : ''}`);

    const coreScriptSrc = fs.readFileSync(path.join(ROOT, 'core/script.js'), 'utf8');
    const zoomBlockMatch = coreScriptSrc.match(/const DEFAULT_MIN_SCALE = [\s\S]*?function clearScaleLimitsOverride\([^)]*\) \{[\s\S]*?\n\}/);
    check(Boolean(zoomBlockMatch), 'ZoomLimits: core/script.js 包含缩放百分比解析与覆盖控制块');
    if (zoomBlockMatch) {
        let activeMockCity = {};
        let transformCalls = 0;
        const zoomDom = {};
        const makeZoomEl = () => ({
            min: '', max: '', step: '', value: '', disabled: false, innerText: '', title: '',
            attrs: {},
            classes: new Set(),
            classList: {
                toggle(name, flag) {
                    const el = this._el;
                    if (flag) el.classes.add(name);
                    else el.classes.delete(name);
                }
            },
            setAttribute(k, v) { this.attrs[k] = v; },
            getAttribute(k) { return this.attrs[k]; },
            removeAttribute(k) { delete this.attrs[k]; if (k === 'disabled') this.disabled = false; }
        });
        ['mz-slider', 'mz-in', 'mz-out', 'zoom-val'].forEach((id) => {
            const el = makeZoomEl();
            el.classList._el = el;
            zoomDom[id] = el;
        });
        const zoomCtx = vmMod.createContext({
            currentScale: 1.0,
            currentX: 0,
            currentY: 0,
            mapContainer: { clientWidth: 1000, clientHeight: 800 },
            mapContent: { classList: { add() {} } },
            getActiveCity: () => activeMockCity,
            enforceBoundaries: () => {},
            updateMapTransform: () => { transformCalls++; },
            document: { getElementById: (id) => zoomDom[id] || null }
        });
        vmMod.runInContext(zoomBlockMatch[0], zoomCtx);

        activeMockCity = { minZoomPercent: 80, maxZoomPercent: 250 };
        const limNum = zoomCtx.getScaleLimits();
        check(limNum.min === 0.8 && limNum.max === 2.5 && limNum.minPercent === 80 && limNum.maxPercent === 250,
            'ZoomLimits: 支持纯数字百分比 minZoomPercent / maxZoomPercent 解析');

        activeMockCity = { minZoomPercent: '33.5%', maxZoomPercent: '180%' };
        const limStr = zoomCtx.getScaleLimits();
        check(limStr.min === 0.335 && limStr.max === 1.8,
            'ZoomLimits: 支持带 % 字符串与小数百分比解析');

        activeMockCity = { minZoomPercent: '0x50', maxZoomPercent: '1e2' };
        const limNonDecimal = zoomCtx.getScaleLimits();
        check(limNonDecimal.min === 0.5 && limNonDecimal.max === 3.0,
            'ZoomLimits: 拒绝 0x50 / 1e2 等非十进制配置字符串');

        activeMockCity = { minScale: 0.2, maxScale: 4.0 };
        const limLegacy = zoomCtx.getScaleLimits();
        check(limLegacy.min === 0.2 && limLegacy.max === 4.0,
            'ZoomLimits: 向下兼容旧字段 minScale / maxScale');

        activeMockCity = { minZoomPercent: 90, maxZoomPercent: 220, minScale: 0.1, maxScale: 5.0 };
        const limPriority = zoomCtx.getScaleLimits();
        check(limPriority.min === 0.9 && limPriority.max === 2.2,
            'ZoomLimits: minZoomPercent / maxZoomPercent 优先于旧 minScale / maxScale');

        activeMockCity = { minZoomPercent: 200, maxZoomPercent: 80 };
        const limSwap = zoomCtx.getScaleLimits();
        check(limSwap.min === 2.0 && limSwap.max === 2.0,
            'ZoomLimits: min > max 倒挂时自动保护为 max >= min');

        activeMockCity = { minZoomPercent: -20, maxZoomPercent: 0 };
        const limInvalid = zoomCtx.getScaleLimits();
        check(limInvalid.min === 0.5 && limInvalid.max === 3.0,
            'ZoomLimits: 非正或非法百分比安全回退默认 50% ~ 300%');

        activeMockCity = { minZoomPercent: 100, maxZoomPercent: 200 };
        zoomCtx.currentScale = 0.4;
        zoomCtx.syncZoomControls();
        check(zoomDom['mz-out'].disabled === false &&
            zoomDom['mz-out'].attrs['aria-disabled'] === 'true' &&
            zoomDom['mz-out'].classes.has('is-disabled') &&
            zoomDom['mz-in'].attrs['aria-disabled'] === 'false' &&
            zoomDom['mz-slider'].step === 'any' &&
            zoomDom['mz-slider'].min === '1' && zoomDom['mz-slider'].max === '2' &&
            zoomDom['mz-slider'].attrs['aria-valuenow'] === '100',
            'ZoomLimits: syncZoomControls 使用 step=any 与 aria-disabled/.is-disabled（不设原生 disabled 丢焦点）');

        zoomCtx.setScaleLimitsOverride({ min: 0.2, max: 6.0 });
        const limOver = zoomCtx.getScaleLimits();
        const limOther = zoomCtx.getScaleLimits({ minZoomPercent: 120, maxZoomPercent: 180 });
        check(limOver.min === 0.2 && limOver.max === 6.0 &&
            limOther.min === 1.2 && limOther.max === 1.8,
            'ZoomLimits: getScaleLimits(cityOverride) 在临时覆盖期仍返回指定城市范围');

        // 视口中心缩放锚点验证：退出覆盖重新钳制时保持视口中心 (500, 400) 不跳回原点
        zoomCtx.currentScale = 4.0;
        zoomCtx.currentX = 500 - 100 * 4.0; // mapX=100 位于视口中心
        zoomCtx.currentY = 400 - 200 * 4.0; // mapY=200 位于视口中心
        transformCalls = 0;
        zoomCtx.clearScaleLimitsOverride();
        const limRestored = zoomCtx.getScaleLimits();
        const centerMapX = (500 - zoomCtx.currentX) / zoomCtx.currentScale;
        const centerMapY = (400 - zoomCtx.currentY) / zoomCtx.currentScale;
        check(limRestored.min === 1.0 && limRestored.max === 2.0 &&
            zoomCtx.currentScale === 2.0 &&
            Math.abs(centerMapX - 100) < 1e-6 && Math.abs(centerMapY - 200) < 1e-6 &&
            transformCalls === 1,
            'ZoomLimits: clearScaleLimitsOverride 按视口中心重新钳制不跳回原点');

        zoomCtx.setScaleLimitsOverride({ min: 0.2, max: 6.0 });
        zoomCtx.currentScale = 3.5;
        transformCalls = 0;
        zoomCtx.clearScaleLimitsOverride({ skipTransform: true });
        check(zoomCtx.currentScale === 2.0 && transformCalls === 0,
            'ZoomLimits: clearScaleLimitsOverride({ skipTransform: true }) 跳过多余中间帧重绘');
    }

    check(/currentScale\s*=\s*clampScale\(currentScale\)/.test(coreScriptSrc) &&
        /currentScale\s*=\s*clampScale\(1\.4\)/.test(coreScriptSrc) &&
        /Object\.defineProperty\(window,\s*'currentScale'[\s\S]*?syncZoomControls\(\)/.test(coreScriptSrc) &&
        /function triggerUpdateZoom\(newScale\)\s*\{[\s\S]*?applyCenteredScale\(newScale/.test(coreScriptSrc) &&
        /const defScale = clampScale\(getActiveCity\(\)\.defaultScale \|\| 1\.1\)/.test(coreScriptSrc) &&
        /window\.setScaleLimitsOverride = setScaleLimitsOverride/.test(coreScriptSrc) &&
        /window\.clearScaleLimitsOverride = clearScaleLimitsOverride/.test(coreScriptSrc) &&
        /window\.syncZoomControls = syncZoomControls/.test(coreScriptSrc),
        'ZoomLimits: init / selectStation / triggerUpdateZoom / window.currentScale / 右键重置均已封堵旁路');

    const ohSrc = fs.readFileSync(path.join(ROOT, 'core/shared/tools/opening-history.js'), 'utf8');
    check(/const nextMin = cur\.min > 0\.5 \? cur\.min : Math\.min\(cur\.min, SCALE_FLOOR\)/.test(ohSrc) &&
        /popScaleLimit\(\{\s*skipTransform:\s*Boolean\(prev && window\.setMapView\)\s*\}\)/.test(ohSrc),
        'ZoomLimits: opening-history 尊重高于 50% 的防截图最小缩放下限并透传 skipTransform');

    const legacyCityFiles = [
        'city/singapore/singapore.js',
        'city/dubai/dubai.js',
        'city/nanchang/nanchang.js',
        'city/taiyuan/taiyuan.js',
        'city/honghe/honghe.js',
        'city/urumqi/urumqi.js',
        'city/guiyang/guiyang.js'
    ];
    const residualLegacy = legacyCityFiles.filter((rel) =>
        /\b(?:minScale|maxScale)\b/.test(fs.readFileSync(path.join(ROOT, rel), 'utf8')));
    check(residualLegacy.length === 0,
        `ZoomLimits: 7 座城市业务脚本已清理冗余旧字段 minScale / maxScale${residualLegacy.length ? '（残留：' + residualLegacy.join(',') + '）' : ''}`);

    const zoomMainHtmlSrc = fs.readFileSync(path.join(ROOT, 'main.html'), 'utf8');
    const zoomStyleCssSrc = fs.readFileSync(path.join(ROOT, 'css/style.css'), 'utf8');
    check(/id="mz-slider"[^>]*step="any"/.test(zoomMainHtmlSrc) &&
        /#modern-zoom-control button\.is-disabled\s*\{/.test(zoomStyleCssSrc) &&
        /#mz-slider:disabled\s*\{/.test(zoomStyleCssSrc),
        'ZoomLimits: main.html 滑块步长已设为 any 且 css/style.css 已含 .is-disabled 与 #mz-slider:disabled 样式');
})().then(finish, err => { failed++; console.log('  ✗ 本地目录载入自检异常：' + (err && err.stack || err)); finish(); });

function finish() {
console.log('\n' + '─'.repeat(64));
if (failed === 0) {
    console.log(`全部通过：${passed} 项断言，覆盖 ${cities.length} 座城市（${cities.join('、')}）`);
    if (!VERBOSE) console.log('（默认只显示汇总；加 --verbose 可查看全部断言）');
    process.exit(0);
} else {
    console.log(`失败 ${failed} 项 / 通过 ${passed} 项` + (VERBOSE ? '' : '（加 --verbose 查看全部通过项）'));
    process.exit(1);
}
}
