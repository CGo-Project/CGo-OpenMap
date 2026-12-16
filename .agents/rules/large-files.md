# 大文件清单与「禁整读」读取约定

> 关联 issue #102（AI 协作上下文成本）。目标不是禁止查看这些文件，而是避免把几百 KB 的完整正文
> 一次性读进上下文——进入历史的内容会在之后的每一次模型调用中重复发送与计费。

## 硬性约定

1. **先定位，再读取**：读下列文件前先用 `grep -n`（或 `Select-String`）找到目标符号/行号，再用 `read` 的
   `offset` / `limit` 读取一小段（建议 ≤ 200 行）。
2. **禁止整读**：除非任务本身就是通读并重写该文件，否则不要一次读完整份文件。
3. **大文件不要整写**：改动用 `edit` 做锚点替换；单次新增超过约 200 行时改用生成脚本，不要用 `write`
   重发整份内容。
4. **资产/生成物不看正文**：大 `.svg` 底图、字体、图片、bundle 等只做尺寸或存在性检查。

## 清单（≥ 150 KB，2026-12-16 统计；新增超过阈值的代码/数据文件请顺手补登记）

| 文件 | 体积 | 备注 |
|---|---:|---|
| `city/beijing_plan/data_lines.js` | 651 KB | 规划线网折线数据，仓库最大文件 |
| `core/cgo-ui.js` | 444 KB | 含第三方打包代码，查组件用法请 grep `customElements.define` |
| `editor/js/editor-app.js` | 371 KB | 编辑器主应用 |
| `city/sydney/assets/sydney_deco.svg` | 340 KB | 矢量底图资产，非文本阅读对象 |
| `city/dalian/data_timetable.js` | 258 KB | 时刻表数据 |
| `editor/tests/selfcheck.js` | 241 KB | 断言集；默认只打印失败项与汇总，`--verbose` 才全量 |
| `city/singapore/data_lines.js` | 230 KB | |
| `core/shared/route/route-panel.js` | 227 KB | |
| `core/script.js` | 212 KB | 核心渲染引擎，务必 grep 定位 |
| `city/beijing_plan/data_stations.js` | 205 KB | |
| `core/shared/tools/opening-history.js` | 201 KB | |
| `city/fuzhou/data_official_fare.js` | 190 KB | |
| `core/shared/tools/map-tools.js` | 183 KB | |
| `city/suzhou/data_station_info.js` | 174 KB | |
| `city/hongkong/data_buses.js` | 174 KB | |
| `city/shenyang/data_facilities.js` | 171 KB | |
| `core/cgo-wm/manager.js` | 166 KB | |
| `city/shenyang/data_exits.js` | 165 KB | |
| `city/qingdao/data_timetable.js` | 160 KB | |

数据类文件（`data_*.js`）如需批量修改，优先用生成脚本或现有工具（如 `scripts/rescale-city.js`），
不要手写整份内容重发。
