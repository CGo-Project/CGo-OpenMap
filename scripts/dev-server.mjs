/**
 * CGo OpenMap - 本地静态预览服务（开发用，不属于站点资源，无需登记 sw.js）
 *
 * 用法：node scripts/dev-server.mjs [port]     默认 3000，绑定 0.0.0.0（局域网/手机可访问）
 *
 * 与 `python -m http.server` 的差别（都是为了让本地预览更省事）：
 *   · 支持省略后缀：/main → main.html，/editor → editor/index.html
 *   · 补齐 MIME（.mjs / .webmanifest 等，Python 版会当 octet-stream）
 *   · 统一 `Cache-Control: no-cache`，配合 Service Worker 刷新不卡旧版本
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORT = Number(process.argv[2]) || 3000;

const MIME = {
    ".html": "text/html; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".mjs": "text/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".webmanifest": "application/manifest+json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".gif": "image/gif",
    ".webp": "image/webp",
    ".ico": "image/x-icon",
    ".woff": "font/woff",
    ".woff2": "font/woff2",
    ".ttf": "font/ttf",
    ".csv": "text/csv; charset=utf-8",
    ".txt": "text/plain; charset=utf-8",
    ".md": "text/markdown; charset=utf-8",
    ".pdf": "application/pdf"
};

const isFile = (p) => {
    try { return fs.statSync(p).isFile(); } catch { return false; }
};

/** 把请求路径解析成磁盘文件；省略后缀时依次尝试 .html / index.html */
function resolveFile(urlPath) {
    let p = decodeURIComponent(urlPath.split("?")[0]);
    if (p.endsWith("/")) p += "index.html";
    const abs = path.join(ROOT, p);
    if (!abs.startsWith(ROOT)) return null;              // 防目录穿越
    if (isFile(abs)) return abs;
    if (!path.extname(abs) && isFile(abs + ".html")) return abs + ".html";
    if (isFile(path.join(abs, "index.html"))) return path.join(abs, "index.html");
    return null;
}

const server = http.createServer((req, res) => {
    const file = resolveFile(req.url || "/");
    if (!file) {
        res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
        res.end(`404 Not Found: ${req.url}\n试试 /main.html 或 /index.html`);
        return;
    }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, {
        "Content-Type": MIME[ext] || "application/octet-stream",
        "Cache-Control": "no-cache"
    });
    fs.createReadStream(file).pipe(res);
});

server.listen(PORT, "0.0.0.0", () => {
    console.log(`[dev-server] http://localhost:${PORT}/main.html  (root: ${ROOT})`);
});
