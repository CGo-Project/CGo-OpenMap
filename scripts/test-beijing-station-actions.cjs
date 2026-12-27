// 从仓库根目录运行，需本地 Playwright 和 Chrome。只加载本地站点资源。
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

async function run() {
    const browser = await chromium.launch({ channel: 'chrome' });
    try {
        for (const width of [1400, 390]) {
            const page = await browser.newPage({ serviceWorkers: 'block', viewport: { width, height: 844 } });
            await page.route('**/*', route => {
                const url = new URL(route.request().url());
                const file = path.resolve('.' + decodeURIComponent(url.pathname));
                return url.hostname === 'localhost' && file.startsWith(process.cwd() + path.sep)
                    && fs.statSync(file, { throwIfNoEntry: false })?.isFile()
                    ? route.fulfill({ path: file }) : route.abort();
            });
            await page.goto('http://localhost/main.html?city=beijing');
            await page.waitForSelector('#node_S102');
            const suburban = await page.evaluate(() => Object.values(processedStations)
                .filter(s => s.relatedLines?.some(id => /^S[1256]$/.test(id))).map(s => s.id));
            assert.equal(suburban.length, 28);
            for (const id of [...suburban, 'M421', 'M306', 'M1035', 'DAE4', 'M2414', 'Rwy01', 'JX04']) {
                await page.evaluate(id => window.selectStation(id, 180, 320), id);
                await page.waitForFunction(() => document.querySelector('.panel-footer'));
                const result = await page.evaluate(() => ({
                    links: [...document.querySelectorAll('.panel-footer a')].filter(a => a.checkVisibility() && a.getAttribute('href') !== '#')
                        .map(a => a.textContent.trim()),
                    reminder: document.querySelector('#info-panel').innerText.includes('乘坐市郊铁路'),
                }));
                const isSuburban = suburban.includes(id);
                assert.equal(result.reminder, isSuburban, id);
                for (const label of ['市郊时刻表', '市郊票务']) assert.equal(result.links.includes(label), isSuburban, id);
                assert.equal(result.links.includes('官网查询'), !isSuburban && !['JX04', 'Rwy01'].includes(id), id);
                assert.equal(result.links.includes('12306查询'), id !== 'JX04', id);
            }
            console.log(width, '35 站底栏检查通过');
            await page.close();
        }
    } finally {
        await browser.close();
    }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
