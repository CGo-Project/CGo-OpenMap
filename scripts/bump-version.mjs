#!/usr/bin/env node
/**
 * 一键递增全站版本串（sw.js 的 CACHE_NAME 与各 HTML/JS/CSS 的 ?v= / 版本变量）。
 *
 * 背景（issue #102 提案 A3）：铁律四要求版本号全站 100% 一致，手改 6 个以上文件
 * 既费步数又极易漏改。本脚本按当前时间生成 `yymmdd.hhmmss`，把全站旧版本串一次
 * 改齐，末尾自动调用 scripts/check-cache-assets.mjs 验收。
 *
 * 用法：
 *   node scripts/bump-version.mjs                 # 按当前时间生成新版本串并全站替换
 *   node scripts/bump-version.mjs --set <版本串>  # 指定目标版本串（格式 yymmdd.hhmmss）
 *   node scripts/bump-version.mjs --dry-run       # 只列出将改动的文件，不写入
 *   node scripts/bump-version.mjs --no-check      # 跳过末尾的 check-cache-assets 验收
 *
 * 注意：新增静态文件仍需手动登记到 sw.js 的 ASSETS_TO_CACHE（不属于版本串替换职责）。
 */
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const swPath = join(root, 'sw.js');
const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const skipCheck = args.includes('--no-check');
const setIndex = args.indexOf('--set');
const setValue = setIndex >= 0 ? args[setIndex + 1] : null;

const VERSION_PATTERN = /^(\d{2})(\d{2})(\d{2})\.(\d{2})(\d{2})(\d{2})$/;
// 与 check-cache-assets.mjs 保持同一套扫描口径
const SKIP_DIRS = new Set(['.git', 'node_modules', '_tmp_suzhou', '.tmp-shot']);
const SKIP_DIR_PREFIX = /^(?:_tmp|backup|dist|build|\.)/;
const SCAN_EXT = /\.(?:html|js|css|mjs)$/i;

const pad = (n) => String(n).padStart(2, '0');

function formatVersion(d) {
    return `${pad(d.getFullYear() % 100)}${pad(d.getMonth() + 1)}${pad(d.getDate())}.` +
        `${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
}

function isRealVersion(version) {
    const m = VERSION_PATTERN.exec(version);
    if (!m) return false;
    const [year, month, day, hour, minute, second] = m.slice(1).map(Number);
    if (month < 1 || month > 12 || day < 1 || day > 31) return false;
    if (hour > 23 || minute > 59 || second > 59) return false;
    // 用 Date 回读校验日期真实存在（排除 2 月 30 日之类）
    const d = new Date(2000 + year, month - 1, day, hour, minute, second);
    return d.getFullYear() === 2000 + year && d.getMonth() === month - 1 && d.getDate() === day;
}

function fail(msg) {
    console.error('✗ ' + msg);
    process.exit(1);
}

function collectFiles(dir, out = []) {
    for (const item of readdirSync(dir, { withFileTypes: true })) {
        if (item.isDirectory()) {
            if (SKIP_DIRS.has(item.name) || SKIP_DIR_PREFIX.test(item.name)) continue;
            collectFiles(join(dir, item.name), out);
        } else if (SCAN_EXT.test(item.name)) {
            out.push(join(dir, item.name));
        }
    }
    return out;
}

// 当前版本以 sw.js 的 CACHE_NAME 为准
const swSource = readFileSync(swPath, 'utf8');
const currentMatch = /const\s+CACHE_NAME\s*=\s*['"]cgo-openmap-v([^'"]+)['"]/.exec(swSource);
if (!currentMatch) fail('未能在 sw.js 中解析 CACHE_NAME（期望 cgo-openmap-v<yymmdd.hhmmss>）');
const oldVersion = currentMatch[1];
if (!isRealVersion(oldVersion)) fail(`sw.js 当前 CACHE_NAME 版本不合法：${oldVersion}（必须为 yymmdd.hhmmss）`);

let newVersion;
if (setValue !== null) {
    if (!setValue || setValue.startsWith('--')) fail('--set 需要一个版本串参数，格式 yymmdd.hhmmss');
    if (!isRealVersion(setValue)) fail(`--set 版本串不合法：${setValue}（必须为 yymmdd.hhmmss）`);
    newVersion = setValue;
} else {
    const now = new Date();
    newVersion = formatVersion(now);
    // 同一秒内连续执行时保证版本前进
    if (newVersion === oldVersion) newVersion = formatVersion(new Date(now.getTime() + 1000));
}
if (newVersion === oldVersion) fail(`新版本与当前版本相同（${oldVersion}），未做任何修改`);
if (newVersion < oldVersion) {
    // 对 yymmdd.hhmmss 而言字典序等价于时间先后
    console.warn(`⚠️  新版本 ${newVersion} 早于当前版本 ${oldVersion}，确认这是有意回退再继续`);
}

// 排除版本工具脚本自身，与 check-cache-assets.mjs 口径保持一致
const selfPath = resolve(fileURLToPath(import.meta.url));
const checkPath = join(root, 'scripts', 'check-cache-assets.mjs');
const versionTokenRe = /(?<!\d)(\d{6}\.\d{6})(?!\d)/g;

const files = collectFiles(root).filter((file) => file !== selfPath && file !== checkPath);
const changed = [];
const healedVersions = new Set();
for (const file of files) {
    const text = readFileSync(file, 'utf8');
    let count = 0;
    const next = text.replace(versionTokenRe, (m) => {
        if (m === newVersion) return m;
        if (m !== oldVersion && !isRealVersion(m)) return m;
        count++;
        if (m !== oldVersion) healedVersions.add(m);
        return newVersion;
    });
    if (count === 0) continue;
    const rel = relative(root, file).replace(/\\/g, '/');
    changed.push({ rel, count });
    if (!dryRun) writeFileSync(file, next);
}

if (changed.length === 0) fail(`没有找到任何旧版本串 ${oldVersion}，请先确认 sw.js 的 CACHE_NAME`);
console.log(`${dryRun ? '[dry-run] 将' : '已'}更新 ${changed.length} 个文件（${oldVersion} → ${newVersion}）：`);
if (healedVersions.size > 0) {
    console.log(`  同时收口残留旧版本：${[...healedVersions].sort().join('、')}`);
}
for (const c of changed) console.log(`  ${c.rel}（${c.count} 处）`);
if (dryRun) {
    console.log('[dry-run] 未写入任何文件');
    process.exit(0);
}

if (!skipCheck) {
    const res = spawnSync(process.execPath, [join(root, 'scripts', 'check-cache-assets.mjs')], { stdio: 'inherit' });
    if (res.status !== 0) {
        console.error('✗ check-cache-assets 验收失败，请检查上面的输出');
        process.exit(res.status || 1);
    }
}
