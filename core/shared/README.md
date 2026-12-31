# 多城共享层（core/shared/）

> **说明（已迁入 `core/shared/`）**
> 本目录原临时挂在 `city/shenyang/shared/`，现已整体迁入 `core/shared/`，由 **沈阳、大连、长春、哈尔滨、呼和浩特** 五城共用；另有 **福州**、**苏州** 按需接入其中的行程规划链、最近车站、分享卡、侧栏形态与地图小工具（见第三节）。

### 目录分组

按**领域**分目录（2026-10-10 由平铺改为分目录：纯 `git mv` + 路径重写，**零逻辑改动**）：

| 目录 | 放什么 |
| :--- | :--- |
| `base/` | 通用基建：侧栏（sidebar-refit / viewport-inset）、站名标题、标签高亮、站距估算、公共栅格化零件（svg-raster）、海报栅格化与分享卡（移动抽屉自上游合并 `core/mobile-sheet.js` 后已移交核心，见 2.1） |
| `route/` | 行程规划链：数据构建 → 内核 → 面板（route-data / route-planner / route-panel / loop-direction） |
| `station/` | 车站详情相关：卡片引擎、时刻表渲染、开通时刻、出入口与设施、题字、提示卡、最近车站、邻站跳转 |
| `construction/` | 建设进度：施工事实查询 API、车站信息卡、地图专题图层（沈阳、大连、长春已接入；其他城市按同一份数据模型接入） |
| `tools/` | 地图小工具（map-tools） |
| `feedback/` | 反馈面板 |

> 约定：新增能力**先归到已有目录**，目录内尽量保持「1 js + 1 css」；确实需要才开新目录，避免目录碎片化。
> 搬家只改路径与 `sw.js` 预缓存清单，**不改变加载顺序**：路线链 `route-data → route-planner → route-panel`。
> 改顺序比改路径危险得多（前者会 `undefined` 报错）。

---

## 一、这里放什么

三条同时满足，才应该放进本目录：

1. **多城共用**：已有城市接入，其余城市可直接复用同一份实现；
2. **不含城市业务**：不出现具体站名、线路 ID、季节阈值、运营公司等城市私有数据；
3. **可被薄配置驱动**：城市侧只写差异（文案、阈值、取数），机制部分留在这里。

反例：沈阳的题字素材与 `data_calligraphy.js`、长春的 `data_opening.js` 属于城市数据，
留在各自城市目录；把素材渲染出来的通用算法才放这里。

> ⚠️ **城市当地的特殊功能一律放在该城市目录下，不要塞进本目录。**
>
> 判据只有一条：**换了城市还成立吗？** 只对某一座城市生效的业务（本城的线路命名、
> 车种/交路规则、站点话术、特定站点才有的提示……）属于城市数据，必须留在
> `city/{city_id}/`（模块放 `city/{city_id}/modules/`、数据放 `city/{city_id}/data_*.js`）。
>
> 共享层可以做的是**留一个中立扩展位**（如 `CGO_ROUTE_CONFIG.rideExtrasHtml`），
> 由城市自己实现；共享层不得出现该城市的判断分支、类名或文案。
>
> 参照：福州滨海快线的「车种药丸」是**特殊功能追加**，实现全部在
> `city/fuzhou/modules/fuzhou_express_service.js` + `city/fuzhou/data_express.js`，
> 共享层只保留一个空扩展位（见第三节）。

---

## 二、文件清单

| 文件 | 对外接口 | 加载方式 | 职责 |
| :--- | :--- | :--- | :--- |
| `timetable-renderer.js` | `window.CGoTimetable`、`window.CGoDayType` | classic script，按需引入（沈 / 大 / 长 / 呼 已引入；哈尔滨未引入） | 首末班车「行 → HTML」、日期类型与季节判定、终点站代号解析，详见 2.1 |
| `stacard-engine.js` | 具名导出 `createStaCard`；另外把瓦片与投影挂到 `window.CGoMapTiles` | ES module，五城（沈 / 大 / 长 / 哈 / 呼）的 `stacard/script.js` 相对 import | 高德瓦片地图卡片（ES module）；并把瓦片与投影挂到 `window.CGoMapTiles` 供 classic script 取用，详见 2.1 |
| `station-title.js` | `window.CGoStationTitle.createStationTitleNormalizer` | classic script，接入城市在 `{city}.js` 引入（沈 / 大 / 长 / 哈） | 侧栏站名标题归一化（站类判定、标题拼装、MutationObserver 安装与防自触发） |
| `tip-card.js` | `window.CGoTipCard.render` | classic script（目前仅沈阳引入） | 车站信息板提示卡片 DOM（与上游官方模板结构一致） |
| `label-active.js` | `window.CGoLabelActive`（`sync`） | classic script，目前仅沈阳在 `{city}.js` 引入 | 呼出线随站名标签同步 active 与淡化（按 `data-cgo-callout` 配对），详见 2.1 |
| `tram-label-scale.js` | `window.CGoTramLabelScale`（`apply`） | classic script，接入城市在 `{city}.js` 引入（沈 / 大 / 长） | 有轨车站站名标签字号缩到 80%：优先按城市 `isTramStation` 判定，兜底按 `HNT` 前缀 / 线路名「有轨·轻轨」/ `tram-*.svg` / 公司名「有轨电车」识别；只改字号与行高，站名重建后自动补做 |
| `adjacent-jump.js` + `adjacent-jump.css` | 无对外接口（自动注册 `cgo-adjacent-jump` 模块） | classic script，接入城市在 `{city}.js` 引入（沈 / 大 / 长 / 哈 / 呼；福州未引入） | 「上一站 / 下一站」点击跳转 + **已拆除站纠正**：面板装配完成后给 `info-value` 反查目标站并绑定跳转，并据 `window.CGO_RETIRED_STATIONS` 把指向已拆除站的邻站改写为沿站序向外第一座活站、滤掉接驳徽标里已拆除的对端（core 零改动），详见 2.1 |
| `calligraphy.js` + `calligraphy.css` | `window.CGoCalligraphy.register` | classic script（目前仅沈阳引入） | 站名题字渲染机制（沈阳特色，其他城市可选用）；素材缺失时给「投稿 / 反馈」入口，详见 2.1 |
| `facilities.js` + `facilities.css` | `window.CGoFacilities`（`register` / `registered`） | classic script，接入城市在 `{city}.js` 引入（沈 / 大 / 长 / 呼），须早于城市设施模块 | 车站设施板块（配置驱动，含可选的车站层级图），详见 2.1 |
| `construction.js` + `construction.css` | `window.CGoConstruction`（`register` / `getApi`） | classic script，**先于数据与城市配置加载**；城市在 `{city}.js` 的 `loadStationBoardModules()` 中按 `construction.js → data_construction.js → 城市配置模块` 的顺序引入 | 建设进度数据查询、状态分类、车站信息板「建设进度」模块（`line-tab` / order 40，放在内容区最末端，设施列表风格；在建线路入口 order 39，同置末尾），详见 2.1 |
| `construction-progress-map.js` + `construction-progress-map.css` | `window.CGoConstructionProgressMap`（`show` / `hide` / `toggle` / `rebuild` / `visible`） | classic script，在城市配置模块之后加载；读取 `window.CGO_CONSTRUCTION_PROGRESS_CONFIG`；接入城市：沈 / 大 / 长 | 建设进度专题图：左右线轨道、施工站点、区间热区与弹窗、图例；**保留原站名；沈阳另保留呼出线**，不克隆标签，详见 2.1 |
| `feedback.js` + `feedback.css` | `window.CGoFeedback`（`open` / `registerKind` / `kinds`） | classic script，接入城市在 `{city}.js` 引入（沈 / 大 / 长 / 哈 / 呼；福州未接入）（**建议**早于 `exits.js` 与 `calligraphy.js`；这两者都在**打开面板前补登记**一次自己的场景、幂等，故先后顺序并不敏感，见 `exits.js` 内注释） | 反馈面板：出入口「待补充」、题字投稿与右上角「更多」入口共用，七类场景，详见 2.1 |
| `exits.js` + `exits.css` | `window.CGoExits.register` | classic script，接入城市在 `{city}.js` 引入（沈 / 大 / 长 / 哈 / 呼），须早于城市出入口模块 | 车站出入口独立页签：分布小地图 + 出口条目，配置驱动，详见 2.1 |
| `exit-search.js` | `window.CGoExitSearch`（`search` / `exitsById` / `exitLabel` / `attach`） | classic script，接入城市在 `{city}.js` 引入（沈 / 大 / 长 / 哈 / 呼；福州无出入口数据未引入），须晚于 `exits.js` | 出入口检索：全局搜索栏命中出入口（包装 core 搜索框的 `oninput`，**core 零改动**）+ 行程规划起终点的出入口命中与「指定 / 不指定口」，详见 2.1 |
| `exit-vertical.js` | `window.CGoExitVertical`（`codesOf` / `match` / `collect` / `rowHtml`） | classic script，**沈阳 / 大连 / 长春**在 `{city}.js` 引入，**须早于 `facilities.js` 与 `exits.js`**（两者都调用它；未引入的城市经可选链跳过） | 把属于某个出口的扶梯 / 电梯从设施板块搬到出口页签（前缀判据），详见 2.1 |
| `opening-schedule.js` | `window.CGoOpening` | classic script，接入城市在 `{city}.js` 引入（沈 / 大 / 长） | 未开通区段与车站的**开通时刻**：状态转换、待开通登记、到点自动刷新，以及未开通车站 footer 的开通文案与倒计时（详见第四节） |
| `opening-schedule.css` | — | 由 `opening-schedule.js` 按自身 URL 注入 | 上述倒计时框的样式（同 `calligraphy.css` 的做法） |
| `line-link.js` | `window.CGoLineLink`（`list` / `atStation` / `ofLine` / `throughPairs` / `mergeStationLines`） | classic script，**目前仅大连**在 `{city}.js` 引入，须早于 `route-data.js` | 线路接续声明解析：城市用 `lineLinks` 声明「哪两条线在哪个站接续、是否贯通运行」。声明 `through: true` 时，规划内核把经由衔接站的跨线视作同一列车（不计换乘、无换乘耗时），车站详情也把整条贯通区段合并成一条线、相邻站跨线相连。**可选 `toward`（方向站 ID）**：贯通只跑一侧时用它锁定方向——规划内核只在「换乘后沿该方向能坐到 `toward`」时才按同一列车处理，反方向 / 另一条支线仍计一次换乘（苏州有轨 2 / 5 号线在航船浜只在往苏州新区火车站方向贯通）；不写 `toward` 即两侧都贯通（大连 3 号线支线 ⇄ 13 号线） |
| `loop-direction.js` | `window.CGoLoopDirection`（`of` / `label` / `orientation`） | classic script，按需引入（沈 / 大 / 长 / 哈 / 福 已引入；呼和浩特无环线，未引入），须早于行程规划与时刻表渲染 | 环线乘车方向的环别文案（按站序做鞋带公式判顺 / 逆），详见 2.1 |
| `geo-estimate.js` | `window.CGoGeoEstimate`（`estimateForPair` / `metersBetween` / `applyToPanel` / `loadCoordIndex` / `ready`） | classic script，接入城市在 `{city}.js` 引入（沈 / 大 / 长） | 站距「约X米」估算的经纬度优先实现：观察 `#info-panel`，把命中的「(约X米)」按球面距离**就地改写**（核心是 ES module、顶层函数与 `STATION_GEO_MAP` 不外泄，无法外部覆盖，故走事后改写）；同城同名歧义或球面值异常偏离时保留画布值。`metersBetween(fromSid, toSid)` 是给「主动改写邻站」用的裸球面距离（无偏离窗口） |
| `route-data.js` + `route-planner.js` + `route-panel.js` + `route-panel.css` | `window.CGoRouteData`（`build` / `amapCoordIndex` / `collectVirtualTransfers` / `hourSlots`）、`window.CGoRoutePlanner`、`window.CGoRoutePanel` | classic script，六城在 `{city}.js` **按 data → planner → panel 的顺序**引入（沈 / 大 / 长 / 哈 / 呼 / 福） | 行程规划：网络构建 / 多目标 Dijkstra / 票价结算 / 结果面板（**须按 data → planner → panel 的顺序引入**），详见 2.1 |
| `nearest-station.js` + `nearest-station.css` | 无对外接口（自动接管 `#locate-btn`） | classic script，六城在 `{city}.js` 引入（沈 / 大 / 长 / 哈 / 呼 / 福） | 跨城市「查找最近车站」：在 `#locate-btn` 上以**捕获阶段**扣下核心 `findNearestStation` 的点击，本模块自足地定位、换算 GCJ-02、比对全城站点后，改用 `cgo-modal` 三选一（切换到更近的城市 / 查看当前城市最近车站 / 取消），替掉核心那个同步 `confirm`；样式表由脚本按自身 URL 注入 |
| `sidebar-refit.js` + `sidebar-refit.css` | `window.CGoSidebarRefit`（`refresh`） | classic script，六城在 `{city}.js` 引入（沈 / 大 / 长 / 哈 / 呼 / 福）（**须晚于 `route-panel.js`**，同名同权重样式以本层为准） | 桌面端固定侧栏（body.legend-pinned）形态改造，向官方 /map 靠拢，详见 2.1 |
| `viewport-inset.js` | 载体 `window.CGoViewportInsets`（`{left, right, bottom}`，px）、接口 `window.CGoViewportInset`（`refresh` / `compute` / `fit`） | classic script，六城在 `{city}.js` 引入（沈 / 大 / 长 / 哈 / 呼 / 福） | 浮层遮挡上报：把「哪一侧被遮多少」写回引擎，详见 2.1 |
| `svg-raster.js` | `window.CGoSvgRaster`（`sanitizeXml` / `imgFromData` / `collectCss` / `applyRootVars` / `cdata` / `bytesToBase64` / `stringToBase64`） | classic script，六城在 `{city}.js` 引入（沈 / 大 / 长 / 哈 / 呼 / 福），**须早于 `poster.js` 与 `tools/opening-history.export.js`** | 海报出图与沿革视频导出**共用**的栅格化零件：净化 XML 非法字符、SVG 文本 → `<img>`（base64）、收集同源样式表、搬 `--变量`、CDATA 转义、base64 编解码，详见 2.1 |
| `poster.js` | `window.CGoPoster`（`render` / `loadCss` / `toDataUrl` / `inlineImages`） | classic script，六城在 `{city}.js` 引入（沈 / 大 / 长 / 哈 / 呼 / 福），**须晚于 `svg-raster.js`、早于 `share-card.js`** | DOM 海报栅格化（克隆 → 搬自定义属性 → 内联同源位图 → `foreignObject` → canvas）：分享卡的一次性成像基建。公共零件取自 `svg-raster.js`，其余（webfont 内联 / 裁边）自持，详见 2.1 |
| `share-card.js` + `share-card.css` | `window.CGoShareCard`（`open`） | classic script，六城在 `{city}.js` 引入（沈 / 大 / 长 / 哈 / 呼 / 福），**须晚于 `route-panel.js` 与 `poster.js`** | 车站卡 / 行程卡分享弹窗：卡片预览 + 下载图片 / 复制链接 / 分享链接。在 **document 捕获阶段**扣下两个 `.panel-share-btn`（core 零改动），深链 `?city=&from=&to=[&need=]`，详见 2.1 |
| `map-tools.js` + `map-tools.css` | `window.CGoMapTools`（`open` / `openTool(tool, stationId?)` / `close` / `registerTool(def)`） | classic script，六城在 `{city}.js` 引入（沈 / 大 / 长 / 哈 / 呼 / 福）（须晚于 `route-planner.js`） | 地图小工具（票价图 / 等时圈 / 多人汇合）：入口、选站链路、分层设色与结果小窗，详见 2.1 |
| `opening-history.js` + `opening-history.css` | 经 `window.CGoMapTools.registerTool` 注册成**免选站工具**（`window.CGoOpeningHistory` 只暴露 `hasData` / `mount` / `unmount` / `open`）；另把沿革里已拆除的站暴露成 `window.CGO_RETIRED_STATIONS`（供 `adjacent-jump.js` 等后处理读取） | classic script，六城在 `{city}.js` 引入（沈 / 大 / 长 / 哈 / 呼 / 福）（须晚于 `map-tools.js` 与城市 `data_opening_history.js`） | 线网发展史动态演示：按开通沿革把线网逐段「长」出来（区段沿真实走向生长 → 新开车站脉冲 → 段间跳视口 → 播放 / 暂停 / 重播 / 倍速 / 跳年份），并可把选定区间导出为 **1280×720@30fps 的 MP4**（WebCodecs `VideoEncoder` + mp4-muxer，按需注入），详见 2.1 |
| `rdot-label.js` | `window.CGoRdotLabel`（`apply` / `hasRailLink` / `peersOf` / `transferTables` / `stationTable`） | classic script，由 **main.html 在全部数据脚本之后全局引入**（各城零配置；core 是 module、最后执行，故治理必然先于渲染） | 国铁散点（`type: "rdot"`）站名标签：无轨交接驳时**强制显示**、有接驳后**隐藏**（由同名轨交站名承担识别）；底图按终态接驳隐藏、演示按对端入场逐帧显隐，详见 2.1 |

### 2.1 各模块要点

> 上表只留一句话职责；下列模块的机制细节较多，单独成小节（排列与表格行序一致）。

#### timetable-renderer.js —— 首末班车渲染与日期 / 季节判定

首末班车「归一化行 → HTML」、日期类型判定（`workday` / `restday`，内置 2027 年全国节假日日历，城市可覆盖）、**季节判定（阈值由城市传入）**、终点站代号解析（`line-first` / `line-last` 跳过未开通车站）、未开通车站过滤、按日期类型取行（`rowsForDayType`）、季节与日期类型标签的差异判定。<br>行模型见文件内 typedef：`first` / `last` 一律是字符串，日期类型分档落在**行**上（行带 `dayType`，缺省为通用），共享层不猜值的形状

#### stacard-engine.js —— 高德瓦片地图卡片

高德瓦片地图卡片：坐标索引、占位 HTML、瓦片网格、缩放交互、ResizeObserver 生命周期。`window.CGoMapTiles = { TILE_SIZE, getTileUrl, lngLatToPoint }` 是**给 classic script 用的共享出口**：本引擎是 ES module，而出入口页签（`exits.js`）是 classic script，两边无法互相 import，挂全局总好过让那边复刻一份瓦片模板与投影（本文件开头刚收敛过三份重复实现）。使用方须在**渲染时**读取（本模块 defer 加载，早于其时机的取不到）

#### label-active.js —— 呼出线随标签进入 active

呼出线随站名标签进入 active、也随它淡化：城市给引线元素打 `data-cgo-callout="<车站 ID>"`（引线重建时也要带上）、给装引线的图层打 `data-cgo-callout-layer`，本模块据此把「标签 `label_<ID>` 带 `.active`」同步成引线的 `cgo-callout-active`，并把标签的计算淡化抄给引线（`opacity` 与 `filter` 都抄：路线高亮的淡化走 `filter`、核心让位支线走内联 `opacity`）。引线整层重画后由本模块补回。只管类名与引线自己的 opacity/filter，线宽/颜色等观感由城市样式表定义（沈阳见第三节）

#### adjacent-jump.js + adjacent-jump.css —— 上一站 / 下一站点击跳转

车站详情「线路」页签里的「上一站 / 下一站」原本只是纯文本；本模块注册一个**空渲染**的 `cgo-adjacent-jump` 模块（`line-tab` 槽、order 21，紧跟 core 的 `adjacent-stations` 之后），借 `onMounted` 在面板装配完成后给已有的 `.info-value` 事后增强，对 core 零改动（与 `geo-estimate.js` 的「面板就地改写」同一思路）。目标站 ID 走**站名反查**：取 `info-value` 的首个非空文本子节点（其后那个 span 是距离，不参与匹配）回查 `processedStations.cn`；同城同名多站（如沈阳有轨 / 地铁两个「杨官」）按「与当前站在任一线路站序上相邻」收窄，**仍歧义就不绑**——宁可该行保持纯文本，也不跳错站；反查忠实于「显示什么跳什么」，`line-link.js` 贯通合并改写过的 prev / next 也能正确解析。绑定后补 `data-cgo-jump-sid`（CSS 可点击形态的钩子）、`role="button"` + `tabindex` + `aria-label`（Enter / 空格可触发）；点击调 `selectStation(sid)` 后再按**线路名**点选新面板里的同名页签，保住「沿线上下站连续浏览」的链路（不必复刻 core 的 `relatedLinesInfo` 排序，且天然覆盖贯通改名的线名）。样式表由脚本按自身 URL 注入。无配置项，城市引入脚本即生效，可在 `stationBoard.modules` 里以 `cgo-adjacent-jump: { enabled: false }` 关闭

同一处还兼作**已拆除站纠正**：沿革数据里 `removed` 的站（如长春 3 号线原辽宁路站 0323），线路站序仍保留它以便演示还原历史形态，核心并不知道它已不存在 —— 于是非演示态下「上一站 / 下一站」会把它当活站。本模块读 `opening-history.js` 暴露的 `window.CGO_RETIRED_STATIONS`（收集 `station-state` / `line-state` 的 removed，含停运段上站级豁免 `except: [{ state: "removed" }]` 的站），把指向这些站的邻站改写为**沿站序向外第一座活站**（分支线按 way、环线首尾相接），距离用 `CGoGeoEstimate.metersBetween` 按经纬度重估（取不到就只留站名）；「可接驳或付费换乘至 / 电子客票可免费站外换乘」行里对端已被拆除的徽标也一并滤掉（滤空则整块移除）。演示（`#map-content` 挂 `cgo-oh-stage`）进行中不干预 —— 拆除 / 幽灵站的显隐由演示层按时间轴自行呈现

#### calligraphy.js + calligraphy.css —— 站名题字

站名题字渲染机制（沈阳特色，其他城市可选用）；样式表由脚本按自身 URL 注入。题字素材缺失时（横图未采集 / 题写者待考）在展开区给出一句说明 + 一个「投稿 / 反馈」按钮，点击打开共享层的反馈面板（`feedback.js` 的 `CGoFeedback.open({ kind: "calligraphy", … })`——本模块只注册这一种场景的文案，联系方式与正文模板都在反馈层，不再硬编码主理人链接与 QQ 群号）

#### facilities.js + facilities.css —— 车站设施板块

车站设施板块（配置驱动）：城市只声明数据全局名、各类设施的名字与 CGoUI 图标、可选的**车站层级图**（官网剖面图热链）与来源标注；渲染、逐条开合（`详情 / 收起`）与「官网图加载失败即清空该块」都在本层。位置段是自由文本、按来源原文逐段展示；换乘站的段落带 `line` 时标出线名（两条线**共用**的位置在抓取阶段已合并、不带 `line`，故不标）。类型可带 `tone`（如长春给 AED 配 `tone: "alert"`），本层把它转成 `cgo-fac-row--<tone>` 修饰类，配色由本层样式表给（`alert` = 图标与开合按钮文字转红，用于急救设备）。样式表由脚本按自身 URL 注入。沈阳、大连、长春、呼和浩特已接入（大连官网无剖面图，故不配 `levelMap`；长春的换乘站按已查证的共用站厅 / 同台换乘登记表合并，见第三节）

#### construction.js + construction.css、construction-progress-map.js + construction-progress-map.css —— 建设进度

建设进度共享层分两块：`construction.js` 负责数据 API、状态语义与车站信息板「建设进度」模块；`construction-progress-map.js` 负责主地图专题图层。数据格式沿用青岛 `city/qingdao/data_construction.js`：按线路 ID 组织 `stations` 与 `segments`，区间明细按 `side`（左线/右线）记录 `date` / `status`，`date` 只允许 `YYYY-MM-DD`、`YYYY-MM`、`—`，推测日期用 `estimated:true`；日期统一使用真实日期，不按“全线洞通”反推单站/单区间。**不要**在本层写死城市线路 ID、站名或颜色；线路顺序、数据全局名、文案由城市配置传入。

`CGoConstruction.register({ idPrefix, dataGlobal, title, order, targetTab, sourceNote })` 注册 `<idPrefix>-construction-progress` 模块；`getApi(idPrefix)` 返回 `getLine/getStation/getSegment/getSegmentDetails/classifyStatus/statusColor/renderSegmentDetails`。信息卡只展示“上一区间 / 本站 / 下一区间”中有数据来源的节点；边界既有站没有站体条目时仍可因相邻区间显示。样式复用沈阳车站设施列表的 `info-row` 骨架（左侧图标 + 名称、右侧计数/状态 + “详情”折叠、展开小字缩进、底部来源注），不依赖 `facilities.css`，颜色走主题变量。状态分类以文本优先：`暂未/未开/未施工/未掘进` → 未开始，`掘进中/施工中/主体结构施工/开挖中/建设中` → 建设中，`封顶/贯通/完成/验收/已预留` → 已完成；**新增状态词必须同步检查正则**，并避免把 `—` 当成有效日期。

专题图配置写在 `window.CGO_CONSTRUCTION_PROGRESS_CONFIG`：`{ idPrefix, lineOrder, dataGlobal, title, sourceNote, fitOnShow? }`；`fitOnShow: true` 时进入专题会自动把在建线路包围盒适配到视口（长春 1/3 南延、9 一期分布在图南/东侧，已启用）。入口注册为 `CGoMapTools` 的免选站工具（`id: construction-progress`）：打开右上角「更多 → 地图小工具」，在工具列表点「建设进度 → 开启」即可切换专题；再次点击同一入口会退出专题并收起小工具窗口；**不占用缩放控件**。桌面端图例与区间详情分别注册为 CGoWM 窗口（`cgo-construction-legend-window` / `cgo-construction-detail-window`），两者均支持**浮动 / 固定到右侧栏**（`allowModes: ["float", "sidebar"]`）、拖动、最小化与标题栏关闭；关闭图例窗口即退出专题，关闭详情窗口只收详情。图例内的「退出建设进度」按钮只在移动端 / 非 CGoWM 回退图例显示，桌面窗口用标题栏关闭即可；移动端回退为固定图例与底部抽屉。专题模式不改写/不克隆 `#labels-layer`，因此**沈阳换乘站的呼出框与引线保持原样**。背景线网使用与路线规划结果同源的 `--cgo-dim-filter` **滤镜**淡化（逐 `.line-visual-inner` / `.line-visual-overlay` 施加，不用 opacity，避免半透明叠影）；**整条线都未开通的线路**（如 6 号线）由 JS 标记 `.cgo-cpm-base-hidden` 后隐藏并由进度层按状态重绘；**已有运营段的 9/10 号线**保留淡化底图线，只有在建延伸段由进度层叠绘。图层从下到上：基础线网 z10 → 基础站点 z20 → **背景线路站名标签 z22（同样用 `--cgo-dim-filter` 淡化）** → 进度层 z25 → 沈阳呼出线独立层 `#shenyang-callout-layer`（**普通模式 z10，进度模式 z28**）→ **未开通线路 / 在建边界站 / 换乘站标签 z30（`.cgo-cpm-label-active`，保持原色）** → 选中标签 z35，`#lines-layer` 不再抬高。站名分层不移动、不克隆标签节点：专题模式下给 `#labels-layer` 去 stacking context，让 `.label-group` 的 z-index 直接参与 `#map-content` 排序；未开通线路侧的换乘站若 `hideLabel`，其同名既有线标签也会标记高亮。呼出线改由 `city/shenyang/modules/shenyang_map.js` 挂到独立 SVG host（`data-cgo-callout-host`，`css/style.css` 同步选择器），普通模式下呼出线在基础线网之上、基础站点/站名之下；进度模式下背景线网/背景站名位于进度图元之下、呼出线压在进度层之上、未开通线路标签在呼出线之上；`label-active.js` 在引线重画后同步 active 与淡化滤镜。状态语义对齐 SJURT（**已封顶·已贯通 / 施工中·掘进中 / 未开工·数据暂缺合并**），但颜色与线型沿用青岛项目：封顶/贯通=线路色实线，施工/掘进=线路色+白芯，未开工/暂缺=**灰色实线**（`#7d7d7d`、线宽 4），既有运营衔接站=线路色封顶站样式（不再单列“已开通”）；站点：封顶=白外圈+线路色芯，施工=线路色外圈+白芯，未开工/暂缺=白外圈+灰芯。**数据暂缺**整段无节点时两侧都画灰色实线，已知单侧时只补缺失侧灰色实线，且不生成热区/详情；它与“未开工”合并展示，避免把“没查到”误读成“已开工/已完工”。图例统一中性色，每条状态只放一个「线 + 站点」图元：已封顶/已贯通=实心站、施工中/掘进中=白芯线+白芯站、未开工/数据暂缺=灰色实线+空心站；不再按线路铺多条色条，地图实际轨道/站点颜色仍按线路色（未开工/暂缺为灰）。区间热区可点击/键盘打开详情窗，Esc/关闭按钮/外部点击关闭。当前只做基础轨道/站点/热区/详情/图例，**“新”星标与完整键盘导航未纳入首版**。信息卡 `.cgo-con-section` 顶部用 `1px dashed var(--divider)` 与上方板块分隔，与「换乘」板块同一套灰色虚线样式；上一/下一区间即使暂无公开节点，也在有本站节点时保留「暂无进度数据」占位；区间右侧不再写「N 条」，改为左右线状态色块并列（悬停/读屏可读状态）。沈阳数据口径：优先录公开报道明确到左右线的节点（2026-12 补充了 6 号线文观/观西/西金/金英/英铁、自动化所—市图、南堤西路—长白岛、长白岛—马总、下满右线、雪沙左线，10 号线沈本二街—莫子山左线等）；盛京SJURT（合作方，更新较慢）2026-04.1 版进度图中**绿色=已贯通**的节点按 4 月状态补齐（6 号线 26 条侧别轨道、9 号线 5 条侧别轨道），单侧日期未公开记 `—`，橙色/灰色（施工中/未开工）不按 12 月状态硬填；10 号线 6/9 营城子—桑林子右线始发按 6/9 文补入；往期月报（2025-06/2025-12/2026-02）补 6 号线 0620–0621 左 2025-06-02、0619–0620 右 2025-06-11、9 号线 0927 封顶 2025-06-10、0923–0924 右 2026-01-12、0926–0927 左 2026-01-02、10 号线 1024 封顶 2026-02、1034–0628 左始发 2026-02 等；报道中的工程名/旧名（营城子南、国展中心、苏家屯、高楼村、新立堡桥、张官屯等）按映射表落到本地站 ID。信源以官方/地方媒体为主，SJURT 作补充，自媒体不单独定当前状态。9 号线“全线洞通”仅作区间级事实，不逐侧套 2026-06-08 日期；按 2026-02 月报 1.2 补王公左线 2026-01-02（3.24 为四条盾构线路全部贯通汇总节点）；6/10 号线缺侧按用户提供的 2026-10-29 十号线南延图、2026-10-22 六号线图（区间级色块，紫=施工、绿=贯通）补齐：10 号线 22 条、6 号线 2 条；补后 10 号线 30/30、6 号线 56/56，无缺侧；图像未分侧，已有更晚日期/分侧来源的已知侧保留原值；图中只有状态、没有真实始发/贯通日期，相关日期留空（`formatDate` 未知返回空，信息卡/详情窗以 `.cgo-con-date:empty` 隐藏；`区间掘进中` 显示开始掘进日期，`区间贯通` 显示贯通日期）。专题模式站名高亮/淡化按**站 ID 或同一物理坐标**匹配，不再按站名批量匹配（避免 9 号线在建杨官 0924 把有轨 T516 同名站一起保留原色）。往期月报（2025-04/2025-01~02/2024-12/11/10/09）另补 6 号线 0601–0602 左 2024-12、观西左 2024-12/右 2024-11、南文左 2025-04、文市右 2025-04、葵苏双线 2025-02、马总站 2024-09、下河湾站 2024-11、张官屯/祝科南街站 2024-11 等；浑族双线、南堤西路—长白岛右线、长马左线已改按 SJURT 日期，雪松路站 2024-12 月报仍与 2026-08-03 冲突标待核。换乘既有站与未开通线路使用不同站 ID 时（如 1 号线中街 → 6 号线中街、2 号线雾开河大街 → 9 号线雾开河大街），共享层还会注册独立的「在建线路」入口模块（**order 39，与建设进度同在内容区最末端、transfers=30 之后**；按钮「查看在建站详情」→ 打开未开通线路车站并显示建设进度）；同站 ID 的换乘（如大连 4 号线与既有线）已在线路页签中，不重复生成入口。既有站的长面板会把底部模块裁掉；按用户要求，**「在建线路」入口与建设进度分区都放在内容区最末端：`construction-links` order 39、`construction-progress` order 40（均在 transfers=30 之后）**；既有站长面板需向下滚动 `.panel-body` 查看（不再置顶）。

大连 / 长春口径（2026-12-17 补充）：大连 4 号线一期按官方 17 站（梭鱼湾—营城子）录入，`0401` 梭鱼湾东属二期暂不纳入；2026-12-04 官方 13 站封顶、营城子/前牧/辛寨子未开工、工业大学施工中，区间按报道填、日期找不到留空。长春 1 号线南延 6 站（含既有红嘴子→红石区间共 6 区间，按 2025-11-19 全线洞通记贯通）、3 号线南延 2 站（含长影世纪城→天泽大路共 2 区间，按 2026-05 月报记贯通）、9 号线一期 8 站 7 区间（按 2026-05/08 月报记贯通）；1 号线 4+2 分段开通未写入 `data_opening`。详见 `.tmp/dalian-changchun-construction-2026-12-17.md`。

接入城市（沈阳 / 大连 / 长春）的加载顺序（`{city}.js` 的 `loadStationBoardModules()`）：`construction.js → data_construction.js → city/{city}/modules/{city}_construction.js → construction-progress-map.js`；`stationBoard.modules` 加 `<city>-construction-progress: { enabled: true, targetTab: "line-tab", order: 40 }`（内容区最末端；若城市有在建线路入口模块则 order 39，同置末尾）；`sw.js` 登记四个共享文件与城市数据/配置。其他城市复用同一套文件时，只需替换数据、`lineOrder`、文案与城市配置；**不要**复制青岛 2k+ 行的专题图。

#### feedback.js + feedback.css —— 反馈面板

反馈面板：站内所有「向维护者反馈数据问题」的地方共用它——出入口说明缺失（`exits.js` 的「待补充」标）、题字素材缺失（`calligraphy.js` 的投稿按钮）、以及**右上角「更多」菜单里的「反馈与纠错」**（本模块在运行时把这一条补进 `main.html` 的下拉里、插在「偏好设置」之后，不侵入 `main.html` / core，与 sidebar-refit、map-tools 同一手法；菜单最终顺序为 地图小工具 → 偏好设置 → 反馈与纠错 → 帮助与关于 → 贡献与主理人，末项是静态的 CONTRIBUTING 入口）。面板把**定位信息**拼成一段可复制的正文（城市 / 车站 ID / 相关数据文件路径），给出「复制」「新建 GitHub Issue（预填标题与正文）」「加入 QQ 群」三条出口，剪贴板不可用（非 https / localhost）时退回「选中正文 + 提示手抄」。场景由使用方 `registerKind(id, template)` 注册：模板含 `modalTitle` / `heading` / `subject` / `context` / `notePlaceholder`，**写了 `label` 的才会出现在「更多」入口的场景切换里**（`order` 决定排序，缺省 500）；本模块内置 `general`（其他 / 综合）、`timetable`（首末班车）、`fare`（票价）、`route`（路线规划）、`ux`（操作体验）五种，`exits.js` 注册 `exit`（出口说明）、`calligraphy.js` 注册 `calligraphy`（站名题字）——共七类，切换器里的顺序是 出口说明 → 站名题字 → 首末班车 → 票价 → 路线规划 → 操作体验 → 其他。从通用入口进来的场景没有车站 / 出口上下文，模板会退化成「请在补充说明里写明」；**路线规划**会带上最近一次查询的起终点（监听 `route-panel` 本就发出的 `cgo:route-planned`，反馈层因此不反向依赖规划内核）。`open()` 在调用方未给 `cityId` 时回退到当前城市（`CURRENT_CITY` / `CityDataManager`），故通用入口的正文里不会出现空城市。仓库地址、QQ 群号与分享链接都是**项目级常量**（不含任何城市私有信息），可用 `window.CGO_FEEDBACK_REPO` / `window.CGO_FEEDBACK_QQ` / `window.CGO_FEEDBACK_QQ_URL` 覆盖（链接置空串则该按钮不出现）。样式表由脚本按自身 URL 注入

#### exits.js + exits.css —— 出入口独立页签

车站出入口**独立页签**（配置驱动）：顶部一张**分布小地图**（标出各线路的站厅位置与全部出入口；瓦片与 Web Mercator 投影取自 `window.CGoMapTiles`，见 `stacard-engine.js`；容器未显示时用 ResizeObserver 等它露面再画），下面是一条条出口——「方形编号徽标 + 出口描述 + 所属线路 + 公交线路 + 周边地标 + 该口的扶梯 / 电梯（后者见 `exit-vertical.js`）」，各字段缺哪个就不渲染哪一行；出口之间用**虚线底线**分隔（不再各自成卡片），`closed` 为真的整条压暗并加标签。**地图上的标记配色全部硬编码、不跟随亮暗主题**（底图是浅色栅格图，跟随主题会在暗色下变成白底浅字）：线路站厅直接沿用 `.stacard-pin-dot` 的观感（12px 圆点 + 白描边 + 投影，只靠颜色区分线路、**不带文字**），出入口则是白底胶囊 + 编号，两者一眼分得开。**出口标题默认就是 `desc`**（维基「出口指示」原文，如「解放路（西侧）」；维基没给的口以「相对所属线路站厅的方位」填空，如「西北口」）——编号由左侧方形徽标承载，标题里不再重复；**只有没有 `desc` 的口**才回落成「A 口 / 1 号口」这样的编号文案（以数字开头的写「1 号口」，哈尔滨的出口编号就是 1 / 2 / 3a 这种）。**兜底的 `roads`**（最近道路的侧向，形如「迎宾街 路南/北站路 路东」，四正方向、最多两条**且必定互相垂直**）只在没有 `desc` 时以弱化小字跟在标题后，免得同一件事说两遍。**说明未收录的口挂「待补充」标**：`desc` 缺失、或它只是「相对站厅方位 + 口」的填空（`desc === bearing + "口"`）时，标题旁出现一枚虚线胶囊，点它打开共享层的**反馈面板**（`shared/feedback/feedback.js`；本模块只把「出口说明」这一种场景的文案注册进去，正文带出口编号与数据文件路径）。`window.CGoExits.openFeedback(ctx)` 保留为转发入口。高德逆地理的「最近路口方位」留在 `geoDesc`，**只留档不渲染**。`bearing`（相对所属线路车站的 8 向方位）默认只存不渲染；城市在 `CGoExits.register` 里开启 `bearingAsTitle: true` 后，出口标题改用「方位 + 口」（如「西北口」），原 `desc` 下移为正文第一行（`desc` 本身就是方位填空时不重复显示）。呼和浩特已启用该模式。**编号徽标恒为 22×22 正方形**：多段编号按「第一段连续字母 / 数字」拆成主字 + `<sub>` 下标（C1 → C₁、D1 → D₁），仍放不下的由 `onMounted` 按实测宽度横向 `scaleX` 压扁，不把正方形撑成长方形。页签本身由城市在 `stationBoard.tabs` 里声明（`{ id: "<city>-exits", title: "出入口", icon: "gate" }`，`id` 与共享层模块的 `targetTab` 一致），渲染在「车站信息」之前，**激活底线取 `--cgo-exit-accent`**（默认回落 `--success-color`，哈尔滨 / 呼和浩特按导视牌取色覆盖为 `--warning-color`）（按 `data-custom-tab$="-exits"` 匹配，与线路页签的线路色、车站信息的文字色区分开）；另配 `facilityGlobals`（指向城市设施表）时才会把扶梯 / 电梯挂到出口下。样式表由脚本按自身 URL 注入。已接入：大连（官网接口 + 高德补方位与坐标）、沈阳 / 长春 / 哈尔滨（来自高德 Web 服务 API）、呼和浩特（出口编号与描述来自中文维基百科，方位按高德地铁图出入口坐标计算）。页签内的**需求行与行程规划完全同一套**（`.cgo-rt-need-opts` / `.cgo-rt-need-opt`，样式在 route-panel.css）：**「步行」+ 各城 `CGO_EXIT_FILTERS` 的需求段**（沈阳即 步行 / 携带行李 / 无障碍 三段；只配一段的城市就两段），图标 + 文字、**单选**、默认落在「步行」（= 不筛选、恢复全部），激活态 `.is-on` 且 `aria-pressed` 同步给读屏；`exits.css` 只留本行外边距。切段即就地 `applyFilter`（出口条目隐藏、小地图徽标 `.is-hit` / `.is-dim`）

#### exit-search.js —— 出入口检索与搜索栏命中

一个关键词既能命中车站、也能命中 `data_exits.js` 里的出入口条目。匹配字段与打分：周边地标（`landmarks`）100、「站名 + 口编号」直查（如「沈阳北站A」）90、出口指示（`desc`）与道路侧向（`roads`）80、单独命中站名 60（该站各口顺带列出供指定）；每站最多列 4 口、总上限 6 条（行程候选里 5 条）。只收**非点线**车站（口径同 `exits.js` 的 `onRidableLine`），数据从 `CGoExits.registered` 按当前城市取（`getActiveCity().id`，防跨城 ID 撞号）。**命中项主次对调**：用户搜的地标 / 出口指示当主标题，站名 + 口退为次行，图标统一 `location`；`context` 缺失的口回落成「站名 A 口」主标题。两个消费方：

1. **核心全局搜索栏**——**不改 core**：core 对搜索框用的是属性赋值（`oninput` / `onclick`），等它绑定完成后由 `attach()` 包装 `oninput`（先跑 core 原逻辑、再把出入口命中项追加进 `#search-results-list`，复用 `.search-item` 天然纳入上下键 / 回车导航，并清掉 core 的「未找到相关车站」占位）；点击时 core 的 `onclick` 先 `selectStation`，本模块再登记 `requestExitFocus` 并用 rAF 重试切到出入口页签（搜地标的用户就是要看这个口，不等他自己翻页签），随后派发 `cgo:exit-search-hit { cityId, sid, code, keyword }`。core 重建搜索 DOM（形态切换）后新元素没有记录，800ms 轮询的下个周期自动补挂；WeakMap / WeakSet 保证同元素不重复包装。
2. **行程规划起终点**（`route-panel.js`）——候选列表合并出入口命中项（同样主次对调，`data-exit` + `data-landmark` 记下口与地标来源）；选中后 `state.fromExit / toExit`（null = 不指定）与 `state.fromExitLandmark / toExitLandmark`（这个口是从哪个地标命中的）一并落状态。**指定口的控件内嵌在输入框行内**：右侧触发钮显示「全部 / 口编号」（指定后主题色高亮），点开才在字段下方浮出「不指定 / A / B …」菜单——字段高度与纯输入框完全一致，不单独占行；换站 / 改口清地标来源、对调时口与地标随站一起交换，地图选点 / 定位 / 从车站面板预设同理。输入框回显带口与地标（如「陵西 B 口 · 沈鼓集团」）。**结果展示按「起终点都是地标」的口径**：结果标题（浮层起讫行与侧栏标题）有地标侧直接显示**纯地标名**（「起点地标 → 终点地标」，无地标侧回落「站名 · A 口」）；步骤区插两条同款 `cgo-rt-leg`（`exitgate` 变体，徽标位放 **`depart` / `gate` 图标**）——进站条「〈depart〉 地标名 出发」+ 说明行「经 **X** 口 进站」（口编号以 `<b>` 加粗，数字口作「**3** 号口」；此时首条乘车的 em 由「出发」改「**上车**」，避免重复），`到达`条之前「〈gate〉 终点站 下车」+ 说明行「出 **X** 口 前往」，且 `到达`行的目的地换成**终点地标名**；芯片手选的口（无地标来源）不插条、标题只带口。**跨线进 / 出站与出站换乘的站内换乘折算**（三处同一口径）：进站条（地标场景）判「口所属线 ≠ 首程乘车线」、终点出站条判「≠ 末程下车线」、出站换乘行判「≠ 刚下车的线」，命中即在说明行追加「· 经〈换乘方式〉前往〈线路名〉站厅 · 约 N 分钟」（`gateNote` 统一文案；进站方向 = 口线 → 乘车线、出站方向 = 下车线 → 口线，均查 `CGO_ROUTE_CONFIG.transferAt` 的有向键 `A>B` → 无向 `A|B` → 整站条目，`lineName` 即「前往」的目标线）；分钟数由 `gateOverhead()` 同步**计入总用时**（`约 N 分钟`、`cgo:route-planned` 的 minutes、分享文案三处）。出站换乘的「从 **X** 口出」取本站出口 `pos` 中**朝对侧站最近**的那个（`ensureGeoIndex` 惰性拉 amap 坐标、按线路分组消歧同名站，纯本地计算不联网）。说明行的淡化由 `opacity` 改为 `color: var(--text-light)`——opacity 是整组栅格化、行内 `<b>` 无法提亮，改走颜色后**出入口编号以 `var(--text-main)` 正常文本色 + 加粗作强调**。步骤区末尾恒挂一条用时口径脚注：「乘车用时不含等车及前往进站口或目的地的时间」。`cgo:route-opened` / `cgo:route-planned` 的 detail 带 `fromExit / toExit`，改口派发 `cgo:route-endpoint-exit { field, sid, code }` 并就地刷新回显（不重算路线）。**候选列表为内容流内联展开**（推开下方按钮行）——从前 absolute 悬浮时，字段位置偏下会探出 `.panel-body` 的 60vh 可视区被面板 `overflow:hidden` 裁掉半截、下方按钮行还会盖上来，内联后从根上消除该遮挡。

城市未接入出入口数据（无 `CGoExitSearch`）时整条支路经可选链静默退化，行为与从前完全一致

#### exit-vertical.js —— 出入口垂直交通搬迁

把设施数据里「属于某个出入口的扶梯 / 电梯」从车站设施板块搬到出口页签：`facilities.js` 渲染前用 `match(type, text)` 过滤掉已搬走的段（整条被搬空则该行消失），`exits.js` 用 `collect(facilities)` 取到每个出口名下的设施并渲染成「图标 + 名称 + 位置原文」。城市在 `{city}.js` 顶层声明 `window.CGO_EXIT_VERTICAL = { types }`：`types` 是参与搬迁的设施类型，各自带展示名 / 图标（须与城市 `*_facilities.js` 的 `types` 一致）与位置前缀正则 `patterns`；类型自己没写 `patterns` 则回退到顶层的 `patterns`（大连即此写法）。⚠️ **判据必须是前缀，不能是「文本里出现了出口编号」**——「地面-站厅 A出入口附近」（出口本身就是起终点，该搬）与「站厅-站台 A出入口附近」（站内电梯，只是位置靠近出口，不该搬）都提到出口编号，只有前缀能区分。⚠️ **前缀还必须按类型分开配**：同一句「站厅层 …出入口」对上行与下行含义正好相反——上行扶梯在站厅层，是「站厅 → 地面出口」的起点（属于出口）；下行扶梯在站厅层，是「站厅 → 站台层」的向下交通（与出口无关），真正属于出口的下行扶梯位置写的是「地面层」（地面 → 站厅）。三类共用一组前缀会把站厅层的下行扶梯误搬进出口（沈阳实测多搬 122 条，已修正）。沈阳的配置：`elevator` 用 `地面-站厅 / 地面-过街通道-站厅 / 站厅-地面`，`escalator_up` 用 `站厅层 / 地下一层`，`escalator_down` 用 `地面层`；大连用顶层 `patterns: [/^站外/]`，其混合描述（「站外电梯：A口旁1台，站厅与站台中间位置1台」）整条搬走并保留原文。长春已接入：本城设施表里「无障碍电梯 / 升降平台」的位置多以出口编号开头（「D口」「A、C口通道」「A2口升降平台」），另有「站外C口」以「站外」开头，故两类共用顶层 `patterns: [/^[A-Za-z]{1,2}\d{0,2}(?:[、,，和及][A-Za-z]{1,2}\d{0,2})*\s*口/, /^站外/]`（77 站 / 95 段搬到出口下），不以出口开头的位置（「换乘通道，站厅层中部」「站台层北侧」「站内A口」）属站内垂直交通，留在设施板块。未加载本层、也未声明 `CGO_EXIT_VERTICAL` 的城市经可选链跳过，行为与从前完全一致

#### loop-direction.js —— 环线环别文案

环线乘车方向的**环别文案**：环线没有终点站，方向只能报「下一站 + 内环 / 外环」。中国等右侧通行城市默认「内环 = 顺时针、外环 = 逆时针」，城市可用 `window.CGO_LOOP_DIRECTION = { clockwise, counterclockwise }` 覆盖命名。顺 / 逆按**站序**（`stationIds`）做鞋带公式判定——规划内核给出的 `dir` 正是相对站序的，两者必须同口径；折线的绘制方向未必与站序一致，拿折线去判会把内外环弄反。行程规划结果面板与时刻表行（`TimetableRow.ring`）共用

#### route-data / route-planner / route-panel —— 行程规划

行程规划：网络构建（时刻表实测区间用时 + 坐标里程兜底 + 站外换乘 + 贯通直通 + 未开通车站的穿过判定）、多目标 Dijkstra（最快 / 最短 / 最少换乘 / 最省）、按计费系统结算票价（`fareSystems` 把各自购票的有轨等拆成独立系统，付费出站换乘另行购票）、结果面板与图上高亮。「我的位置」按需取坐标索引。**出行需求（携带行李 / 无障碍）**：需求切换为**「需求」文本标签 + 三段胶囊控件**（`walk` 步行 / `luggage` / `vi-stn`，**图标 + 文字**，结构对齐 map-tools 的 `cgo-mt-range-opts`、opts 撑满行内剩余宽度，段位按各城 `CGO_EXIT_FILTERS` 裁剪；两个需求都没勾（need 为 null）时默认选中「步行」段），常驻**按钮行** `.cgo-rt-needbar`（贯穿全程，故不藏在口菜单里），选需求后口菜单按**字段方向**判定（起点进站、终点出站——扶梯带方向：地下站进站找下行、出站找上行，高架站由 `CGO_ROUTE_CONFIG.elevatedStations` 反转，电梯类方向无关照常算）：可用口排前、不可用口划掉置灰（仍可点，数据可能滞后），给出行方向的**可用口清单**「可进站：A、B」，**已选口不合规时提示行优先报推荐**（「已选 B 口不满足「携带行李」，推荐：A、D」），全站无可用口时明说（「未收录」与「确无」分开表述，绝不把没采集到的报成没有）；携带行李时另给**站型方向指引**（未声明地上站清单的城市不出）。结果侧六重呈现：① 进 / 出站条的地标口不合规时**推荐优先**——本站有替代合规口就先出推荐行（中性 muted：「推荐改用 A 口 · 设施：…」+ `cgo-rt-expandable` 展开各口设施，**不弹警示**），实在没有替代口才弹红色警示（`warning` 图标 + `--danger-color` 短句「该口无无障碍电梯 · 本站无替代口」，`gateAdviseLine`）；② 进 / 出站条的设施同样收进**说明行展开区**（`facilityRowsOf` 按口取需求命中设施，`cgo-rt-expandable` 点开见 cgo-rt-fac-row 折叠组——与换乘段完全同一套结构，不再平铺长文）；③ **端点没选口时也出推荐条**（`cgo-rt-leg-head` head-only 式，徽标固定 `login` 进站 / `gate` 出站，正文「A、B、D 推荐可进站出入口」；head 下接 `cgo-rt-leg-line muted` **摘要行**「设施：电梯、自动扶梯」并带 `cgo-rt-expandable` 提示——点开 `data-list` 展开区逐口看设施折叠行，即便起点 / 终点就是车站本身）；④ **换乘段列设施明细**（`stationFacilityRows`——不按口归组、不排站台层，且**只留换乘 / 乘车相关的位置段**：先保「站台 / 换乘」、再剔「地面 / 出入口」的进出站链路；多线换乘站的 `{ line, text }` 段保留线路归属、明细区加**线路名前缀**——与车站详情设施板块同口径），呈现为设施板块同款 **info-row cgo-fac-row 折叠行**（默认收起、点「详情」展开位置，`bindFacToggles` 随结果渲染重绑），**整组收进换乘主行的展开区**——主行（方式 · 分钟）带 `cgo-rt-expandable`（同 ride 段「乘坐 N 站」行的提示），点开才见（`data-list`，`fac-N` 唯一键避开 ride 的数字键），设施组内部仍套一条 `cgo-rt-leg-line muted`（`cgo-rt-facwrap` 纵向排开，竖线连续、行左内边距已清零）；⑤ 换乘走**需求变体**路线：`transferAt[站].needs[需求ID]` 配 `{ mode, minutes?, note? }`——`mode` 覆盖 xfer 行文案、`note` 作**设施位置提醒**单独一行、`minutes` 覆盖换乘用时并把差值计入总用时（缺省回退默认）；**沈阳 15 座换乘站已按主理人现场口径转译填充**（铁西广场直梯跨线存疑、滂江街升降平台位置等要点写在 `note`），其他城市未配自然降级；⑥ **结果标题栏带需求徽记**——浮层起讫行前与侧栏区块标题前点亮 `luggage` / `vi-stn` 图标（无需求即隐藏，`.cgo-rt-need-mark[hidden]` 显式压过组件 display）。**地图联动走事件**：口菜单开 / 关广播单站、需求切换广播两个端点站——`cgo:route-exit-filter { sid, types }`，`exits.js` 单例监听后复用 `applyFilter` 把该站小地图徽标 `.is-hit` / `.is-dim`（不在场则静默）——两侧零耦合。合规判定的唯一真源是 `CGoExits.exitFacilities(sid)`、设施明细是 `CGoExits.exitFacilityRows(sid)` / `stationFacilityRows(sid)`（均与页签筛选按钮同源，含「排掉站台层」防误判——换乘明细除外）

#### sidebar-refit.js + sidebar-refit.css —— 桌面端固定侧栏形态

桌面端固定侧栏（`body.legend-pinned`）形态改造，向官方 `/map` 页面靠拢：① 实测标题栏浮岛矩形（写回 `--cgo-sb-*`），侧栏铺满窗口上下左边缘、右缘与浮岛右缘对齐，内容顶部让开浮岛；② 撤下侧栏顶端的返回/固定按钮与那条 40px 假标题栏，把「取消固定」搬到浮动缩放条的检索面板按钮位（搬的是同一个 `#legend-pin-btn` 节点）；③ 各区块退成「自带底色 + 单条描边 + 圆角 + 等距」的小卡片，标题栏线路色块换成结果面板同款迷你线路标（16px 正方/正圆 + 线路编号，编号规则与 `route-panel.js` 一致；国铁散点线用 railway 图标 + 线路徽标底色）；④ 拖到侧边的停靠提示框顶到窗口顶部、只留右缘虚线，磨砂取 CGoUI 玻璃体系轻档 `--glass-backdrop-blur`；⑤ 展开的车站窗口不足 22em 时，先收起侧栏里其它占高度的可折叠区块（核心各 `panel-section`、行程规划的 `#cgo-route-card` 与 `#cgo-route-result`，以及其它车站窗口），再逐个清退最旧的折叠窗口给它腾高度（沿用核心原先的退场动画，每个都等动画走完再判下一个；核心只按「固定保留 N 条」裁剪，与侧栏实际高度无关），达标即停；清掉的站同步移出 `window.STATION_HISTORY`，免得核心下次重建又放回来。这条**有损清退**带偏好开关（`cgo_sidebar_autoclean`，默认开启；开关行由本层注入在核心偏好设置的「侧边栏历史记录」下方，自绘 switch——CGoUI 2.2 尚无该组件，不改 `core/settings.js`）：关闭后只保留无损的「收起其它区块」，绝不删除历史窗口——故实际可同时保留的车站窗口数由「历史记录条数」与「可用高度 + 该开关」共同决定；⑥ 车站窗口的**页签栏收细内边距**——内核 `.tab-item` 的 9/13/7/13px 在窄侧栏里偏胖、页签一多就横向滚动，收成约 1/3（3/4/2/4px），字号行高不动，一栏能多露出一个页签；样式表由脚本按自身 URL 注入

#### viewport-inset.js —— 浮层遮挡上报

浮层遮挡上报：只统计 `position: fixed` 且确实可见的面板（核心的 `#info-panel`、行程规划 `#cgo-route-card`、结果 `#cgo-route-result`，以及任何自行声明 `data-cgo-inset` 的浮层——小工具就是用它补上贴角浮层那个 `bottom`），把「哪一侧被遮多少」写回 `window.CGoViewportInsets`，由引擎的 `getViewportInsets()` 消费、收窄平移边界与居中区；遮挡一变就调一次核心的 `enforceBoundaries()` 与 `updateMapTransform()`，全为 0 时与不加本模块完全一致。口径：桌面端按浮层**实际所在的那一侧**留白（跨过中线才左右互换），窄屏按贴底抽屉的高度留底；只认浮层，固定侧栏里的区块是文档流内排布、不与画布重叠，天然不计入，故本模块不需要知道任何形态细节。**窄屏另做一次「主动避让」**：光把平移**区间**放宽是看不见的——内容仍停在原地被压在浮层底下，故在遮挡变化时把地图整体平移「可用区中心移动的那段距离」。该中心的底部口径**必须与引擎 `getViewportCenter()` 一致**（同样含 `mobile-split-active` 期间「0.6 容器高」的托底）：引擎在点选车站时已按这个中心把车站取好景，本模块再按抽屉真实高度算一遍的话，两次位移会叠加、把选中车站顶出屏幕。`fit(box)` 是「查看全程」的取景口（缩放钳在城市 `minZoomPercent` / `maxZoomPercent` 之内，向下兼容 `minScale` / `maxScale`，带一段复用核心 `.animate-zoom` 的过渡）

#### 移动端抽屉 —— 已移交核心（core/mobile-sheet.js）

车站详情与行程 / 结果面板的三档抽屉、内容区手势仲裁、半屏滚动锁、**底栏停靠**与页签横滑，
自上游合并后统一由核心 `core/mobile-sheet.js`（`CGoMobileSheet`）承担：

- 车站详情：核心的 `initMobileSheetDrag()` 绑定 `#info-panel`，并把 `.panel-footer` 挪进固定贴底的
  `.cgo-mobile-sheet-dock`（面板高度 = 视口高 − 顶留 − 底栏高）；
- 行程 / 结果面板：`route-panel.js` 的 `installDrawer()` 同样接入 `CGoMobileSheet`；
- 页签横滑：`core/panel-tab-swipe.js`；touch-action 分区与底栏样式在 `css/style.css` 的 `@media (max-width: 640px)` 内。

> 注：核心的横滑是「**正文**横滑切页」（监听 `.panel-body`，且遇到自身可横滚的节点会让路），
> 并不管**页签条自身**的横向滚动。旧共享层给 `#info-panel .panel-tabs-nav` 设的 `touch-action: pan-x`
> 已随文件删除，故页签条溢出时不能靠触摸拖动（仍可用正文横滑切页，核心会把选中页签 `scrollIntoView` 带进视野）。
> 实测沈阳站 3 个页签不溢出、未观测到影响；若日后有城市页签多到溢出且被反馈，再单独补一条 `pan-x` 规则即可。

> ⚠️ 共享层原先自建的 `base/sheet-drag.js`（通用引擎）与 `base/panel-sheet-gesture.js / .css`（车站详情适配器）
> **已删除**。它们会在每次渲染后卸掉核心的控制器、换成自己的，而核心的控制器现在还兼管底栏停靠 ——
> 两套规则交替接管会让车站面板同时出现「面板内底栏」与「屏幕底固定底栏」，行程面板也会因两套尺寸规则
> 叠加而多裁掉一档高度。**上游有重叠实现一律以上游为准**，请勿再引入同类接管。
> `viewport-inset.js`（遮挡上报）是上游没有的能力，保留。

> ⚠️ **写车站底栏模块（`slot: "footer"`）时注意加载时序**：核心会在 `station-board` 的 `bindEvents` 里
> 就调 `initMobileSheetDrag()`（→ `CGoMobileSheet`），把 `.panel-footer` **整块挪进面板之外的
> `.cgo-mobile-sheet-dock`**，而这早于模块的 `onMounted`。因此 `onMounted(container)` 里
> `container.querySelector(".panel-footer …")` 在移动端必然落空 → 模块静默早退（症状：本行按钮没绑上事件、
> 核心默认那行也没被隐藏，两行同时显示）。`route-panel.js` 的 `cgo-route-entry` 模块因此改为
> 「面板内找不到就在 `.cgo-mobile-sheet-dock` 里再找一次本行、再由 `row.closest(".panel-footer")` 反查底栏」。

#### svg-raster.js —— 栅格化公共零件（海报出图与沿革视频导出共用）

把 `base/poster.js`（分享卡一次性成像）与 `tools/opening-history.export.js`（沿革逐帧导出）里真正重合的几段收敛到一处，避免同一份逻辑各写一遍、长期漂移。对外是 `window.CGoSvgRaster`：

- `sanitizeXml(str, onBad?)` —— 剔掉 XML 1.0 不允许的字符（控制符、孤立代理项、U+FFFE / U+FFFF）。这些字符 HTML 照收，但把 DOM 序列化成 SVG 再交给 XML 解析器就**整份失败**；正则**不加 `u` 标志**（要按 UTF-16 码元匹配才能抓到孤立代理项）。`onBad` 是可选回调，交调用方自行上报诊断（沿革导出用它把剔了哪些字符打到控制台）。
- `imgFromData(svgText, errFactory?)` —— SVG 文本 → 已解码的 `<img>`，传输走 **base64**（中文 / 字体经 `encodeURIComponent` 会膨胀得厉害）。`errFactory` 允许调用方自定义错误文案（`<img>` 的 `onerror` 不给细节，沿革导出据此附 `DOMParser` 复核诊断）。
- `collectCss()` —— 收集页面里**同源**样式表的规则文本（跨域表读 `cssRules` 会抛，跳过）。**不缓存**：生命周期由调用方决定（海报逐次取用自行缓存，导出每轮只取一次）。
- `applyRootVars(el)` —— 把 `documentElement` / `body` 上的 `--*` 自定义属性逐个搬到 `el` 上（`foreignObject` 里没有 `:root`，不搬则栅格化出来的图全丢主题色）。
- `cdata(text)` —— 转义 CDATA 内文本：出现 `]]>` 会提前闭合、把后面的标签名当文本，整份 SVG 解析失败。
- `bytesToBase64(bytes)` / `stringToBase64(str)` —— 分块 base64（一次性 `String.fromCharCode.apply` 到超长数组会因参数过多爆栈）。

⚠️ **加载顺序**：本文件必须早于 `poster.js` 与 `opening-history.export.js`（各城 `{city}.js` 已排好；长春因导出层先于 `poster.js` 加载，本件置于该城脚本最前）。三者随功能整批提交。

#### poster.js —— 一次成像的海报栅格化（分享卡共用）

把一块**已挂进文档**的 DOM 克隆进 `foreignObject` 再画到 canvas：`render(el, { width, scale, background, fonts })`。关键几步：克隆后把 `document.documentElement` / `body` 上的 `--变量` **逐个搬到克隆根**（`foreignObject` 里没有 `:root`，不搬则海报全丢主题色）；再用 `loadCss()` 把**同源**样式表的 `cssRules` 内联进 `<style><![CDATA[…]]></style>`（跨域表读 `cssRules` 会抛，跳过）；同源位图抓成 data URL 内联（**外域一律不抓**——抓了只会污染画布，让 `toBlob` 抛 `SecurityError`；车站卡里那张高德瓦片正是这种），抓不到就摘掉节点、免得留下破图；序列化前清掉 XML 非法控制字符，CDATA 里的 `]]>` 也要转义（否则提前闭合、把后面的标签名当文本，整份 SVG 解析失败）；最后等 `document.fonts.ready` 再画（不等会用回退字体）。

**webfont 内联（`inlineFonts`）**：SVG 图片文档取不到外部资源，页面用的 `@font-face`（Arimo / Noto Sans SC，均由 `fonts.loli.net` 跨域引入）在导出图里本不会生效、还会因行高变小多出一条透明空白带（下面单独说）。故出图前把 `@font-face` **内联进去**：收集页面所有 `@font-face` 声明 → 只保留海报上**真出现过的字符**命中的 `unicode-range` 分片（Noto Sans SC 被拆成上百片，全量内联要好几 MB，实测一张行程卡只捞到 13 片 / 672 KB）→ 跨域字体按 `{ crossOrigin: true }` 抓成 data URL（`toDataUrl` 默认不抓外域，字体例外：它不进画布像素、不污染画布，`fonts.loli.net` 与 `gstatic.loli.net` 都带 `Access-Control-Allow-Origin: *`）→ 按文件归组、多字重合并成一个 `font-weight: 400 700` 区间（CDN 对多字重请求返回的是**一份可变字体**，三条声明指向同一 URL，逐条写会把 data URL 重复三遍）。

⚠️ **兜底两道，与海报根的字体栈配合**（缺一不可）：① `render()` 增加 `heightPad` 余量 + 出图后 `trim()` 兜住「量高时字体 ≠ 栅格化时字体」造成的透明空白带（在深色聊天窗里看着就是黑边）；② **`inlineFonts` 失败时（CDN 不给 CORS / 离线 / 字体过大被解码兜底摘掉），`render()` 会显式 `removeProperty("font-family")`** —— 否则海报里的 webfont 引用成了指向不存在字体的字体名，浏览器直接回落到 `font-family` 兜底，而海报根若写 `font-family: inherit`，那份 inherit 在 foreignObject 里只会继承到它默认的 **serif**，导出图就与页面的无衬线观感割裂。使用方（如 `share-card.js`）的卡片应**照 `style.css` 的栈显式写死** `font-family: "Arimo", "Noto Sans SC", …, sans-serif`：内联成功时 webfont 优先，失败时末位 `sans-serif` 生效，两头都是无衬线（见 `share-card.css` 的 `.cgo-share-card`）。另外 SVG 若因字体过大解不开，自动**退回不带 webfont 再出一张**（少字体也别出不了图）。

⚠️ **海报 DOM 里不能用 `<cgo-icon>`**：它是 shadow DOM 组件（Lit + `attachShadow`），`cloneNode` 拿不到影子里的 svg，进 `foreignObject` 渲染成**空白**。海报里的图形一律**内联 `<svg>`**：线路徽标直接克隆车站面板里已注入好的那份（core 的 `.svg-icon-placeholder` → 内联 svg），其余图标用官方全局垫片 `window.CGO.icon(name, { size })` 现场生成。沿革视频导出当年就踩过这个坑，它改为把图标预加载成图片再 `drawImage`。

⚠️ **要出图的 DOM 不能带「挪到屏幕外」的定位**：`render(el)` 会把 `el` 的内联样式一并序列化进导出的 SVG —— 若把 `position: fixed; left: -10000px` 写在这块 DOM **自己的内联样式**上，它在栅格化文档里会被**同样摆到画布外 10000px 处**，于是「画布尺寸对、内容全空」（实测：两张分享卡导出都是全白图）。屏幕外定位要加在**外层容器**上，卡片自身保持静态定位（见 `share-card.js` 的 `renderPoster`）。

⚠️ **页面的 webfont 必须内联，否则字不一样、图还会多一条透明边**：SVG 以 `<img>` 载入后是**独立文档**，外部资源一律不加载 —— `@font-face` 链接全部失效，页面上的 Arimo / Noto Sans SC 都不会生效。两层后果：① 观感与页面不一致；② 回退字体的行高与页面字体不同，卡片栅格化后比「量高时」矮一截，导出图底部多出一条**透明空白带**（在深色聊天窗里看着就是黑边）。做法（`inlineFonts`）：把用得到的 `@font-face` 源文件抓成 data URL 内联。三个要点：

- 取源有两处 —— 同源样式表直读 `cssRules`；**跨域表（`fonts.loli.net` 这类 CDN）读 `cssRules` 会抛**，改按 `<link>` 的 href 直接 `fetch` 一份 CSS 文本再解析（该域名带 `Access-Control-Allow-Origin: *`，字体文件同）；
- **按字符筛分片**：Noto Sans SC 被 Google 拆成上百个 `unicode-range` 分片（本城是 101 片 × 3 字重），全量内联好几 MB；只内联**卡片上真出现过的字符**命中的那几片，实测 13 片 / 672 KB（base64 后约 900 KB）；
- **按文件归组**：对多字重请求，CDN 返回的是**一份可变字体**（400/500/700 三条声明指向同一个 URL）。逐条声明会把这串 data URL 重复三遍，归组后写成一个字重区间 `font-weight: 400 700`，语义与页面完全一致。
- 兜底两道：① `heightPad`（量高后多留 24px）+ 出图后的 `trim()` 双向兜住「量高 ≠ 栅格化高」（字体没内联上、CDN 取不到、分辨率取整都可能差几 px）；② SVG 若因字体过大解不开，自动退回**不带 webfont** 再出一张（少字体也别出不了图）。
- 传输改走 **base64**（`btoa`，与沿革导出同源做法）：中文与字体经 `encodeURIComponent` 会膨胀得厉害，base64 小得多。

⚠️ **与 `tools/opening-history.export.js` 的 `paintFrame` 仍是两份**：那份耦合了相机矩阵、逐帧背压、站名 canvas 缓存、机场徽标重着色与主题切换，是为视频服务的，**不并入本文件**。两者真正重合的部分（`sanitizeXml`、`imgFromData`、同源样式表收集、搬 `--变量`、CDATA 转义、base64）**已抽到 `base/svg-raster.js`（`window.CGoSvgRaster`）**，两边各自引用，不再各写一遍 —— 这让出图与导出走同一份公共逻辑，避免长期漂移。⚠️ 代价是**共享层的这两处都得依赖它**：四者（`svg-raster` / `poster` / `opening-history.export` 与登记的 `sw.js`）须**随功能整批提交**，不单独分拆到不同批次，以免出现「合了一份、缺了依赖」。

#### share-card.js + share-card.css —— 车站卡 / 行程卡分享弹窗

把车站信息板与行程结果面板上的分享按钮改成 `cgo-modal` 弹窗：**卡片预览** + `[下载图片] [复制链接] [分享链接]` 三个动作（顺序即此）。

**接管方式**：车站面板那个 `.panel-share-btn` 由 `core/script.js` 直接绑 click、行程结果面板那个 `.panel-share-btn[data-share="route"]` 由 `route-panel.js` 绑 click，两者类名相同。本模块在 **document 捕获阶段**一并扣下（`stopPropagation` 让事件到不了目标节点，原监听器自然不触发），按 `data-share` 与所在容器分流，余下的（如路线栏的「查看全程」）放行 —— 与 `nearest-station.js` 接管 `#locate-btn` 是同一手法，**core 与 `route-panel.js` 都不知道本模块存在**。

**卡片内容**
- **车站卡**：站名 → 英文名 → 线路徽标（克隆车站面板 `.panel-badges`，那份已是内联 svg）→ 二维码 → 「扫码查看车站详细信息」；**仅出图**再补一行「CGo OpenMap · `.title-full` 文本」+ `assets/icons/mapicon.png`。
- **行程卡**：标题（需求徽记 + 需求名 + `起点 → 终点`，不带线路徽标）→ **处理过的**结果正文 → footer（二维码 + 「扫码查看行程 / 使用`.title-full` 文本继续」双行引导 + 品牌图标）；**仅出图**才显示那枚品牌图标。
- 品牌行的有无靠 `.is-poster` 类控制：出图时把卡片克隆一份、挂到屏幕外并加上该类，`poster.js` 渲染完即摘 —— 预览与图片因此共用同一份 DOM，不必写两套。
- **行程卡 footer 横向**：二维码在左（88px）、引导文字在右分两行 —— 主句「扫码查看行程」16px 加粗、副句「使用〈城市〉开放地图继续」12px 辅助色，行末是品牌图标；二维码印在卡片图上是要被扫的，引导字太小读不清。
- **需求也写进标题**：`CGo_EXIT_FILTERS` 给出的需求名（「携带行李」「无障碍」）与徽记一起排成小胶囊。只画图标的话，分享出去谁也认不出那个小图标是什么 —— 而需求正是这张卡的卖点之一。
- **下载文件名带起讫站**：`CGo OpenMap-十三号街→张士（携带行李）.png`；车站卡是 `CGo OpenMap-十三号街站.png`。早先行程卡固定叫「CGo OpenMap-行程.png」，连着导出几张会互相覆盖（用户反馈）。文件名统一过一遍 `safeFileName()`（站名 / 需求名都是城市给的自由文本，`\ / : * ? " < > |` 会被系统拒收）。

> ⚠️ **预览区的 `align-items` 必须是 `flex-start`**：`.cgo-share-stage` 是带 `max-height` 的 flex 容器，默认的 `stretch` 会把卡片**拉伸到该高度**上；而卡片自己是 flex 列，被压短后内容就从卡片边框里溢出去 —— 症状是「正文还在框内、footer 已跑到框下面」（用户验收反馈）。对齐到顶部，卡片保持自然高度，超出交给 stage 滚动。

> ⚠️ **线路徽标要按「原形」重画**：面板里那份徽标可能是**为染色 header 特化**过的渲染结果 —— 沈阳的题字（calligraphy）给 `.panel-header` 染上线路色后，同线路的徽标会**反色**（圆底/数字对调防融合）。克隆进卡片后卡片里并没有染色 header，那份反色就成了无源之水。故卡片挂进文档后回调**可选城市钩子** `window.CGO_SHARE_BADGES(container)`，由城市按无染色上下文重画（沈阳在 `modules/shenyang_station_board.js` 注册：复用 `getBadgeLines` + `renderCompactLineBadge`，`getHeaderTintForBadge()` 在卡片里找不到 `.sy-calligraphy-header`，重画即回到常规配色）。钩子画出的图形必须是**内联 `<svg>`**；未声明该钩子的城市（用 core 的 `icon@NN` 徽标，本就与 header 染色无关）无需任何处理。

> ⚠️ **徽标居中还要盖掉一条移动端规则**：`css/style.css` 有 `body.mobile-split-active .panel-badges, body.mobile-panel-expanded .panel-badges, body.panel-sheet-collapsed .panel-badges { margin-right: 44px }`（给面板标题栏留关闭按钮的位置，特异性 0,2,1）。它是**面板标题栏语境**的规则，克隆进卡片后会把徽标整体推左 22px、看着不居中。卡片用 `.cgo-share-card .cgo-share-sta-lines > .panel-badges`（0,3,0）压过它（比加 `!important` 干净）。

**结果正文的三道后处理**（都在克隆上做，不碰活面板）：① 删 `[data-role="fac"]`（纯设施行）；② 展开区一律折起（`[data-list]` / `.cgo-fac-detail` 置 `hidden` 并写死 `display:none`，以防 UA 的 `[hidden]` 规则不随 `loadCss()` 进 `foreignObject`）；③ 摘掉展开箭头 `.cgo-rt-expand-caret`。之后把残余 `<cgo-icon>` 换成内联 svg，并清掉 `data-jump` / `data-expand` / `tabindex` 等交互残留。折叠后**不必**动 `.cgo-rt-expandable` 类：它预留的 `margin-left:16 + padding-left:14 = 30px` 与 `.cgo-rt-leg-line` 的基础 `padding-left:30px` 完全一致，箭头摘掉后文字仍与其他行对齐、左侧粗线也留在原位。

> ⚠️ **行级语义标记 `data-role` 由 `route-panel.js` 产出**：腿级形态类（`exitgate` / `ride` / `xfer` / `walk` / `arrive` / `note`）挂在 `<li class="cgo-rt-leg">` 上，而行级 `cgo-rt-leg-line` 只有 `muted` / `cgo-rt-warn` / `cgo-rt-expandable` 这类**样式类**、没有语义。于是 `renderLegs` 处补齐了 `fac`（纯设施行）/ `gate` / `xfer` / `ride` / `walk` / `note` 六种标记，**分享卡只删 `fac`**。改动词法时请一并维护该标记，别让分享卡回头靠类名猜。

**链接**：车站卡**沿用 core 现有的 `?=nmlsta&{lineId}&{sid}tab{n}` 格式**（本模块按 DOM 复算，不改 core 的 `handleShare`，避免破坏既有分享）；行程卡新增 `?city=&from=&to=[&need=luggage|accessible]`（缺省步行**不写参数**，另接受 `accessible=true` 归一到 `need=accessible`；**不接** /map 的 `miss_train` / `restroom` / `lost_direction` 等语义 —— 那只属于母产品的区隔区）。「复制链接」：车站卡即链接本身；行程卡是 `CGoRoutePanel.shareText()` 的**原文案（与「分享路线信息」按钮同源、`route-panel.js` 单一真源）** + 「请参考：〈链接〉」。「分享链接」走 `navigator.share` 且**只分享链接本身**，不可用时退化为复制。

**深链落地**：本模块自己读 `location.search`（**不碰 core 的 `handleUrlParams`** —— 它只认 `?=nmlsta` 前缀，两者不冲突），`from` / `to` 齐备且两站都在 `stationsData` 里才落地。落地全部走**与用户操作等价的 DOM 点击**，故 `route-panel.js` 无需为此新增接口：`CGoRoutePanel.open({ from, to })` → 点一下对应的 `.cgo-rt-need-opt`（需要求时）→ 点一下 `.cgo-rt-go`「查询路线」。⚠️ 两处时序坑都踩过、已修：

1. `openPlan` 只把起终点填好、清空旧结果（`refreshResult()` **自己不发起规划**），不补那一下「查询路线」，落地就只剩一张空面板；
2. `open()` 返回时面板虽已在文档里，**但它底部的操作行还不在** —— 核心的移动端停靠栏 / 底栏模块会先把 `.panel-footer`（含「查询路线」与状态行）摘出去、过一拍才挂回停靠栏（实测 `.cgo-rt-go` 要 ~150ms 后才取得到），故必须**轮询到按钮真的可取再点**；`.cgo-rt-go` 在移动端会落在面板之外，所以取用要先面板内找、再全局兜一次（`.cgo-rt-go` 全文档唯一；`.cgo-rt-need-opt` 被出入口页签复用，**不能**全局兜底）。

出结果依赖异步建图，万一那一下赶上未就绪，`runPlan` 只会写一句状态、既不报错也不出结果，故未出结果前还会有限次再点（最多 3 次）。数据脚本晚于 `{city}.js` 执行，故按 `DOMContentLoaded` + 轮询等 `stationsData` 就绪（约 10s 超时）。

**二维码**用 `tools/vendor/qrcode-generator.js`（MIT，版权与来源见同目录 `qrcode-generator.LICENSE.txt`），**首次打开分享卡时才注入**（同 mp4-muxer 的按需注入做法，不给常规访问加 56 KB）。该版本**不做自动选型**（`typeNumber` 传 0 会算出非法模块数），故从 2 号起逐级试到能装下为止、纠错等级取 M；`createSvgTag({ scalable: true })` 不写死宽高，尺寸交给 CSS，自带白底以便在深色卡上仍可扫。

#### map-tools.js + map-tools.css —— 地图小工具

地图小工具：入口在**车站详情与路线结果面板页签栏尾部的「分享」按钮旁边**（与分享按钮同款同处，由观察器补进去、按类名判重，故面板反复重建也不会重复；缩放条上原先那个入口已撤下）；另在**右上角「更多」菜单**里补一条「地图小工具」（插在「偏好设置」之前，与母产品那条菜单的顺序一致；工具列表面板是贴右下角的固定浮层、不依赖锚点元素，故从菜单进入照常可用）。从入口进来时会带上预设车站，省掉再点一次地图 —— **车站详情**带当前车站（多人汇合时它当 A，只需再点一个 B）；**路线结果**带 `[起点, 终点]`（route-panel 的 `cgo:route-opened` / `cgo:route-planned` 里取，`cgo:route-closed` 清空），于是**票价图与等时圈直接用起点站**、**多人汇合直接以起点为 A、终点为 B**（两者都在 `launchTool` 里按工具取：单站工具取第一个、汇合取前两个）。点开是**工具列表浮层**（与结果小窗共用同一套外观、位置与标题栏，不用 `cgo-modal`），内含**票价图（payment）**、**等时圈（time）**与**多人汇合（user）**三个分析工具。三者共用同一条链路——地图选站（胶囊提示条，样式同行程规划的选点提示；多人汇合要连着选两次，提示条会说清是第几个）→ 复用 `route-data` + `route-planner` 按「时间最快」逐站寻路（票价取 `plan().fare`、用时取 `plan().minutes`；汇合图则对每站分别算到各出发点的用时 —— 两点取**有符号差值** tA − tB 作着色值，出图后再点一座车站即加入第三人、**升级为三点汇合**（C 的语义色为绿），此时改为**三者用时的极差** max − min（三个出发点之间没有"哪边更近"，色标随之变单向，0 = 三人同时到），并按**总用时从短到长**推荐 `MEET_PICKS` 个汇合站（总用时相同则取用时差更小的）；共乘过滤只对两点生效 —— 它本意是"两人本可以更早在某站碰头，再往后是白绕"，这层推理对同行的两人成立，三人汇合点哪怕其中两人早已同行，对第三个人仍是真碰头点）；建图后会自检连通性——抽样 24 个到达站、可达比例须 ≥ 30%，把"坐标索引尚未就绪就建出"的半成品网络丢掉不入缓存并自动重试一次，否则本会话之后的分析会一直沿用一张碎网络）→ 分层设色 → 图上叠加 → 结果小窗（标题栏 + 图例标尺 + 「重新选站」chip，图标为 `location`）。**分层设色三段式**：① **低分辨率 IDW 值场**（`FIELD_CELL`=2）——每采样像素在**固定支撑域**内加权（半径 = 一个格网边长，权重 1/d⁴ 之外再乘一道在半径处归零的窗口），靠一张**站点网格桶**（前缀和 + 紧凑数组、整数格索引）按环逐圈取；**窗口化是关键**：站点进出加权集合时值是连续衰减到 0 的，不会沿网格线留下"方正"的接缝（早先按"最近 K 个"截断，集合成员一变值就跳，画出来正是一块块方盒子）；支撑域空时（郊区站点稀疏）**第二轮回退**到两倍半径（5×5 邻域）重算，**同样带窗口**——不带窗口只是把方盒子放大一圈，而"直接取最近那一站的值"会与周围的插值结果之间留一道硬边，图上那些生硬的"触角"多半出自这里（IDW 在孤立站点处的尖峰是算法固有特性，只能减轻）；② **值场平滑**（3×3 盒式、`SMOOTH_PASSES` 遍）——压掉站点附近被 IDW 顶起来的"平台"、削去细长尖刺；③ **1:1 输出**——双线性上采样值场后分档上色，并按**距离蒙版**（`FADE_START_FACTOR` / `FADE_END_FACTOR`，以平均站距为单位）让离车站很远的空白处平滑淡出，不再一路铺色到画布边；相邻像素跨等级处描白线（`EDGE_ALPHA`，线宽由 `EDGE_SPAN` 控制：距边界不超过该距离的像素都描白，等时圈只按 `EDGE_EVERY` 档的组界画）+ 沿线撒等级数值标签（`15分`/`3元`，间距 `LABEL_GAP`，标签按该处等值线走向旋转、无底色靠深描边，并**避让站点、站名标签与线路**）。③ 的 1:1 是关键：等级线若在低分辨率上画再被放大，必然是糊的。**距离蒙版**（`FADE_START_FACTOR` / `FADE_END_FACTOR`）的主要用途是**把线网边缘那些细长的等值线尖角（"触角"）糊掉**，顺带也让离车站很远的空白处淡出：贴车站的那圈保持实色，越往外越淡至全透明。**覆盖范围比画布大 `COVER_SCALE`=2 倍**（以画布中心向外扩），缩到城市最小缩放（默认 0.5）时视口也不露白；画布外没有站点，靠 IDW 外推把色带延展出去。**色标按工具区分且锚点固定**：等时圈蓝→绿→黄→红，票价图黄→绿→蓝→紫→粉；锚点取自 `referenceRange()` 估出的**全城极值**（均匀抽 `RANGE_SAMPLES` 个起点 × `RANGE_TARGETS` 座到达站求极值，按「城市 + 工具」缓存，只算一次）—— 于是等时圈的红色永远代表"全网最长用时"、票价图的粉色永远代表"全网最高票价"，换个起点颜色含义不变，而不是按当前起点铺满色标；**等时圈档宽就是 5 分钟**（`ISO_STEP`；带「范围」分段控件时色带上限 = 选中项，超出上限的地方**不填色**、上限本身另画一条等级线来收边 —— 实现上是给超出像素打 `CLIP_MARK` 哨兵、描线时把它当边界；没选过范围时才走 `ISO_MIN_BANDS` 那条"不足 90 分钟补足"的下限），色阶本身即细粒度，**组内仍按 5 分钟一档做明暗**，只有色系与等级线按组宽来：默认 `EDGE_EVERY` 档（15 分钟）一组，**量程 ≤30 分（只有 6 档）时改用 10 分钟一组** —— 6 档按 15 分钟分只剩蓝、红两段色系，看着像没分档，10 分钟一组正好三段（蓝 / 绿 / 红）；等级线与线上标签都按这个组界来画 —— 5 分钟一条线的话线上会挤满数字，图例刻度也照此与等级线同拍，**图例上的白线同样只画在这些组界上**（由 `bands.edgeEvery` 驱动，色标与地形图一一对应）；「范围」控件旁边另有「最近 10 站」折叠按钮（按用时升序、点条目即选中该站），色带右端那段斜纹即"超出上限不再填色"的示意（**选中末档「最长」时不画** —— 全网再没有更远的站，斜纹没有可指的东西；末档它本身标作「最长」二字、具体分钟数放在 title 里）；**刻度一律用绝对定位摆在 `tick.at` 给出的位置上**（不是 flex 均分：均分只能让两端贴边，中间几个会与白线错开）；**汇合图（两点）**的量程固定为 ±`MEET_CAP`（每 `MEET_STEP` 分钟一档，0 附近是"汇合带"），色标从中间的黄往两侧**先淡化再变浓**（浅粉/浅蓝 → 深红/深蓝，直接插值会经过一片很脏的橙）；等级线按「白实线 / 白虚线 / **黄实线（差值 0）** / 白虚线 / 白实线」往外交替（图例同步用实线、虚线、黄实线三种线型；判定见 `meetCutKind`，⚠️ 组号是**较大侧**的，别再 +1，量程一变就会把黄线画到 −10 上去）；图上两个出发点的原图元整个让位给**落在车站位置上**的 `A` / `B` 标记（分别取色标两端的粉红与蓝），推荐汇合站的数值图元换成**黄底深字**（只把数字改黄在浅色主题下几乎看不清），推荐列表的序号标也是同一套黄色系，结果小窗标题里的箭头用 CGoUI 的 `vi-way` 矢量图标；超出量程的"外带"继续渐隐，色标两端标出"A / B 更近"；两点模式下推荐列表下方另有一行**「在地图上再点一个车站，加入第三人一起算」**的提示（点击地图上任何非 A / B 的车站即升级为三点，故那一下会被拦下、不再弹车站详情）。**三点汇合**：色标改**单向**（`MEET3_BAND`=10 分以内是汇合带、到 `MEET3_OUTER`=20 分是外带、再远渐隐；前两档钉在纯黄上，其后黄 → 浅蓝 → 深蓝），因而不画色带、改在面板里用两枚图例项说明 **10 分（虚线）与 20 分（实线）** 两条等级线的含义（线型与图上严格一致）；三个出发点各有语义色（`MEET_ORIGINS`：A 粉红 / B 蓝 / C 绿），图上的字母标记、面板标题、推荐列表与悬停读数共用同一份；数值图元标的是**最慢一方的用时**、颜色取**最快一方**的语义色（两点模式下这与"离 A 更近 / 离 B 更近"等价，与色标两端呼应），悬停读数则列出各人的用时；面板里可用「移除 C」退回两点；**票价图的图例标签按比例跳着标**（最多 6 个，首末必标），不再每块都写字。**悬停读数**（深色胶囊 + 分区色圆点 + 彩色数字，票价「预计 N 元」/等时圈「N 分钟」）不占用画布的指针事件——画布 `pointer-events: none`，监听挂在地图容器上，用 `#map-content` 的实测矩形反算到值场坐标（双线性取样）后读数，故地图拖拽缩放照常。**图上叠加**另起一层（`z-index` 夹在站点层与站名层之间）：各站图元改成**「大圆 + 数值」**、底色统一为地图背景色、边框取文本色，**尺寸固定 20×20 正圆**（数字超宽时由脚本横向压扁 `scaleX`，不把圆撑成椭圆）；并**只让有数值的车站让位**（逐站挂 `cgo-mt-hidden`；未开通站、国铁散点这些没被标注的车站，原图元原样保留）；起点站**复用核心的选中态**——给 `node_{sid}` / `label_{sid}` 挂 `.active`，与点击车站弹窗时的观感完全一致，并用 MutationObserver 看住这两个节点（核心每次选中都会 `clearHighlights()` 摘掉所有 `.active`，地形图展示期间起点这份要补回来）；`#map-content` 上的 `cgo-mt-terrain` 类只作样式挂钩，用来在地形图期间给**站名文字加描边**（色块铺上来会压掉站名的对比度）——用 `-webkit-text-stroke` + `paint-order`，描边宽度直接复用核心的 `--sta-stroke-width-cn` / `-en`，与核心给站名加 active 选中态时是同一套写法。各段都按 `SLICE_ROWS` 分片让帧，长耗时也不卡界面。**与其它浮层的关系**：**窄屏**（≤640，与 `viewport-inset` 同口径）上三块面板（车站详情 / 行程规划 / 路线结果）一出现，本模块面板即挂 `cgo-mt-yield` 收起来（它们收起后自动恢复）；**桌面端不互斥** —— 侧栏形态下车站详情是常驻的，一并让位就再也看不到色标与「重新选站」了（两者位置尺寸并不冲突，共存放得下），窗口跨过阈值时随 `resize` 重判。浮层本身向 `viewport-inset.js` 声明 `data-cgo-inset="right bottom"`，画布的平移边界与居中区于是把右下角一并让开（该模块原先只按"浮层在哪一侧"留白，贴角的浮层只留右侧并不够高），未声明该属性的浮层行为与从前完全一致。**分档完全由数据驱动**：票价按该城 `fare` 规则真正产生的金额分档（有几档算几档），等时圈按 5 分钟一档（未选「范围」时才按"不足 90 分钟补足"）；因此城市改票价规则、增删车站、拆计费系统都不必改动本模块，未配 `fare` 的城市只是票价图不可用（面板明说）。取值全部派生自 `processedStations` 与规划内核，本模块不含任何城市私有数据

**票价图与等时圈站间过渡**：在 IDW 平滑之后，沿核心圆角走向采样原地形，以相邻两座运营站的票价或规划到达时间固定端点，对站间剖面作保序回归（PAVA），只消除反向起伏，保留平台和非均匀变化，不强制匀速增减。相邻站按当前状态跳过 `type: "no"` 与 `CGO_RETIRED_STATIONS` 中的非运营站，沿原有几何连接；运营中但取值未知的站仍是数据屏障。同轨的普通车、快车等交路合并沿途运营站锚点，避免跳站长区间抵消短区间的保序约束。中心线修正量使用连续二阶平滑的径向衰减作用于附近背景，减轻等级线接回背景时的尖角，保留横向地形，等级线可以斜着或弯着穿过线路。异值交叉、重叠等无法同时满足的约束局部放松，保留连续背景，不挖空。交路、分支与环线逐区间处理；填色与悬停共用采样口径，真实票价与规划到达时间不变，汇合图仍采用原有场。回归检查：`node scripts/test-map-tools-terrain.cjs` 与 `node scripts/test-map-tools-fuzhou.cjs`。

#### opening-history.js（内核）+ .model.js（状态计算）+ .export.js（视频导出）+ opening-history.css —— 线网发展史动态演示

按文件名分三个脚本，经 `window.CGoOpeningHistoryShared` 互通，**必须按「内核 → model → export」的顺序加载**（各城 `document.write` 已按此排好）：`opening-history.js` 是内核（几何 / 画布接管 / 渲染 / 面板 / 挂载），`opening-history.model.js` 做状态计算（`build()`：把沿革事件与时间账解析成可播放的步骤），`opening-history.export.js` 做视频导出（逐帧栅格化 / 进度卡 / WebCodecs 编码，并绑定导出区控件）。数据准备小工具（`lineStations` / `eventOps` / `stationRangeOf` …）留在内核 —— 内核的「已拆除站样式规则」在顶层就要用它们；两个布局常量 `EXPORT` / `CARD` 由导出层挂回共享层，内核的 `viewportBox` 按它们算导出安全区。

按城市的**开通沿革**（`city/{city}/data_opening_history.js` 的 `CGO_OPENING_HISTORY`）把线网从**空白画布**上逐段「画」出来：镜头跟着画笔走，笔到之处线路延伸、车站与站名弹出。分三层，互不越界：

- **数据层**（城市数据文件）：一条**事件** = `date` + `title`/`desc` + `ops` 里 1~N 个**操作**，每个操作各成一步、各演一拍、各自取景（不写 `ops` 时事件本身即单个操作的简写，操作可自带 `title`/`desc` 覆盖事件级说明）。操作 kind 三种：**`line-state`**（`lineId` + `from`/`to` 或 `segments`，`state` 三态 **`open` 开通（缺省，实线）/ `suspended` 停运（未开通镂空双线）/ `removed` 移除（空白）**，可带逐站豁免 `except: [{ sid, state?, tsf? }]` 表达「通过不停车」的暂缓站与「换乘通道未通」的 tsf 压制）；**`station-state`**（`stations` + `state` 必填：`open` / `suspended` / `removed` / `interchange`，interchange = 站内换乘启用日，此前压住 tsf 形态）；**`rename`**（`from`/`to` 单对或 `renames[]` 多对，同一站可多次更名串成链：事件用 `sid` 指定车站、链中间的英文名用 `toEn`，一条都还没播到时显示链首的旧名；线路本身改名不入操作 —— 直接在标题里写当时的线路名即可）。沿线站的形态由共享层自动推导（第二条线到达自动升 tsf、独占站随段停运转未开通圈 / 随段移除消失、共站按另一条线形态保留），数据只写端点与例外。数据文件按线路分组书写便于维护，**播放顺序在这里归一成日期全局升序**（同日期按 `ops` 数组顺序）。旧写法 `line-open` 仍在运行期归一为 `line-state{open}`（兼容承诺落在 `eventOps()` 入口，自检同口径）。
- **时钟层**（本模块的 `state.index` / `state.playing`）是全局唯一的播放进度；`state.token` 每停一次就 +1，在飞的异步链路据此自行作废（切年份、暂停、关面板都不需要额外的取消机制）。
- **表现层**（`growSegment` / `popStation` / `commitSegment`）无状态，按当前进度推导画面。

**区段几何取自核心已渲染的路径**：对 `.line-visual-group[data-visual-id]` 里的 `.line-visual-inner` 按约 2px 采样（`sampleCorePath`），把区段内各站投影到采样折线上求弧长区间，再按区间切点（`projectOnPath` / `slicePath`）—— 这样子段自带倒角，与底图分毫不差；核心尚未渲染时退回 `pathPoints`。**延伸线从已开通的那一端起笔**：取该段两端在线路站序里的邻居，谁已经通了就从谁那头往另一头画（如 2 号线北延二期由航空航天大学画向蒲田路），两端都未接（首通段）时才从站序小端起笔。

**画布接管**（手法参考香港的開場動畫，见 `city/hongkong/hongkong.js` 的 `playIntro`）：播放期间给 `#map-content` 挂 `.cgo-oh-stage`，核心的线路本体（`#lines-layer .line-visual-group`）与在建虚线层整个让出去（线路不给自绘，只用描边偏移把采样出的子段「画」出来，`fill: backwards` 的 Web Animations 动画）。叠加层由脚本插到 `#stations-layer` **之前**，于是线条天然压在站点图元与站名之下。车站与站名仍由核心渲染（站名排版没法自绘），只是先藏起来，画笔按沿线位置（`t = 弧长占比`）到位时给 `node_<sid>` / `label_<sid>` 逐个弹出 —— 站点动画挂在 `.station svg` 上、站名走 `opacity + blur`，都不碰承担锚点定位的行内 `transform`。**于是「范围」天然由沿革数据决定**：没有开通记录的线路（有轨、已停运等）不在这张画布上。

⚠️ **只藏 `.line-visual-group`，不能藏整个 `#lines-layer`** —— 沈阳的呼出线（换乘站标签的引线）就画在那一层里的，整层藏掉引线会一起消失。引线还与标签没有 DOM 关系，靠 `data-cgo-callout` 与站点 ID 配对：本模块据此控制它的显隐（只有**还没轮到**的站才收起，弹出后一律显示）。引线会随视口与缩放被城市脚本**整层重画**（重画后类全丢），故另挂一个 MutationObserver 盯 `#lines-layer` 子树，一有变化就按 `state.shown` 重刷一遍。

**国铁车站分两种**：**没有任何开通沿革记录的**（沈阳站 1899、沈阳北站 1990 —— 都早于本城线网）按「既有设施」全程固定显示（脚本挂 `cgo-oh-always`，放开透明度与指针事件，并计入 `state.alwaysOn` 供站外连通连线判断）；**有开通记录的**（沈阳南站 2015-09-01 随沈丹高铁启用，晚于地铁 1、2 号线）照常按 `station-state{open}` 事件入场。判据是「有没有被沿革事件覆盖」，所以城市数据里**只需给晚于线网的那些国铁站登记事件**，早于线网的不写即可。**虚拟换乘（站外连通）连线**同样由核心画在 `#lines-layer` 里（`.virtual-connectors`，不在 `.line-visual-group` 内）：每条占 3 个 path、按 `VIRTUAL_CONNECT_LINES` 的顺序排列，本模块按索引逐条开关 —— **两端车站都还没出现时先不画**；数量对不上（有条目取不到坐标被核心跳过）就整组收起，宁可不出也不错配。这两个数组是城市脚本的顶层 `const`，**不是 window 属性**，只能 `typeof` 守卫后按名字直接读。**国铁散点不参与「全览」取景**：它们散在整个市域（长春西站在最西，龙嘉站、九台南站在最东），纳入会把好好一张线网压得很小 —— 收尾全览只按轨道交通车站取范围，与站数统计剔除它们同一口径。

**里程口径（`mileage: false`）**：市域 / 城际线路按交通运输部口径**不计入地铁运营里程**时，在对应的 `line-state` 操作上写 `mileage: false` —— 模型照常算出这一段有多长，但记进 `excludedMileage` 而**不进累计里程**；面板与导出进度卡会在「里程」下补一行口径注（「里程不含 XX 61.8 km（市域 / 城际口径，不计入地铁运营里程）」）。不写则按普通线计入。⚠️ 分支线（`hasbranch`）的站距存在 `distances-wayN` 上：模型会取**包含起终点的那个交路**、按该交路站序累加（普通线仍走 `line.distances`）。

**同日同拍（`together: true`）**：一个事件里两条线同日开通时，可在事件上写 `together: true` —— 各拍的生长会**合并成一步并行演示**：两条线同速起笔、短的那条先画完，镜头固定为「两线同框」的取景（不跟笔，否则必然把另一条甩出画外），解说用**事件级**标题 + 各线操作说明（「线路名：说明」拼接）。实现上各段带自己的 `color` / `lineId` / `lane`，`step.lengthPx` 取最长那条，站点的 `t` 按「本线长 ÷ 最长线长」换算成整步进度（`opening-history.model.js` 的 `mergeTogetherSteps`）。

**站点形态按时间推进**：换乘站在**只通了一条线**时先按普通站（`cgo-oh-dot`：图元画成 dot，环色取**首条开通线路**的颜色 —— 不是 `linesData` 里排第一的那条）入场，等第二条线开通、镜头运到该站时才摘掉这个类转成 tsf —— 这正是「换乘站是长出来的」（换乘图元同样按**当时在服务的那几条线**重绘环段，不会提前带上以后才开通的线路色；`applyForm` 拿到的形态词是 `real`，不是 `tsf`）；**平行线路的共站换乘站还要「贴线」** —— 站点坐标取在两条线中间（如福州梁厝 / 下洋，1 号线与 6 号线相距约 6px），10px 的普通站圆点离线 3~4px 一眼可见，故模型把这段时期的站点投影到**当时唯一通车的那条线**上（`step.stations[].x/y`），内核用 `applyDotShift` 落成图元的 `translate` 位移：镜头里「线画到哪儿、站就在哪儿」，第二条线的画笔真正抵达本站（`upgrade`）才撤掉位移、落回主点。**只挪图元、不挪站名** —— 导出层的站名锚点是 `buildLabelCache` 一次性缓存的，跟着挪会让后续帧的站名停在旧位置；**暂缓开通**的车站同理，所属线路开通时先以 dot 出现（`station-state{open}` 事件把补开日期记进 `delayed` 表），到自己的补开事件再转正式形态。**更名过的车站**在更名日期之前一律用**旧名**入场（就地改写 `#label_<sid> .stacn`，原文记在 `state.renamed` 里），到 `rename` 事件播放时淡出换字再淡入；跳转（非播放）则直接落成新名。这些计数**四笔、两两相对**：`add`(新增) ↔ `zoom-out`(拆除) 记站的**有无**，`sparkle`(升级) ↔ `reverse`(降级) 记站的**形态**（升级 = 形态提升：未开通→普通、普通→换乘、未开通→换乘；降级 = 形态下降：→未开通；拆除在 `removed` 那笔单列）。清单行、面板状态行与导出进度卡**同源同序**（`COUNT_CHIPS` + `chipsHTML`），更名事件不报计数；同一事件多拍合一条后逐笔累加（`state.listGroups`）。⚠️ 撤站步**不再整步跳过** —— 其中的「转未开通 / 拆除」正是降级与拆除两笔账；但撤站步会把段内**每**站都 push（波前擦除要靠它们驱动），形态**没变**的那些不能计入（判据：形态等级相同且 `prevForm === form` 时跳过）。**站内换乘启用晚于两条线开通**的站（长春站：3 号线地面站与 1 号线地下站先后投用，2019-01-26 起两个站台都在用，却要出站再进站，直到 2021-12-31 三号线东延入地才站内连通）用 `station-state{interchange}` 记启用日，此前一律按单线普通站渲染。**闭站 / 拆除**用 `station-state` 的 `suspended` / `removed`：闭站（长春芙蓉桥、西安桥）先转「未开通」图元，恢复日再用一条 `station-state{open}` 转回去，**整段停运**则写成一条 `line-state{suspended}` 由共享层按站序展开（长春 2021-11-28 的长春站—湖西桥段）；`state: "removed"` 的拆除（长春 3 号线原辽宁路站）则**把图元、站名与引线一并抹掉**（`cgo-oh-gone`），重放 / 回拖时随 `clearMarks` 一起还原。拆除的站在**当前线网图上也不该存在**，故模块按沿革数据另注入一条只对非演示态生效的规则（`:not(.cgo-oh-stage)`）把它从底图上隐去 —— 选择器按站点 ID 直指节点，核心重建节点后依然命中。

**站台级「幽灵点」**（`window.CGO_OFFSTATION_PLATFORMS`，城市沿革数据文件里的顶层 `const`）：同一座车站两条线各有站台、却只能付费站外换乘的那段时期，**每座车站、每条线各一个**（如长春站既有 3 号线侧也有 1 号线侧），两座站台各自成点、以一条虚线相连（`id` 幽灵点、`of` 主点、`line` 决定标志色与所属线；幽灵点不进任何线路站序，底图上由共享层隐藏、演示中带站名 —— 所以**数据里不要给幽灵点写 `hideLabel`**，否则 core 不渲染标签节点、演示中就是个没名字的孤点）。

出现 / 消失时刻都由已有事件自动推导，不必另写日期：
- **出现 = 三者较晚** —— 该站首次出现在画布上（先到线到达）· **本幽灵点所属线到站** · 该站**本线**首次投用（`station-state{open}`，闭站恢复不算）。于是长春站 3 号线侧 2002-10-30 就出现、1 号线侧要等 2019-01-26 站台投用。
  ⚠️ 「本线到站」不能用「该线**全线首通**」（3、4 号线都分两期，卫星广场在二期、长春站北在地下段），也不能用「那一步的 `stations` 里有没有本站」（车站早已在线网上时 collect 按「形态没变」提前返回、根本不登记它，会把「开通站内换乘」那拍误当成到站）—— 正解是看该线那些 `line-state{open}` 拍里，**哪一拍的生长区段站序范围盖住了本站**。
- **消失 = 主点开通站内换乘**（`station-state{interchange}`）那一步，或配置里的 `until`。
  ⚠️ **`until` 是「动作引用」** `{ date, kind, state?, lineId? }`（在展开后的操作流里唯一命中才生效；命中数 ≠ 1 时跳过该幽灵点并 `console.warn`，不猜、不取第一拍）**而不是日期字符串** —— 一切「切画法」的阈值都必须绑**动作**：一天可能有好几拍（2019-05-30 先开站内换乘、再演 17 站更名），按日期找只会命中当天第一拍，对应动作还没开演、画法就先改了。数据侧的歧义由 selfcheck「幽灵点 until 动作引用唯一命中」拦截。

**出站换乘期主点让位**：主点（两条线共用的那个 ID）的坐标落在**线路交叉点**上，而这段时期的两个站台实际是分开的 —— 画在交叉点上是错的。故只要该站还有一座站台的幽灵点在场上，主点的图元 / 站名 / 引线就整体隐去（`cgo-oh-host-off` 取各组幽灵点区间的**并集**，与「拆除」同一套挂类 / 还原机制，导出时随样式内联），该站这时的呈现**只有幽灵点**。
`build` 侧的 `offPairs` 用具名字段记三件事（各是各的步号，早先用数组存会把它们混为一谈）：
- `ghostIn` / `ghostOut` —— 该幽灵点的进场 / 移出步（主点让位区间即各组并集）；
- `freeFrom` —— 两端转为**免费**换乘那一步（主点开通站内换乘），此前连线用付费画法、此后换免费画法。
  ⚠️ 它与 `ghostOut` **常常不是同一步**：卫星路 / 临河街（0343）2012-09-22 就开通了站内换乘（切免费），但两边站名到 2019-05-30 才统一（幽灵点那时才撤）。早先把两者当同一个，0343 那组就会出现主点提前归位、与幽灵点并存的「重影」。
- `peer` —— 同组另一个幽灵点（连线画在**两个幽灵点之间**；只配了一个点的车站回落主点）。

**点幽灵点 = 跳真实车站**：幽灵点只存在于演示里（不在任何线路站序、面板拿不到线路信息），用户点它想看的是**那座真实车站**（今天的名字可能已经不同 —— 4 号线侧的「卫星路」今天叫「职业技术大学」）。故 `onPhantomClick` 在 `#map-content` 上用**捕获阶段**拦下点击，改选 `of` 指向的主点。同理，点站名弹出的**选择器**（core 的 `#selector-layer`）里也要过滤幽灵点 —— 否则同名列表会混进 0125A / 0125B，让人以为有好几座同名站（脚本用 MutationObserver 就地摘掉）。

**图元挪了，线也跟着挪**：让位期间主点被隐藏，线路端点与站外连通线就不能再钉在（看不见的）主点坐标上 ——
- **核心画的站外连通线**（`.virtual-connectors`，国铁站 ⇄ 轨交站那类）核心生成的是**直线**（`M x y L x y`），演示里按「此刻可见的图元」直接重写 `d` 即可（`syncConnectorEnds`，逐帧、只做几十次属性比对）；
- **演示自画的线路段落**（live 层的生长段 + done 层的已画段）在生成 path 时就把**首尾点**对齐到幽灵点（`alignEndsToVisible`）；已归档段落再**逐帧**按留存的原折线重算 `d`（`realignArchivedPaths`，内部先比对、只在真的不同才写属性）—— 早先用「让位集合签名」当闸门，跳转 / 回拖时可能错过那一帧的重写。
- ⚠️ 只动**首尾**、且只认「贴着某个让位站」的端点（4px 容差）—— 中间折点与形态转换注册表（`segPieces`）都不碰，形态转换的切片不会因此错位。

**事件清单按「事件」列**：同一事件的多拍（2021-12-31 的恢复运营 → 站内换乘 → 东延通车）合并成**一条**，点击跳到该事件的**末拍** —— 时间线上它连着演完，落在末拍即「该事件完成后」的静态形态，不会停在半成品画面。标题用**事件级**标题（步上的 `evTitle`，由 `eventOps` 单独留一份、不掺各拍的操作标题），计数取各拍之和，高亮按 `evIdx` 匹配。⚠️ 早先每拍一行（怕 rename 拍的内容隐形），同一事件被拆成几个可点项，点中间那拍会看到演了一半的图。

**幽灵点的形态跟着它所属那条线**：该线在本站停运（甩站改造 / 整段停运）→ 幽灵点转「未开通」圈，恢复运营 → 转回普通站（`syncGhostForms`，用 build 预计算的「本线停运区间」`downSpans`）。解放桥 3 号线侧 2019-06-01 封闭改造即此例 —— 此时**两座站台之间的付费换乘线仍然留着**（站台还在、只是列车不停）。

**同名幽灵点只留一个站名**：同一站的两个站台点带着同一个站名（长春站 / 长春站北…），两个都入场后只显示先入场那个的标签（`syncGhostLabels` + `.cgo-oh-dup-label`），免得图上并排出现两个一模一样的名字。

⚠️ 连线（`.cgo-oh-offlink`）由本模块自画、跟着幽灵点进出走，**不能**写进 `data_virtual_transfers.js` 的 `VIRTUAL_CONNECT_LINES`：那张表是「当前线网的站外连通」，核心会常驻画在底图上，而幽灵点在底图是隐藏的（会多出一条连到「看不见的点」的线），且它还会被行程规划当站外换乘边消费，而幽灵点并不是可规划车站。

**时间轴（唯一时钟）**：`buildTimeline(from, to)` 把这段演示摊成绝对时刻表 —— 每步四拍「起笔运镜 → 生长（含更名换字）→ 收笔运镜 → 停顿」，末尾再接「缩到全图 + 长停」；`applyFrame(t)` 是**幂等**的帧应用函数，把 t 时刻的画面（相机、描边偏移、站点弹出、涟漪、更名、面板）一次落到 DOM。播放就是 `tick` 里推进 t 之后调它 —— **导出视频将来也走同一个函数取帧**，所以这里必须是「任意 t 都能重算」，不能靠增量。

⚠️ 原先这里是三套时钟并存（WAAPI 描边偏移 + CSS 动画 + rAF 补间），时间只活在 `setTimeout` 里、取不回来，导出就没法逐帧出图。现在 **CSS 侧不挂任何动画**：弹出进度一律写成 CSS 变量（`--cgo-oh-pop-alpha` / `-scale` / `-blur`）由 `applyFrame` 写值，缓动用同一条贝塞尔的 JS 求值（`EASE` / `EASE_OUT` / `EASE_POP`）。两处踩坑记下来：① 站点图元有一半形态在 `::before` 伪元素上，**内联样式够不着**，所以弹出进度必须走变量；② 无走向的步骤（单站开通、纯更名）**生长时长必须为 0** —— 否则会被 `growDuration` 的最小值撑出一段空生长，还会把 `null` 的折线点喂给路径构造（实测就是在这里崩的）。另外 `tick` 外面包了 try/catch：某帧一抛异常 rAF 链就断，而 `playing` 仍是 true，按钮会卡在「暂停」、时间轴永远不再推进。

**运镜**：`运镜速度` 是**画笔沿画布前进的像素/秒**（60–300，默认 150；上限压到 300 是因为再快就成了「一闪而过」，站名来不及看），每段生长时长 = 该段画布像素长度 ÷ 速度，段间停顿也按它反比缩放。**进场动画（站点弹出、站名淡入、涟漪）的时长按「画面上的推进速度」反比缩放**，也就是 `运镜速度 × 特写倍数` **两个因子都要算**：车头固定在可见区中心，已弹出的站名是以这个速度**向画外退去**的，故倍数越高越要弹得快；只按运镜速度缩的话，特写推到 4~6 倍时站点会明显跟不上镜头。取景分三种：起笔时用 `特写` 倍数推近到段起点，生长期间逐帧把画笔摆到可见区中心，**收笔时缩到能看该段全貌**（长段自动缩小、短段不超过特写倍数）；**全片播完再缩到全图**并多停一会儿。`特写` 是**固定放大倍数**（1–6×，默认 2.6×；这类镜头只取「车站」那一级的景，故上限高于城市默认的 `maxZoomPercent` `300`）。演示期间会通过核心临时覆盖口（`setScaleLimitsOverride` / `clearScaleLimitsOverride`）放宽缩放范围：上限抬到 `6`；若城市未显式提高防截图下限（`minZoomPercent <= 50`），下限压到 `0.2` 以容纳全图取景，否则保持城市设定的最小缩放下限；退出时自动还原并重新钳制。**改速度或倍数会重建时间线**（各段时长与取景都是建表时算死的），并按「当前步 + 步内进度」落到等价位置，画面不跳。

**多站操作逐站巡览**：一拍里动多个站（`station-state` 的 `stations[]`、`rename` 的 `renames[]`）时**不再同时动作** —— `stepStops` 把它们按站归一成一串「停留点」（同站同拍的动作并到一个停留窗），镜头**每站停留 `STOP_HOLD`（900ms，本站动作在停留窗开头演完）再平移（`glideMs`）到下一站**（hop ≈ 1280ms）；多站更名的换字逐对落在各自的停留窗里（多对时单字动画归零、只有一对时保持 500ms 淡出换字）。无走向的拍（单站开通、纯更名）此前镜头定格不动，就是靠这组停留点走位的。

**段形态转换的动效**（`line-state` 的停运 / 恢复 / 移除那几拍）：`convertRange` 只做结构拆分（与生长切片同源 `slicePath`，几何零误差，左右保原样式），补间交给 `applyPieceProgress` 逐帧写 dash、自己收口落定 —— **solid → hollow** 彩色不动、镂空盖面自**收笔端**长出（观感「实线自尾端起逐渐变镂空」）；**hollow → solid** 盖面自**起笔端**退去（实线自头端长出，与生长同向）；**→ hidden** 整段自**收笔端反向擦除**（语义「撤回」，与生长对偶）。转换窗不足 `CONV_MIN`（800ms）时顶到下限再播；`hidden` 落定用 `display: none`，回拖进度条（e ≤ 0 落定回 from）照常还原。中间态按「原样式」记账，同一段的第二次转换才认得出从哪儿转到哪儿。

取景一律以**真正看得见的那块地**为基准：侧栏固定时 `#map-container` 本身已经让开了侧栏，所以量的是 `#legend-overlay .legend-modal` 与地图容器**在同一坐标系下的右边界**（`modalRect.right - hostRect.left`），而不是侧栏自身宽度 —— 后者会把侧栏重复扣一次，镜头整体偏左（「侧栏态特写中心偏移」就是这么来的）。**底部还要再扣掉浮层遮挡，但只在窄屏口径下（`innerWidth <= 640`）**：读共享层 `window.CGoViewportInsets.bottom`（由 `viewport-inset.js` 从浮层的 `data-cgo-inset` 汇总，地图小工具面板本尊就在其中）—— 窄屏下它是横跨整屏的贴底抽屉，取景中心会整个落在面板底下（画面看着整体偏下）；桌面端同一块面板是贴在右下角的浮岛，只占一角，扣了反而把整幅构图无谓上推、收笔取景还白缩小一圈。横向同理不扣：左侧缩放条与右下角浮岛都只占角落。

**面板的数值全部按 t 现算**（`applyPanel`，让「时间在走」有实感）：**统计行**（线路 / 车站 / 里程）在**生长期间**从上一个事件的值滚到本事件的；**日期**与**进度条**在**起笔运镜期间**（镜头推近到该段起点的这一拍）从上一个事件走到本事件 —— 两者的收口都赶在**生长之前**，画笔落笔时面板上的时间点已经是**本事件**的了。⚠️ 早先把这段滚动放在上一步的段尾（间隙里），结果画笔都在画本事件了、面板还停在上一步的日期上，整整晚一个事件。线路数取自 `lineCountAround(i)`（按已画出走向的段落去重），在该段归档后 150ms 内补上；`prefers-reduced-motion` 下把弹出与涟漪时长直接归零。逐帧写 `width` 时要把 `.cgo-oh-bar` 那条 `.25s` 过渡摘掉，否则每帧重起一段过渡、慢半拍地追。

**界面**：作为**免选站工具**经 `window.CGoMapTools.registerTool` 挂进「地图小工具」列表（`when: hasData`，城市没有沿革数据时该入口不出现），面板外壳复用地图小工具那一套 —— 浮层形态有标题栏与关闭键、固定侧栏形态标题搬进区块标题栏。正文分**信息区**与**事件清单**两块，由操作行那枚 `view-list` 按钮**二选一**（默认信息区，`is-list` 切到清单态）：信息区是当前事件（日期 + 类型徽标 + 说明）、累计统计（线路 / 车站 / **里程**）、进度条与操作行；清单是唯一的滚动区，且**不显示滚动条**（`scrollbar-width: none`）。两态互斥既贴合用法（放映时看状态、跳年份时看清单），也顺手把面板高度压下来 —— 矮屏上不必让两块挤在一屏里抢高度。给面板正文挂 `.cgo-oh-body` 并给它 `max-height`（常规 `min(56vh, 520px)`，窄屏或矮窗口收到 `min(44vh, 440px)`）、把 `overflow` 收干净（要压过地图小工具那两条 `overflow-y: auto`），否则侧栏区块是内容高度、信息区根本固定不住，还会嵌出两层滚动条。

操作行**只放图标与当前取值**：返回（自己那枚纯图标按钮，地图小工具注入的 `.cgo-mt-back` 在本模块内收起）、播放 / 暂停、重播三枚图标按钮，外加**两枚显示当前数值的设置按钮**（`150 px/s` / `2.6×`，点开才展开两条滑条）与一枚**信息区 / 事件清单切换按钮**（`view-list`，切到清单态时按钮打 `is-on` 高亮）。两态互斥之外，**清单还会自动跟随当前事件**：切到清单态、以及每换一个事件时，把当前那行平滑滚到可视区**中下 1/3**（`scrollListToActive`，于是它下方自然留住 1~2 行「还没发生」的事件）；**用户手动滚动清单期间暂停跟随**，下一次事件切换自动恢复（`state.listFollow`，程序自己的滚动靠时间窗区分，不算用户滚动）。

**进度条按时间推进**（`(当前事件日期 − 首事件日期) ÷ 总跨度`），不是按事件条数 —— 事件在时间轴上疏密不均，按条数会骗人。**里程**是逐段累加的已开通区间站距之和（`distances` 里非数值的跳过），即面板上那个「当前运营里程」；**车站数**按**当前在运营**口径计（随动画推进增减：拆除与整段停运即从账上除名、恢复再入账，不含已拆除 / 全线停运 / 未开通的站），且只计城市轨道交通车站 —— 国铁散点（`type: "rdot"`）无论是「既有设施」还是「按时间入场」，都不计入（AGENTS.md 的约定），收尾全览也不含它们。点清单任一项即跳到该时刻（把此前各段补成「已开通」并弹出各站、更名直接落成新名，不重播生长动画，于是能直接看某一年份的线网形态）。**侧栏形态下把侧栏收起**时（`body` 上的 `legend-pinned` 被摘掉），区块会连同面板一起消失 —— 本模块盯着这个类，一旦摘掉就重新 `openTool` 把面板改挂成浮层（走 `closePanel` → `unmount` 把旧实例收干净），演示也随之收尾，不会留下「窗口没了、线还在长」。**退出即还原**：关闭面板（或收起区块）时移除接管类、清掉弹出态与改名、还原城市缩放范围，并把取景**按接管前的 x / y / scale 三项**复位 —— 否则会留下「内容回来了、镜头还停在特写」的状态。（早先只还原缩放再 `centerMap()`，等于回默认中心：用户先拖到某片区域再打开演示，关掉后镜头就丢了。）**暂停**采用「当前段收尾后停」而非冻在半截：描边偏移动画一旦中断，线条会整段消失，观感反而更差。

自检见 `editor/tests/selfcheck.js` 的「开通沿革时间线」一节：端点合法性、区段连续性、**每条线路所有区段并集必须构成连续段且覆盖该线全部已开通车站**（漏一段在动画上只表现为"某段永远长不出来"，不报错，故必须用断言钉住）。

**导出视频**：操作行第 7 枚图标按钮（`download`）展开导出区 —— 两个起止事件下拉（互相钳制，默认整段）+「进度卡」位置下拉 +「导出 MP4」+ 进度条/状态行；导出期间主按钮换成「取消」。产物是 **1280×720 @ 30fps 的 MP4（H.264）**，取景沿用「覆盖当前可见取景、等比放大居中裁剪」，所以所见即所得；文件名 `线网发展史_{起}_{止}_{导出时间戳}.mp4`。管线：**WebCodecs `VideoEncoder` + mp4-muxer**（v5.2.2 / MIT / © 2023 Vanilagy，`vendor/mp4-muxer.min.js` + 随附 `LICENSE.txt`，**按需注入**，不占页面启动路径）——`buildTimeline(from,to)` 摊平时刻表 → 逐帧 `applyFrame(t)` 落到 DOM → `paintFrame` 取图 → `VideoFrame` → `encoder.encode`（`avc.format:'avc'`，mp4-muxer 要的是 AVCC 块）→ `flush` → `muxer.finalize()` → Blob 下载。

⚠️ **导出时的取景换用「安全区」**：视频是 16:9，而可见视口未必是，覆盖裁剪只留下居中一块（放大系数 `k = max(cw/hostW, ch/hostH)`，可见宽 `cw/k`、可见高 `ch/k`）。`viewportBox()` 在 `state.exporting` 时按这块安全区（并居中、不扣图例与浮层留白——它们在视频里根本不存在）回报，否则页面里装得下的高瘦元素（南北向线路、全图收尾那拍）到了视频里会被**上下裁掉**。

与播放**共用 `applyFrame`**，但逐帧走**非落定模式**（省略 settle）：传 `settle=true` 会把站点弹出、涟漪在同一帧立刻收尾，录出来就没有「弹」的过程（`paintFrame` 的 `alphaAt` 正是按「正在弹的那几个」算可见度）。`from>0` 时先 `jumpTo(from-1)` 把此前事件落成「已开通」，因此任意区间的起手画面都是完整的线网。导出期间停下实时播放并锁住操作行其余按钮（只留「取消」），`encoder.encodeQueueSize > 8` 时等待背压；结束/取消都把画面按时间轴末尾落定一次，面板若已关闭（`unmount` 已 `exitStage` 还原取景）则不再落位。⚠️ **导出带代次令牌**（`state.exportGen`）：`state` 是本模块单例，导出期间把面板关掉再打开时，在飞的旧导出若不作废，会继续往**新面板**写进度、还会把画面落位（把新实例的镜头拽走）——`unmount` 里 +1，旧任务下一拍就收手且不再碰任何状态。⚠️ 逐帧渲染的三条硬约束（站名走 canvas `fillText` 而不是内联进每帧 SVG、`foreignObject` 里没有 `:root` 故 CSS 变量要搬到克隆根、相对图片必须内联成 data URL 否则静默消失）写在脚本「导出视频」一节的注释里。

**进度卡**：导出时可把面板那套「当前事件（日期 + 类型徽标）/ 说明 / 规模（线路 · 车站 · 里程）/ 进度条」合成进画面（`drawCard`），默认落在**右下角**，位置由导出区的**分段控件**（四角，观感对齐 route-panel 的 `.cgo-rt-need-opts`）切换。取值与面板**同源** —— 两者都读 `panelModel(t, rec)`，所以视频里的数字与面板逐帧一致；主题色在 `prepareExport` 里从 `#map-content` 的 computedStyle 取好（canvas 读不到 CSS 变量）。展开导出区时，面板上那四块会先收起来（`.cgo-oh.is-export`），免得与卡重复又占高度。**卡面由两个独立开关控制**（导出区「卡面」栏，两枚带激活态的图标按钮 —— `card` 当前事件 / `view-list` 事件列表；`state.cardShowSummary` / `state.cardShowList`，默认只开「当前事件」）：**当前事件** = 上面那套摘要（日期 / 标题 / 描述 / 计数 / 规模 / 进度条，绘制在 `drawCardSummary`）；**事件列表** = 事件清单（`drawEventList`，固定行窗 + 当前事件高亮 + 随进度滚动，数据与面板清单同源 `state.listGroups`）。两项**可同时开**（摘要在上、清单在下）、也可**都关**（整块不画）。开了「事件列表」时卡片**纵向撑满**、位置只剩**左 / 右**（`state.cardPosList`）；只开「当前事件」时是四角。位置那一行**没有「关」** —— 不显示卡片就是把两个开关都关，**两个都关时整行隐藏**。取景让位（`viewportBox`）按 `SHARED.export.cardPos()` 折算成「贴哪一侧扣掉一条卡宽」，水印的左右避让（`watermarkOnRight`）同按当前生效位置判。**画面浮层整体按 `OVERLAY_S`(1.5) 放大一档**（字号与盒子同步，版式比例不变）—— 视频多在手机或大屏远看，字要比页面里大。**卡面走 CGoUI 的玻璃态**：canvas 没有 `backdrop-filter`，`paintGlass()` 就「先糊底、再盖膜」—— 把底下**已画好的地图**挖一块出来按 `GLASS_DS`(0.5) 降采样后 `blur + saturate(135%)`（半径同比缩，代价约 1/4）再放大贴回圆角矩形，然后叠 `.glass-panel` 的那几层（`--glass-bg-panel` 衬底 / 顶部 1px 微光圈 / 0.5px 外圈 / 投影）；模糊半径取 `--glass-backdrop-blur-surface` 的那个数并按导出比例 `k` 换算。起止事件用 CGoUI 的 **`<cgo-toolbar-select>`**（选项 `<cgo-toolbar-option>` 用短标签 `${no}. ${date} ${线路名}`，面板窄放不下全称，全称在事件清单里）。**收尾那拍「缩到全图」时进度卡淡出**（`cardAlphaAt`，窗口 = 全图那一拍的运镜时长 `whole.from → whole.headEnd`，镜头缩、卡同步消，之后停驻期恒为 0）—— 全图是主画面，卡再杵着就挡景；玻璃的投影不吃 `globalAlpha`，淡出时把 alpha 直接揉进 `shadowColor`。

**角落水印**：视频右下/左下角一行 `CGo OpenMap · {城市} 开放地图`（AGPLv3 / ODbL 双轨下出片同样要署名），左侧的 CGo 小图标由 `prepareMark()` 把 `cgo-icon[name="cgo"]` 的 shadow SVG 取出来、栅格化一次（取不到就退化成纯文字）；图标取色由 `MARK_COLOR_MODE` 决定 —— `'brand'` 走 CGoUI 品牌渐变（`<linearGradient>` 的两个 stop 与 `--icon-clr` 都得在根上补成具体值，隔离的 data URL 里没有页面的 CSS 变量，否则渐变那几笔会解析不出来），`'mono'` 则跟随文字色。位置与进度卡**自动分居左右下角**（卡在右下→水印左下；卡在左下→水印右下；卡在上半屏或关掉→固定右下），两者永不重叠；文字先按 `--map-bg` 描一圈底衬，压在线上也看得清。

⚠️ **站名渲染**：克隆里**只藏文字**（`#labels-layer .stacn` / `.staen`），**不藏整个站名层** —— 沈阳呼出框的「文本框底部描边」是 `.label-group.label-callout` 上的 `border-bottom`，整层藏掉会连框一起丢；文字仍由 canvas `fillText` 画（SVG 里没有页面已加载的 webfont，留下会用回退字体）。淡入时按页面口径补 `blur`（`4px × (1 − alpha) × s`，`s` 为导出比例）：canvas 的 `filter: blur` 半径是**输出像素**、不受当前 CTM 缩放影响（实测：1× 与 4× 下的扩张量相同），所以必须手乘 `s` 才与页面观感一致。

#### rdot-label.js —— 国铁散点站名标签（无接驳强制显示）

国铁散点（`type: "rdot"`）的站名标签是静态 `hideLabel` 管不了的：语义为「**无轨交接驳时强制显示、有接驳后隐藏**」（接驳后由同名轨交站名承担识别）。core 对 `hideLabel: true` 的站**根本不渲染标签节点**，所以治理必须发生在 core 渲染之前 —— 本模块由 main.html 在**全部数据脚本之后**全局引入（core 是 module、最后执行），把 rdot 的 `hideLabel` 摘掉并打意图标记 `_rdotHideAfterLink`（只为让 core 把节点渲染出来）；**底图（非演示）由脚本注入的 `:not(.cgo-oh-stage)` CSS 一律隐藏**（与数据原意一致 —— 「接驳前显示」是演练叙事，不该外溢到日常浏览），演示则由 `opening-history.js` 的 `syncRdotLabels()` 按「接驳对端是否已入场」逐帧显隐（对端不论 dot / tsf / 连在建的 `no` 都算）。各城零配置，加新城市不需要写任何东西。

两处曾经的坑（都表现为「页面上看不出异常」，只在新城上静默失效）：
1. **数据读取** —— 经典脚本顶层的 `stationsData` **不挂 window**（哈尔滨 / 呼和浩特的 `data_stations.js` 只有 `const stationsData = {…}` 一句），而本模块在 core 之前执行、`window.processedStations` 也还不存在；只认 window 上的名字会让整条机制在这些城市直接 `return false`。故按名直读全局词法变量（`typeof` 守卫），与 `VIRTUAL_*` 的读法同源。
2. **判定源** —— 对端集合要读**三张**换乘登记表：`VIRTUAL_FREE_TRANSFER_MAP`（免费）、`VIRTUAL_TRANSFER_MAP`（付费）、`VIRTUAL_CONNECT_LINES`（站外连线）。坐标完全重合的城市（哈尔滨 / 呼和浩特、大连北站）只在付费映射里配对、**不画连线**，只读免费映射 + 连线会把它们漏得一干二净 —— 演示里那些站的国铁标签就永远不会收起。

对外接口：`window.CGoRdotLabel = { apply, hasRailLink, peersOf, transferTables, stationTable }` —— `opening-history.js` 的演示态显隐复用 `peersOf` / `transferTables` 取对端集合，再按「对端是否已入场」判定；`hasRailLink` 是**终态口径**的通用判定（底图已不依赖它）。`apply()` 幂等，接驳关系更新后可重跑。

### 2.2 模块依赖关系

本目录的模块除少数几个纯函数外，都通过 `window.CGoX` 全局对象在**运行时**互相取用（不 import），
因此跨模块依赖几乎都是可选取用（`window.CGoX?.method?.()`）；真正有**顺序约束**的只有下面三条。

```text
① 纯函数 / 无依赖（可单独引入）
   loop-direction.js       环别判定（按站序做鞋带公式）
   line-link.js            线路接续声明（仅大连引入）
   tip-card.js             提示卡片 DOM
   label-active.js         呼出线随标签进入 active（按 data-cgo-callout 同步）
   facilities.js           车站设施（含可选的车站层级图）：配置驱动，样式在同目录 facilities.css
   exits.js                车站出入口独立页签：配置驱动，样式在同目录 exits.css
   exit-vertical.js        出口垂直交通搬迁（前缀判据），被上面两者共同调用
   exit-search.js          出入口检索与搜索栏命中（运行时取 CGoExits 的登记表 + core 的搜索框 DOM）
   feedback.js             反馈面板：被 exits / calligraphy 打开，场景由使用方注册
   station-title.js        侧栏站名标题归一化
   timetable-renderer.js   首末班车渲染 / 日期类型 / 季节判定

② 行程规划链（顺序不可颠倒：data → planner → panel）
   line-link ──▶ route-data ──▶ route-planner ──▶ route-panel
                                                     │
   运行时另取：CGoLoopDirection（环别文案，时刻表渲染也取）
               CGoNearestStation（「我的位置」）
               CGoViewportInset.fit()（查看全程取景）
               core 的 CGoPathGeometry / selectStation / mapContainer

③ 引擎接口层（与核心之间的唯一通道）
   viewport-inset ──▶ core/script.js
       输入 window.CGoViewportInsets（谁开的面板谁报数）
       调用 enforceBoundaries / updateMapTransform，并用 setMapView / getMapView 落位与读位
       被 route-panel、map-tools 在运行时调 refresh / fit

④ 上层消费者
   map-tools       ← route-data + route-planner（建图寻路）
                   ← route-panel（入口挂在两个面板的页签栏、结果跳转）
                   ← viewport-inset（refresh，以及 data-cgo-inset="right bottom" 声明）
   sidebar-refit   ← core 的侧栏 DOM（#legend-content / #legend-pin-btn）
                   ← route-panel 的 #cgo-route-card / #cgo-route-result
   calligraphy     → feedback（投稿按钮打开面板；两者打开前各补登记一次自己的场景，幂等）
   nearest-station ← core 的 #locate-btn（捕获阶段接管其点击）+ cgo-modal 组件
   exit-search     ← CGoExits（登记表，运行时可选）+ core 的 #station-search-input（包装 oninput）
                     → route-panel（search / exitsById / exitLabel，运行时可选）
   opening-schedule → core 的 applyOpeningSchedule 钩子 + notice.js 的推送合并
   stacard-engine  ← 高德瓦片；ES module，与上述各条均无耦合

⑤ 城市侧（本目录只提供机制，取数与文案留在城市目录）
   city/{city}/{city}.js          ── 薄配置（reader / fare / fareSystems / lineLinks /
                                     CGO_ROUTE_CONFIG / stationBoard.modules）+ 城市专属 modules/
   city/{city}/stacard/script.js  ── 相对 import stacard-engine.js
```

三条硬性顺序约束：

1. `route-data` → `route-planner` → `route-panel`（各城 `document.write` 的顺序不可颠倒）；
2. `line-link` 早于 `route-data`（声明贯通运行的城市的 `throughPairs` 在建图时即被读取）；
3. `sidebar-refit`、`map-tools` 晚于 `route-panel`（前者样式同名同权重、以本层为准，后者入口要挂进结果面板）。

其余依赖都写成运行时可选取用，所以各城 `{city}.js` 里 `document.write` 的排列存在差异也能正常工作——
例如沈阳把 `timetable-renderer.js`、`viewport-inset.js` 排在 `route-panel.js` 之后，靠的正是这一点。

> 新增共享模块或调整取用关系后，请连同本节一起更新。

### 2.3 出行需求数据：其他城市怎么接（三步，按需选）

每一步不配，**对应功能整体不出现，其余零影响**；三步之间无顺序依赖。

**第 1 步（可选）：要「携带行李 / 无障碍」需求按钮与筛选** —— `{city}.js` 顶层声明：

```js
window.CGO_EXIT_FILTERS = [
    { id: "luggage",   name: "携带行李", icon: "luggage", types: ["elevator", "escalator_up", "escalator_down"] },
    { id: "accessible", name: "无障碍",  icon: "vi-stn",  types: ["elevator"] }
];
```

- `types` 填**本城设施表里真实存在的类型**（判定与出入口页签的筛选按钮共用同一份规则）；
- 本城没有分方向扶梯数据，`luggage.types` 只填 `"elevator"` 即可，不要编造类型；
- `id` 只认 `luggage` / `accessible`（分段控件图标位的约定），不配的那类整段不出；
- 不配 → 需求按钮、口菜单筛选、结果提醒与徽记全部不出现（如福州）。

**第 2 步（可选）：要选口下拉 / 地图徽标联动 / 设施行** —— 按 2.1 接 `data_exits.js` 与
`CGoExits.register`，关键是把 `facilityGlobals` 指向本城设施表。没接设施层时合规判定
一律显示「未收录」，**不会**把没采集到的报成「没有」。

**第 3 步（可选，两件独立小配置）**：

```js
// ① 有地上（高架）车站才配：不出「进站优先上行扶梯」方向指引；判定本身不受影响
CGO_ROUTE_CONFIG.elevatedStations = ["0301", "0302" /* 站 ID */];

// ② 想让某换乘站在需求下改换乘方式 / 用时 / 加设施提醒才配（参考沈阳 15 站样例：
//    city/shenyang/shenyang.js 的 transferAt[站].needs）
needs: {
    luggage:   { mode: "站厅换乘（双向扶梯）" },                          // minutes 省略=用本站默认换乘分钟
    accessible: { mode: "站厅换乘（有直梯）", note: "直梯在 4 号线站厅" }   // note 会作为结果里的提醒行
}
```

不配 → 换乘按 `transferAt` 默认方式原样显示（福州即此态）；`needs` 只覆盖你写的字段。

**第 4 步（可选）：要「快速前往」推荐区** —— 建 `city/{city}/data_hotspots.js`，写
`window.CGO_HOTSPOTS = [{ name: "…", sid: "站ID", kind: "hub" 或 "poi", tag: "副标题", icon: "图标名", exit: "通用接驳口", enterExit: "进站口", leaveExit: "出站口", tone: "somber" }]`
（`kind` 只认 `hub` / `poi` 两组；`sid` 必须是**可规划的地铁站 ID**；接驳口三项全可选，
口编号须在 `data_exits.js` 里存在，不存在则静默不设。`tone` 可选，`"somber"` 表示
惨案 / 侵略罪证类纪念地：poi 头标圆点不取线路色、改用 `--text-light` 中性灰，亮暗主题
各自正确。已打标的五条：沈阳九·一八、大连旅顺博物馆与日俄监狱旧址、长春伪满皇宫博物院、
哈尔滨七三一罪证陈列馆）。不建文件 → 面板不出该区。
参考五城现成写法与收录口径：`city/shenyang/data_hotspots.js`（最全，含接驳口与机场航站楼口）。

---

## 三、持续更新中的模块（供其他城市参考）

上游开发团队的建议是：这类内容**由各城市自行维护、保持非强制**，不进核心引擎的强制字段。
下面这些机制仍在持续增补；如果参与者想为自己的城市做同类内容，**直接参考对应城市的
实现模式即可**，不必从零设计。

| 机制 | 当前状态 | 参考入口 |
| :--- | :--- | :--- |
| **建设进度（信息卡 + 专题图）** | **沈阳 / 大连 / 长春**：信息卡 `line-tab`/**order 40（内容区最末端）**（设施列表风格）、在建线路入口 `order 39`（与建设进度同置内容区最末端）、专题图保留原站名（沈阳另保留呼出线）、不克隆站名；数据只填有来源的站/区间节点，日期找不到留空。沈阳 6/9/10；大连 4 号线一期（17 站，0401 二期暂不纳入）；长春 1 号线南延 / 3 号线南延 / 9 号线一期。其他城市按同一 schema 接入时，先补 `data_construction.js`，再在 `{city}.js` 按 `construction.js → data → 城市配置 → 专题图` 的顺序加载；**不要**复制青岛专题图整文件 | `city/{shenyang,dalian,changchun}/data_construction.js`、`city/{city}/modules/{city}_construction.js`、各城 `{city}.js` 的加载段、`core/shared/construction/` |
| 首末班车时刻渲染 | 四城统一中（沈 / 大 / 长 / 呼），共享层出渲染、城市只写取数与阈值 | `shared/station/timetable-renderer.js`、`city/shenyang/modules/shenyang_service_info.js`、`city/dalian/modules/dalian_timetable.js`、`city/changchun/modules/changchun_service_info.js`、`city/hohhot/modules/hohhot_timetable.js` |
| 车站地图卡片 | 五城统一为同一份引擎（沈 / 大 / 长 / 哈 / 呼） | `shared/station/stacard-engine.js`、各城 `stacard/script.js` |
| 侧栏站名标题归一化 | 四城统一为薄配置（沈 / 大 / 长 / 哈） | `shared/base/station-title.js`、各城 `modules/*_station_title.js` |
| 车站提示卡片 | 共享层出 DOM，城市只写命中判定与文案 | `shared/station/tip-card.js`、`city/shenyang/modules/shenyang_cultural.js` |
| 站名题字 | 沈阳专属，其他城市可选用 | `shared/station/calligraphy.js`、`city/shenyang/modules/shenyang_calligraphy.js` |
| **呼出线随标签进入 active** | 沈阳已接入（换乘站的呼出框 + 引线，标签被选中 / 成为路线起终点时引线一同转红，标签被淡化时引线一同淡出）；其他城市给引线元素打 `data-cgo-callout="<车站 ID>"`、给引线层打 `data-cgo-callout-layer`，并在样式表里写 `cgo-callout-active` 的观感即可接入 | `shared/base/label-active.js`、`city/shenyang/modules/shenyang_map.js`、`city/shenyang/style.css` |
| **规划乘车段的车种切换（特殊功能追加）** | **仅福州**：滨海快线同线快慢车，在乘车段头部给出「普通车 / 大站快车 / 直达快车」药丸，切换后同步站数、用时、途经车站与本段发车时刻。共享层只留一个中立扩展位 `CGO_ROUTE_CONFIG.rideExtrasHtml(line, from, to, stops, minutes)`，**不含任何城市判断** | 城市侧：`city/fuzhou/modules/fuzhou_express_service.js`（实现）、`city/fuzhou/data_express.js`（时刻数据）；共享层：`shared/route/route-panel.js` 的 `rideExtrasHtml()` |
| **有轨车站站名缩字号** | 沈阳、大连、长春已接入（沈阳有轨 5 号线；大连有轨 201 / 202 路；长春有轨 G54 / G55 路）：有轨车站的中英文站名与行高统一缩到基准的 80%，地铁站不变；其他城市在 `{city}.js` 的 `document.write` 列表里加一行 `shared/base/tram-label-scale.js` 即接入，零配置（判定依次取城市 `isTramStation`、`linesData` 中 `HNT` / 「有轨·轻轨」名称 / `tram-*.svg` / 「有轨电车」公司的站序）；比例可用 `window.CGO_TRAM_LABEL_SCALE` 或城市 `tramLabelScale` 覆盖，设 1 即停用 | `shared/base/tram-label-scale.js`、各城 `{city}.js` 引入行 |
| **上一站 / 下一站点击跳转** | 沈阳、大连、长春、哈尔滨、呼和浩特已接入（点上一站 / 下一站的站名即跳到该站详情并停在同一线路页签，站名反查歧义时保持纯文本不可点）；其他城市在 `{city}.js` 的 `document.write` 列表里加一行 `shared/station/adjacent-jump.js` 即接入，无需任何配置 | `shared/station/adjacent-jump.js`、各城 `{city}.js` 引入行 |
| **国铁散点标签（演示态·无接驳强制显示）** | 五城（沈 / 大 / 长 / 哈 / 呼）已接入且**零配置**：**演示播放中** rdot 站无轨交接驳时强制显示站名、接驳后隐藏（对端只要未入场即算未接驳；对端集合读三张换乘登记表：免费 / 付费 / 站外连线）；**非演示态一律按数据原意隐藏**（`hideLabel: true` 的站底图上看不到标签）。国铁站按「晚于本城线网首通才登记」的沿革口径入场（大连北站 2012-12-01、哈尔滨北站 2015-08-17、长春西站 2012-12-01 等） | `shared/base/rdot-label.js`（main.html 在数据区之后全局引入）、`shared/tools/opening-history.js` 的 `syncRdotLabels()` |
| **开通时刻** | 长春已接入（5 号线一期），沈阳、大连为空表待用 | `shared/station/opening-schedule.js`、各城 `data_opening.js` |
| **行程规划** | 沈阳、大连、长春、哈尔滨、呼和浩特、福州已接入：共享层出算法、面板与坐标索引，城市只写 `reader` 取数 + `fareSystems` / `fare` 票价 | `shared/route/route-data.js`、`shared/route/route-planner.js`、`shared/route/route-panel.js`、各城 `{city}.js` 的 `CGO_ROUTE_CONFIG` |
| **贯通运行（线路接续）** | 大连已接入（3 号线支线 ⇄ 13 号线在九里接续跑同一趟车，两侧都贯通）；苏州已接入（有轨 2 / 5 号线在航船浜，用 `toward` 限定只在往苏州新区火车站方向贯通）；其他城市按同一份 `lineLinks` 声明即可接入 | `shared/station/line-link.js`、`shared/route/route-planner.js` 的 `leadsTo`、`city/dalian/dalian.js` 与 `city/suzhou/suzhou.js` 的 `lineLinks` |
| **车站设施 / 出入口** | 沈阳已接入（设施，含官网层级图；出入口独立页签，144 站 / 516 条，数据来自高德 Web 服务 API，**每条出口带所属线路与出口描述**（`desc` 已按维基「出口指示」覆盖——含 2026-10-08 补做的 3 号线全线，维基未给的口以「相对所属线路站厅的方位 + 口」填空，如「西北口」；高德逆地理的路口方位整体迁到 `geoDesc`，只留档不渲染；周边地标按维基「建议前往的目的地」补入）；位置在出入口的扶梯 / 电梯已按 `exit-vertical.js` 搬到出口下——460 个「车站-出口」、843 条，设施板块不再重复罗列）；大连已接入（设施 + 出入口独立页签，100 站 / 278 条，同步接入该搬迁——68 个出口、69 条）；长春已接入（设施 + 出入口独立页签，123 站 / 432 条，出口来自高德；出口下已按 `exit-vertical.js` 挂上「无障碍电梯 / 升降平台」——77 站 / 95 段，判据为「出口编号开头 / 站外开头」，站内垂直交通留在设施板块）；哈尔滨已接入（出入口独立页签，72 站 / 261 条，出口来自高德；本城未接设施层）；呼和浩特已接入（出入口独立页签，43 站 / 153 条，出口编号与周边目的地来自**中文维基百科**、**无坐标**故分布小地图不给它标点；本城**有**设施层但类型为空表（`types: {}`），只配了官网车站分层图）。其中长春的**设施**部分仍是官方公众号表格图的**人工转录**（125 站）。共享层出渲染、逐条开合与来源标注，城市只写数据全局名与「类型 → 名字 + 图标」映射；出入口页签另需在城市 `stationBoard.tabs` 里声明 `{ id: "<city>-exits", title: "出入口", icon: "gate" }`（`id` 与共享层模块的 `targetTab` 一致），页签只对**非点线**车站渲染（`shouldRender` 用引擎已有的 `relatedLines` 与线路 `isPointOnly` 判定——国铁散站 / 轻铁 / 在建线即便数据里被同名误收也不出页签），官网无出入口数据的城市，可改用地图服务商的 LBS 接口取数（沈阳、长春、哈尔滨都走高德 Web 服务 API），或像长春的**设施**那样人工转录。**数据来源分三类**：大连是「官方接口 → 离线抓取脚本 → 落盘」；沈阳是「高德 Web 服务 API → 离线抓取脚本 → 落盘」（官方无出入口数据；注意多边形搜索存在**单区域结果截断**——实测中心区 365 条只返回 225 条，故中心城区必须改用周边搜索逐站取，脚本已固化这条口径（`fetch_city_exits_around.js` 一律走逐站周边搜索，不再用多边形））；长春是「人工转录 → 生成脚本」（官方无接口、只有表格图，且源图是 2025-04 静态快照不再更新）；多线换乘站的位置段是否合并、以及电梯与升降平台如何归类，都由各城自己的抓取/生成脚本决定（沈阳按「只点出入口」的判据 + 两张人工登记表做共用位置合并；长春按「取值一致 + 已查证的共用站厅/同台换乘站 + 单条人工登记」合并） | 共享层：`shared/station/facilities.js`、`shared/station/exits.js`、`shared/station/exit-vertical.js`；**开发期脚本**（Node，零依赖，不进运行时、也不入版本库，见 `.gitignore`）：`tools/facilities/` 下取**车站设施**的 `fetch_shenyang_facilities.js`、`fetch_dalian_facilities.js`、`gen_changchun_facilities.js`（+ 转录件 `changchun_facilities.transcript.json`）；取**出入口**的 `fetch_city_exits_around.js <city>`（逐站周边搜索，须早于下面两个）；算**方位**的 `fetch_exit_bearings.js <city>`（逆地理编码，产出 `.cache/bearing-<city>.json`）；**总装**的 `build_city_exits.js <city>`；大连另需 `patch_city_exits_bearing.js dalian` —— 它的出口数据来自官网、**没有坐标**，方位只能用高德数据事后按「站名 + 编号」合并进去 |
| **固定侧栏形态（浮岛卡片）** | 六城已接入（沈 / 大 / 长 / 哈 / 呼 / 福）；上游开发团队认可后再决定是否整体迁入 `core/` | `shared/base/sidebar-refit.js`、各城 `{city}.js` 里的引入行 |
| **地图小工具（票价图 / 等时圈 / 多人汇合）** | 东北四市加呼和浩特、福州已接入（六城）：共享层出选站、计算与分层设色（含悬停读数、起点选中光环与各站数值标注；等时圈带「范围」分段控件、范围上限那条等级线与「最近 10 站」列表，汇合图可点第三座车站升级为三点汇合），城市无需新增任何配置（有 `CGO_ROUTE_CONFIG.fare` 即可出票价图） | `shared/tools/map-tools.js`、各城 `{city}.js` 里的引入行 |
| **站外换乘步行时间（逐对）** | 福州已接入：`CGO_ROUTE_CONFIG.walkMinutes` 可传数字（全城统一，默认 6 分钟）或 `{ "起点ID\|终点ID": 分钟 }` 逐对覆盖（水部→闽都 10 分、三叉街（滨海快线）→三叉街 6 分） | `shared/route/route-data.js` 的 `walkOverride`、`city/fuzhou/fuzhou.js` 的 `walkMinutes` |
| **出入口检索（搜索栏 / 规划起终点）** | 沈阳、大连、长春、哈尔滨、呼和浩特已接入（有 `data_exits.js` 即生效，城市零配置）：搜索栏输入**出入口地标**（如「沈鼓集团」「市府恒隆广场」）即可命中车站出入口、点选后自动切到出入口页签并高亮该口；命中项主次对调（地标为主、站名+口为次，图标 `location`）；行程规划起终点可按地标命中口（回显「陵西 B 口 · 沈鼓集团」）或用输入框右侧内嵌下拉指定 / 不指定口，结果标题显示「起点地标 → 终点地标」，步骤区按 `showExitLeg` 规则插 `depart` / `gate` 图标的进站 / 出站条（口编号加粗；**指定了口就出**——条要表达「经 X 口进 / 出站」，是刚需，**即便该口无设施数据也照出**，只是此时说明行不带 `cgo-rt-expandable`；例外只剩起终点为车站本身或车站无出入口数据），出站换乘**拆成两行**——「从 X 口出」与「经 Y 口进站」各自一条 `cgo-rt-leg-line muted`，行内附跨线站厅换乘注记，**该口有设施数据时整行可展开看设施**（复用进/出站条那套 `cgo-rt-expandable` + `cgo-fac-row`；无数据则静默降级为纯文字行）；口朝对侧站最近取（**启用需求时两侧都优先在合规口里选**，无合规口才回退最近口并由 `gateAdviseLine` 给推荐/警示——虚拟换乘也要尽量从满足需求设施的口进出；跨线换乘同样按 `transferAt` 标注并计入总用时），口跨线时按 `transferAt` 标注换乘方式并把分钟计入总用时（`cgo:exit-search-hit`、`cgo:route-endpoint-exit` 两个事件对外广播） | `shared/station/exit-search.js`、各城 `{city}.js` 引入行 |
| **快速前往（静态推荐目的地）** | 沈 / 大 / 长 / 哈 / 呼五城已接入：母产品 /map 同名功能的**静态版**——规划面板尾部「快速前往」区，`交通枢纽 / 名胜景点` 两组切换（复用分段胶囊样式），点选即填入起 / 终点（起点空优先，两头已满覆盖起点），**并把热点名作为地标来源**（`landmark`）——标题「起点地标 → 终点地标」、进 / 出站条与回显口与在输入框里输入出口地标**同一套体验**。**纯静态清单、无热度算法、不消费规划结果**（归属体检口径 = OpenMap 侧）。**接驳出入口**：条目可配 `exit`（通用口）或 `enterExit` / `leaveExit` 分别覆盖「设为起点（进站）/ 终点（出站）」，点选自动带上该口，随后经 `enforceExitCompliance` 按当前需求替换为合规口（需求切换 / 地标 / 菜单 / 快速前往选入口均触发；无合规口保留原口由警示兜底）。**网格自适应**：浮层里 `panel-body` 转 flex 纵列，grid 优先吃剩余空间（内容少自然高、内容多先压缩自滚、保留约一行可见），杜绝面板与网格双滚动条；侧栏形态走 `max-height:250` 兜底。数据约定：`city/{city}/data_hotspots.js` 写 `window.CGO_HOTSPOTS = [{ name, sid, kind: "hub"\|"poi", tag?, icon?, exit?, enterExit?, leaveExit? }]`（`sid` 必须是**可规划的地铁站 ID**；`kind` 只认 `hub` / `poi`）。各城收录（2026-10-09 按「官方交通建议含地铁」补录后）：沈阳 4 枢纽 + 14 景点（含 6 项省市级公共建筑与公园，**含接驳口**：沈阳站 L1/A2、桃仙机场「航站楼」人工补录口等）、大连 3+5、长春 2+6（机场在建不收）、哈尔滨 2+6（机场无地铁不收）、呼和浩特 3+6（白塔机场=白塔站，2026-11-26 正式更名前名「坝堰（机场）」，该条目在 2026-11-26 白塔机场关闭后自动隐藏；将军衙署按本地宝修正为 C2 口；内蒙古博物院 2025-06 迁至呼和浩特东站南侧新馆，按官方开馆交通指引挂 M116 的 F 口（出站向南步行约 800 米），不再挂旧馆旁的 M114）；补录条目均带出处注释，**除 3 个无出口数据的站外全部绑定接驳口**（方位依据不足时取同站合理口兜底并注释；例外=长春长影旧址 0330、净月潭 0351、哈尔滨西 HEBX——`data_exits.js` 无数据，补录后即可配）。无该文件的城市整区隐藏。 | `city/{city}/data_hotspots.js`、`shared/route/route-panel.js`（`syncQuickGo` / `enforceExitCompliance` / `hotExitOf`） |
| **出行需求筛选（携带行李 / 无障碍）** | 沈阳、大连、长春、哈尔滨、呼和浩特已接入（需求定义读各城 `CGO_EXIT_FILTERS`，城市零配置）：「需求」标签 + 三段胶囊控件（`walk` 步行/`luggage`/`vi-stn`，对齐 `cgo-mt-range-opts`、撑满行宽）常驻行程规划**按钮行**（贯穿全程），口菜单按**字段方向**判可用（起点进站 / 终点出站，扶梯方向随站型翻转、高架清单 `elevatedStations`——沈阳 3 号线李达—余良 9 站），可用口排前、不可用划掉、给出「可进站：A、B」清单，**已选口不合规时直接报推荐替代口**，并附站型方向指引；结果侧：进/出站条的需求警示独立成行（warning 图标 + 提示色短句「该口无无障碍电梯 · 推荐 E 口」）、**进/出站条与换乘段的设施统一收进说明行展开区**（`cgo-rt-expandable` 点开见 cgo-fac-row 折叠组，不再平铺长文）、**端点没选口也出推荐条**（`cgo-rt-leg-head` 式，徽标 `login`/`gate`，head 下接设施摘要行并可 `cgo-rt-expandable` 展开逐口设施）、**换乘段列设施明细**（`stationFacilityRows`，含站台层、只留换乘/乘车相关段、多线段带线路名前缀，cgo-fac-row 折叠行**收进换乘主行的展开区**）、**结果标题栏点亮需求徽记**（luggage / vi-stn，`color: inherit` 跟随标题文字色，浮层与侧栏同款）、换乘走需求变体 `transferAt[站].needs[需求ID]`（`mode` 覆盖文案、`note` 设施位置提醒、`minutes` 差值计入总用时——**沈阳 15 座换乘站已按主理人现场口径转译填充**，其他城市未配自然降级）；地图徽标高亮 / 淡出走 `cgo:route-exit-filter` 事件复用 `applyFilter`（`shared/route/route-panel.js`、`shared/station/exits.js`，合规判定唯一真源 `CGoExits.exitFacilities`） | `shared/route/route-panel.js`、`shared/station/exits.js`、各城 `CGO_EXIT_FILTERS` 与 `elevatedStations`、`city/shenyang/shenyang.js` 的 `transferAt.*.needs` |
| **出入口换乘时间的计入口径** | 六城共用：**只要选了出入口就计入**总用时（`gateOverhead` 只看 `fromExit` / `toExit`，不再要求「这个口是地标命中的」），与步骤区那行「经〈方式〉前往〈线路名〉站厅 · 约 N 分钟」严格同源 —— 早先多挂了一个 `&& …Landmark`，而手动挑口会清掉地标来源，于是出现「步骤里写了约 1 分钟、总用时却没加」。站外换乘的**进站侧方向相反**（口所属线 → 下一程乘车线），显示与总用时都走 `entryGateSpec`（出站侧才是 `exitGateSpec`），否则有向换乘时间配置下会颠倒说明与用时。选最近口时另校验经纬度**两个分量**，缺项不再悄悄拿 (0,0) 当参照 | `shared/route/route-panel.js` 的 `gateOverhead` / `nearestExitToward` / `renderLegs` |
| **站距「约X米」经纬度优先** | 沈阳、大连、长春已接入：`distances` 为 `"?"` / `"??"` 的区段，面板里的「约X米」**有经纬度就地改写为球面距离**（自建 `amap_data.json` 站名扁平索引，与核心 LBS 同源同语义）；同城同名多站先按「与当前站同线且站序相邻」收窄、仍歧义不改，球面值与画布现值之比超出 [0.5, 2] 窗口也不改（防「同名异位站」被拉爆，如沈阳有轨 / 地铁两个「杨官」）；缺经纬度原样保留核心画布值 | `shared/base/geo-estimate.js`、各城 `{city}.js` 引入行 |
| **规划优先级只有三种** | 内核 `OBJECTIVES` 为 **时间最快 / 最少换乘 / 票价最低**，**没有「距离最短」**（该目标已整体移除，所有城市一致；原先的按城市开关 `disabledObjectives` 机制已一并删除）。理由：乘客更关心少换乘与时间短，且最短距离常反而更耗时。里程仍保留在结果字段、等时圈口径与按段计价结算里，只是不再作为寻路目标 | `shared/route/route-planner.js` 的 `OBJECTIVES`、`extremes()` |
| **官方票价表优先** | 福州已接入：票价**只取自官网抓取的站间票价表**（`city/fuzhou/data_official_fare.js`，10302 组），计算式已删除，查不到的组合返回 `null`（内核按「票价未知」处理）。理由：计价站距与土建站距不同源，用站距套费率必然在档位分界附近错档 | `city/fuzhou/fuzhou.js` 的 `CGO_ROUTE_CONFIG.fare`、`city/fuzhou/tools/fuzhou_check.js`（抓取步骤写在文件头） |
| **站内换乘方式与用时** | 福州、沈阳已接入：城市用 `CGO_ROUTE_CONFIG.transferAt` 逐站声明换乘方式（同台 / 节点 / 站厅 / 通道换乘）与用时；`pairs` 可按线路对进一步区分（帝封江：4/5 号线按方向区分同台 / 站厅，换滨海快线一律通道 5 分），键也可写成**有向**的 `"线路A>线路B"`（从 A 线换到 B 线、优先于无向键命中），用于「同一线对两个乘车方向方式不同」的站体结构差异（沈阳青年大街：1 号线换 2 号线站台层楼梯直上 1 分、2 号线换 1 号线经站厅通道 3 分）；同台方向对用 `sameDir`（如 `"M1+M5-"`）**显式点明**，其值可以是数字（只改时长）或 `{ mode, minutes }`（方式与时长一起改），几何判定（`sameDirMinutes`）仅作兜底 —— 实测中帝封江的几何同向对与现场站台并不一致；在 `pairs` 里再给 `sameDir` 还能让**同一线对的不同方向用不同换乘方式**（帝封江 4/5 号线：一对方向同台 1 分、另一方向站厅 2 分，未命中的方向取该 `pairs` 自己的 `mode` / `minutes`）。换乘方式会随结果步骤显示在行程规划面板上，行程含换乘时末尾附一条「换乘时间因步行速度和车站人流量不同，仅供参考」；未配置的城市行为与不加完全一致 | `shared/route/route-data.js` 的 `makeTransferLookup` / `resolveSameDir` / `directedPairKey`、`city/fuzhou/fuzhou.js` 与 `city/shenyang/shenyang.js` 的 `transferAt` |
| **线网发展史动态演示** | **沈阳**（14 条沿革 · 6 条线路 · 覆盖 145 座车站，含 11 段区段开通 / 2 站补开 / 1 站更名）与**福州**（10 个事件 / 11 个开通操作 · 6 条线路 · 106 座车站 · 150.3 km，2016-05-18 至 2026-12-01，含暂缓开通的壶井 / 莲花 / 滨海西）已接入；放映时底图线网由本模块接管，从空白画布跟着画笔逐段画出，**范围即沿革数据**——未登记开通记录的线路（有轨、已停运等）不出现；另可把选定起止事件的区间**导出为 1280×720@30fps 的 MP4**（WebCodecs `VideoEncoder` + 按需注入的 mp4-muxer，与播放共用同一条时间轴与取景）；其他城市只需补一份 `data_opening_history.js`（写端点即可，区段由站序自动切）并在 `{city}.js` 引入 `shared/tools/opening-history.js`，工具入口即在「地图小工具」列表中出现；对应的自检断言会自动开始校验该城数据 | `shared/tools/opening-history.js`、`city/shenyang/data_opening_history.js`、`editor/tests/selfcheck.js` 的「开通沿革时间线」一节 |


---

## 四、开通时刻（opening-schedule.js）

### 4.1 解决什么问题

城市的在建区段与车站往往**已经确定了开通时刻**（如「5 号线一期工程 9 月 28 日 7 时 58 分
开通初期运营」）。使用这个机制后：

- 维护者**提前把开通后的数据写好**，开通前界面依旧如实呈现「未开通」，不会抢跑；
- 到了开通时刻，车站站型、换乘关系与区段虚实**自动切换**，不需要卡点手工改数据；
- 上游不建议把开通时间做成强制字段，因此这里是**可选能力**：不写 `data_opening.js`
  或时刻表为空数组的城市，整条链路不产生任何影响。

### 4.2 数据格式

各城新增 `city/{city}/data_opening.js`，登记一个 `CGO_OPENING_SCHEDULE` 数组：

```js
const CGO_OPENING_SCHEDULE = [
    {
        id: "CCM05-phase1",              // 条目标识，仅用于阅读与日志
        lineId: "CCM05",                 // 线路 ID：用于取该线站序、匹配未开通区段
        name: "5号线一期工程",            // 展示名，出现在车站面板底部的倒计时里
        opensAt: "2026-09-28T07:58+08:00", // 开通时刻，精确到分，必须带时区偏移量
        opensAs: "dot",                  // 未开通车站开通后的站型，默认 "dot"
        mergedAs: "tsf",                 // 被并入的既有站升级后的站型，默认 "tsf"
        merge: {                         // 未开通站 → 既有站的合并映射（可选）
            "0127-1": "0127"
        },
        holdStations: ["0508"],          // 暂缓开通的车站 ID：所在区段开通时仍保持未开通（可选）
        notOpenLines: ["CCM05"]          // 需要撤销的 data_notopen.js 条目标识（可选），按条目的 id 或 lineId 匹配
    }
];
```

字段全部可选，只写 `lineId` + `opensAt` + `name` 也能工作（此时该线所有未开通车站
统一转为 `dot`，区段虚线保留）。

> **分段开通**：同一条线分阶段开通时，给 `data_notopen.js` 的每个未开通段写唯一 `id`
> （如 `CCM01-south-phase1` / `CCM01-south-phase2`），`notOpenLines` 写该 id 即可只撤销
> 对应区段；写 `lineId` 仍会一次撤销该线全部未开通段。站点侧配合 `stationIds` 限定本次
> 转为开通态的站。（例：长春 1 号线南延先期段 2026-12-21 开通 0135→0139，0140/0141 保留未开通）

### 4.3 行为

| 时点 | 车站 | 区段 | 界面 |
| :--- | :--- | :--- | :--- |
| 开通时刻**之前** | 保持 `type: "no"`；数据里若已写成开通态，会被临时压回 `no` | `data_notopen.js` 的虚线保留 | 车站面板底部显示「该车站将于 9月28日 07:58 开通运营」，其下为「距开通还有 [XX]天 [XX]时 [XX]分 [XX]秒」（数字方块黑底白字），按秒刷新 |
| 开通时刻**之后** | 转为 `opensAs`（默认 `dot`）；`merge` 中的站并入既有站，既有站升级为 `mergedAs`（默认 `tsf`） | 撤销 `notOpenLines` 指定的虚线条目 | footer 恢复为常规外链按钮，车站检索与信息板恢复正常状态 |
| 页面正开着跨过时刻 | — | — | 定时器在时刻后 2 秒触发整页刷新，重新加载即为开通态 |

> **整线开通、个别站暂缓**：用 `holdStations` 列出暂缓开通的车站 ID。它们不随该条目转正，
> 也不显示倒计时——因为条目上的时刻指向的是所在区段而非该站自己，显示出来会误导；
> footer 因此回落为引擎原有的「该车站目前尚未运营」。待拿到该站的明确开通时刻后，
> 再单独登记一条 `stationIds` 指向它的条目即可。
> 实例：长春 5 号线一期 2026-09-28 开通初期运营时，长影旧址博物馆站暂缓开通。

> **换乘侧站：合并还是独立？** 关键看两站站厅是否连通——同一付费区内的换乘站写进
> `merge`（开通后合并为换乘站，如长春人民广场 `0127-1 → 0127`）；
> 若站厅互不连通、需出站另行购票（付费出站换乘），则**不要**写进 `merge`，
> 让它在开通后保留为独立车站，换乘关系登记到城市自己的 `data_virtual_transfers.js`。
> 实例：长春东大桥，3 号线与 5 号线为付费出站换乘，两站在图上是分开的两个点。

### 4.4 时区约定

`opensAt` 必须写成**带时区偏移量的 ISO 8601**（`2026-09-28T07:58+08:00`）。
省略偏移量的写法会被浏览器按访问者本地时区解释，跨时区访问就会整体偏移，
因此解析函数会直接拒绝这类值并在控制台给出提示。
显示时统一按 `Asia/Shanghai` 格式化，无需引入任何时区库。

### 4.5 换乘侧站的合并

「A 线已开通、B 线未开通」的换乘位置，长春的现有画法是**两个独立站点**：
已开通侧一个 `dot`，未开通侧一个 `type: "no"`，**不设虚拟换乘关系**。

开通后这两个站合并为一座换乘站：线路站序里对该站的引用整体改指到既有站
（`0127-1` → `0127`），未开通侧的车站条目被移除，既有站升级为 `tsf`。
合并动作由 `merge` 显式声明，不做命名约定推导——避免新城市沿用别的命名习惯时误合并。

> 与 [docs/NOT_OPEN_AND_QUASI_TRANSFER.md](../../../docs/NOT_OPEN_AND_QUASI_TRANSFER.md)
> 的关系：该文是「**部分**线路未开通的换乘站该怎么画」的设计结论，讨论的是过渡期表现；
> 本机制解决的是「到了开通时刻该变成什么」的时序问题，两者互补、不冲突。

### 4.6 加载与调用链

```
各城 {city}.js
  └─ loadStationBoardModules()
       ├─ document.write shared/station/opening-schedule.js   ← 暴露 window.CGoOpening、按需注入倒计时样式
       └─ document.write {city}/data_opening.js       ← 定义全局 CGO_OPENING_SCHEDULE
                          ↓
core/script.js 模块顶层
  └─ applyOpeningSchedule()   ← 通用可选钩子，把 CGO_OPENING_SCHEDULE 交给 CGoOpening.applySchedule()
       ↓                        必须早于 init()（渲染）与 DOMContentLoaded（notice.js 推送通知）
core/script.js init()
  └─ processData()            ← 派生出的站型与经停线路取自转换后的数据
```

`core/script.js` 里只有一处通用入口，不含任何城市业务；未接入该能力的城市
（无 `window.CGoOpening` 或未声明 `CGO_OPENING_SCHEDULE`）整段直接跳过。

面板渲染时，未开通车站（`type: "no"`）的 footer 由内置模块 `footer-actions` 向本层取内容：

```
用户点击未开通车站 → StationBoard 渲染面板
  ├─ footer-actions.render()    → CGoOpening.renderPendingNotice(station)
  │                                 有登记：开通日期文案 + 倒计时
  │                                 无登记：回落到引擎原有的「该车站目前尚未运营」
  └─ footer-actions.onMounted() → CGoOpening.mountPendingNotice(container)
                                    启动秒级刷新；换站 / 关面板后节点断开时自动退场
```

### 4.7 调试与自查

浏览器里验证三种状态不必改城市数据——URL 上挂 `openingTest` 参数即可把全部条目的
开通时刻临时覆盖掉，刷新页面或去掉参数即恢复（仅带参数时生效，正常访问零影响）：

| 要验证的状态 | 访问参数 |
| :--- | :--- |
| 开通后状态 | `?openingTest=-1d`（一天前就已开通）；也可写绝对时刻 `?openingTest=2020-01-01T00:00+08:00` |
| 开通前状态 | `?openingTest=1d`（一天后才开通），可看到开通日期与倒计时 |
| 跨过开通时刻自动刷新 | `?openingTest=2m`，打开未开通车站的面板停留两分钟，到点应自动整页刷新并转为开通态 |

参数既接受相对偏移（`30s` / `2m` / `1h` / `1d`，前置 `-` 表示过去），也接受带时区偏移量的绝对时刻。
正向偏移建议直接写 `2m` 而不要写 `+2m`——query string 里的 `+` 会被 form-urlencoded 规则解码成空格
（代码已做 trim 兼容，但无符号写法最稳）。

> 该调试入口有**两道门槛**：URL 带 `openingTest`，且当前访问来源是本地 / 内网
> （`localhost`、`::1`、`*.local`、`127.x`、`10.x`、`192.168.x`、`172.16–31.x`）。
> 线上访客即便照文档拼出参数也不会生效，控制台会给出提示。

### 4.8 新开通线路的一次性通知

开通时刻已过、且仍在推送窗口内（默认**开通后 30 天**）的条目，会在访客打开该城市地图时
推送一条一次性通知（分类 `ops` 运营信息），并同步出现在「帮助与关于」的公告列表里。

- 由本层 `getOpenNotices()` 产出，`core/notice.js` 在推送前合并进自己的 `items`；
- **一次性**复用 notice 的已读记录（`localStorage: nal_notice_read_ids`），id 形如
  `opening-{cityId}-{lineId}-{开通时刻毫秒}`：改一次开通时刻就是一条新通知，改回来又算未读。
  带城市前缀是因为已读记录全局只有一份，避免两城撞 lineId 时互相吃掉通知；
- 文案默认「{name} 已于 X月X日 XX:XX 开通运营」，城市可用 `noticeSummary` / `noticeDetail` 覆盖；
- 卡片的强调色（左侧竖条与分类标题文字）取该线路的标志色，与图上那条线对得上；
  线路没有 `color` 时回落到分类色（`ops` 的橙色）；
- 用 `noticeWindowDays` 可单独调整该条目的窗口天数（例如临时线路只想提示一周）；
- 带调试参数（`openingTest`）时通知照常展示，但**不写已读记录**，退出调试后正式访问仍会推一次。

改动本机制后，建议至少确认这几件事：

1. **开通前**：目标车站仍是 `no`、`NOT_OPEN_LINES` 条目仍在，footer 显示开通日期且倒计时逐秒跳动（换站后旧定时器已停止）；
2. **开通前 1 分钟**：状态不变，不能提前切换；
3. **开通后 1 分钟**：车站站型已变、`merge` 源站已并入、区段虚线已撤销；
4. **空时刻表的城市**：数据、渲染与面板均无任何变化；
5. `sw.js` 的 `CACHE_NAME` 与各页面 `?v=` 版本串已递增（见第五节）。

---

## 五、改动本目录的约定

1. **必须递增缓存版本**：任何新增文件或逻辑修改，都要同步递增 `sw.js` 的 `CACHE_NAME`，
   并把新文件登记进 `ASSETS_TO_CACHE`；页面直接引用的脚本还要递增对应页面的 `?v=` 版本串，
   否则普通刷新可能仍命中浏览器自身缓存（项目铁律）。
2. **保持解耦**：本目录不得引用具体城市的站名、线路 ID 或私有数据；
   城市侧通过配置文件或 `{city}.js` 里的薄配置接入。
3. **同步文档**：新增共享能力后，在本文件第二节与第三节各补一行，让后来者能直接找到入口。
4. **自维护能力统一 `cgo` 前缀**：本目录新增的对外接口、全局变量、CSS 类名与 `data-*` 属性
   一律带 `cgo` / `CGo` 前缀，例如 `window.CGoOpening`、`CGO_OPENING_SCHEDULE`、
   `.cgo-opening-pending`、`data-cgo-unit`，事件走 `cgo:` 命名空间
   （如 `cgo:opening-schedule-ready`）。这样既便于检索归属，也避免与后续新增的同名标识符冲突。

   > ⚠️ **前缀不代表官方归属**：`cgo` 是本项目统一的命名空间，上游核心同样在用
   > （`window.CGoPathGeometry`、`window.CGoStationIcons`、`CGO_ASSET_VERSION`、`cgo-icon`），
   > 因此带该前缀**并不表示**某项能力已被上游收录或获得背书。判断一个能力属于核心还是
   > 各城自维护，看它的**位置**：`core/` 为上游核心；`city/{city}/shared/`、各城 `modules/`
   > 与 `data_*.js` 为自维护内容（第三节即其清单）。

### 移动面板的通用手势

车站详情和行程规划浮层共用 `core/mobile-sheet.js` 的 `CGoMobileSheet.attach`。
`main.html` 先加载控制器，城市只提供档位与落定回调。拖动与弹簧动画只更新
`transform`，内容高度和底部占位在落档后更新；正文保留原生惯性及边界回弹，
半屏上推展开、正文到顶下拉收起，横向手势仍交给内容。
移动底栏会临时移到面板外；需要更新底栏的模块应同时检查
`panel._cgoSheetFooter`，重建面板前调用返回的清理函数。

## 六、固定侧栏布局模型（单一真源）

> 桌面端固定侧栏（`body.legend-pinned`）的「谁展开、谁让位、高度怎么分」此前散在**三套互不
> 商量的机制**里——核心 `dockStationPanel`、`route-panel.js` 的 `bindExclusiveSections`、
> `sidebar-refit.js` 的 `refitExpandedSection`。三者都在写 `.collapsed`、又都靠观察器猜对方
> 意图，规则是隐式的，越加补丁越乱。本节把它收敛成**一条显式规则**，本节之外的代码一律不得
> 再自行写 `.collapsed`。

### 6.1 区块分类与顺序

| 类别 | 区块 | 顺序 | 参与「单展开」 | 标题栏控件 |
| :--- | :--- | :--- | :--- | :--- |
| 矮块 | 搜索（`#section-search`） | 1 | 否 | 展开 / 收缩 |
| 主块 | 规划行程（`#cgo-route-card`） | 2 | 是 | 展开 / 收缩 |
| 主块 | 图例（`#section-legend-tree`） | 3 | 是 | 展开 / 收缩 |
| 主块 | 路线结果（`#cgo-route-result`） | 4 | 是 | 展开 / 收缩 + 关闭（清空结果） |
| 主块 | 地图小工具（`#cgo-map-tools-section`） | 5 | 是 | 关闭（收起工具） |
| 临时块 | 车站窗口（`.station-history-section` ×N） | 动态区 | 是 | 展开 / 收缩 + 关闭（= 从历史移除该站） |

- **矮块**：矮且独立，可与任何区块共存、不参与互斥。
- **主块**：常驻入口，只切换展开 / 折叠；除结果与工具外不提供「关闭」。
- **临时块**：由 `window.STATION_HISTORY` 决定存在性，可被用户显式关闭。
- **标题栏控件**：**所有**区块的标题栏右侧都有一枚展开/收缩按钮（展开态显示 `zoom-out`、折叠态显示
  `zoom-in`，与地图缩放条同一套图标；核心那枚只作指示的 `.section-arrow` 统一隐藏）；车站窗口
  另有一枚关闭按钮，关闭 = 移出 `STATION_HISTORY` 并走核心退场动画。
  ⚠️ 关闭前必须把停靠在区块里的 `#info-panel` 挪回 `body`：核心的 `resetMapState()` 在固定侧栏下
  **不会**收回面板，直接删节点会把面板一起删掉，此后点任何车站都再也弹不出详情。

### 6.2 唯一规则

```
展开任一「主块 / 临时块」→ 折叠其余所有「主块 / 临时块」
```

即「同一时刻至多一个占高区块展开」。**这条规则只在 `sidebar-refit.js` 第 5 节实现一处**
（`CGoSidebarRefit.collapseOthers(keepId)`，`keepId` ∈ plan / legend / result / station），
其它模块只报「谁胜出」：

- `sidebar-refit.js` 自带登记**图例**与**临时块**（车站窗口）；
- `route-panel.js` 运行期**懒登记** plan / result —— 登的是**收起函数**而不是类名：这两块在
  浮层 / 侧栏两种形态下收起写法不同（浮层要摘 `show` 并出栈、规划还要同步 `planExpanded` 真源），
  那份知识只在 owner 手里。懒登记是因为该模块必须早于 `sidebar-refit.js` 加载（见 6.5 的加载顺序）。

「搜索」是矮块、不参与单展开；唯一例外是**规划行程与搜索互斥**——`keepId` 为 `plan` 时顺带收起它。

> 仍未收敛的两处（刻意的例外，改动前先读它们的注释）：
> 1. `route-panel.js` 的互斥观察器仍负责**裁定**（判「本轮刚展开的是谁」、识别核心自动停靠的车站详情），
>    但它已不再自己折叠别人，只调 `collapseOthers`；
> 2. `sidebar-refit.js` 的 `collapseOtherExpandedSections()` 是高度兜底的第一步，服务于
>    「规划区块尚未创建、互斥观察器还没绑上」的那段时间，故保留其独立实现。

### 6.3 高度分配

- 纵向 flex 骨架由**核心** `css/style.css` 定：`#section-search` / `#section-legend-tree`
  `flex-shrink:0`；`#sidebar-dynamic-content { flex:1; min-height:0 }`、
  `.station-history-section:not(.collapsed) { flex:1; min-height:0 }`。
  规划 / 结果两块在侧栏形态下的 `flex` 规则见 `route-panel.css`。
- **展开的那个独占剩余高度**，其余不参与分配。内容放不下时**内容区自己滚动**。
- **统一上限**：`#legend-content` 的直接子区块（图例 / 规划行程）的内容区有统一最大高度
  `--cgo-sb-sec-max`（默认约侧栏可用高度的 60%），超出即自滚——**任何一块都不得把侧栏撑溢**
  （否则展开的规划行程会把下面的图例与车站窗口顶到视口外，而侧栏不可滚）。搜索是矮块、豁免；
  动态区里的车站窗口与结果由核心 flex 模型分配高度（展开者吃剩余、`min-height:0` 自滚），本就不溢出。
- **规划行程卡片的滚动归属**：卡片正文是 `.panel-body`、底栏 `.panel-footer` 是它的**兄弟**（都在
  `.cgo-rt-section-body` 里）。故外层 `.cgo-rt-section-body` 只定高不滚（`overflow: hidden`），
  滚动交给内层 `.panel-body`（`flex: 1 1 auto; min-height: 0; overflow-y: auto`）——**底栏于是天然
  固定在卡片底部**（不必 sticky；sticky 在带内边距的滚动容器里会从两侧露出缝隙）。
  另：「快速前往」的 `.cgo-rt-quickgo-grid` 在侧栏里**取消自带的限高自滚**，交给外层 `.panel-body` 一层滚。
- **动态区只允许一层滚动**：`#sidebar-dynamic-content` 本身**不滚**（`overflow: visible`）；展开的车站窗口 /
  结果块由核心的 `flex: 1; min-height: 0` 限制在动态区高度内，内容在**窗口内部**滚——这就是唯一那层滚动。
  ⚠️ 两条禁止（都实测踩过）：**不要**给动态区加 `overflow-y: auto`（会叠出第二层滚动，出现「窗口高上千像素、
  只能靠外层滚」的错位）；**不要**给展开窗口加 `min-height`（高度恒 ≥ 下限会让 `refitExpandedSection()` 的
  「已够高就到此为止」永远成立，**把高度清退彻底架空**）。
  窗口堆不下时由清退兜底：展开窗口不足 22em 就从**最旧**的折叠窗口开始清（沿用核心退场动画并同步
  移除 `window.STATION_HISTORY`）；关窗口另有标题栏的「关闭」按钮。

### 6.4 地图小工具的侧栏形态

列表与结果小窗是**同一区块的两个层级**（列表 → 选工具 → 结果，带返回），与浮动形态共享同一套
内容构建；固定侧栏下渲染成 `#cgo-map-tools-section`，**紧贴搜索栏下方**（与规划区块约定死顺序
**搜索 → 工具 → 规划**，见 `mountPlanSection` 的注释——两个都往「搜索之后」挤会互相顶），
并**撤销** `data-cgo-inset="right bottom"`（侧栏已由 `--cgo-sb-column` 让出画布）；非固定形态维持右下浮层。

实现要点（`map-tools.js`）：

- **面板元素不搬进侧栏 DOM 树**：它们仍按需创建在 `document.body`，只是被 `appendChild` 进区块的
  `.section-body`，由 `.cgo-mt-in-section` 把外壳从「贴右下浮层」复位成区块内的普通容器。
  侧栏形态下**没有层级条**：标题直接写进区块的 `.section-title-text`，面板只留正文。
- **单独展开也要有初始内容**：从标题栏展开（而非从菜单 / 面板按钮进来）时也要显示工具列表，
  故 `watchSectionExpand()` 盯区块的 class，展开且没有任何一层在显示时补一次 `openTools()`。
- **返回是一枚操作行按钮**：结果层的「返回工具列表」做成 `.cgo-mt-quick`，注入到各工具自己的
  操作行 `.cgo-mt-actions` 首位（操作行是渲染正文时才生成的，故 `watchResultActions()` 盯子树补挂）。
- **区块自愈**：核心重渲 `#legend-content` 会把区块（连同其中的面板）一起清掉，故 `watchSidebarContent()`
  盯住容器：缺了就补挂并保持贴在搜索栏下方，同时 `closePanel()` 给当时正开着的工具收尾。
- **接进单展开规则**：区块声明 `data-cgo-high-id="tools"` 并 `registerHighSection("tools", collapseToolsSection)`；
  sidebar-refit 的标题栏开关遇到该声明时**展开走 `collapseOthers("tools")`**、收起直接收，并摘掉核心注入的
  纯 toggle（否则从标题栏展开时别人不让位）。
- 关闭语义 = **收起区块 + 关掉工具**（画布叠加一并清），对应 6.1 里的「关闭（收起工具）」。

### 6.5 新增侧栏区块时必须遵守

1. **重建即重挂**：核心每次 `renderLegend()` 都会重写 `#legend-content` 的 `innerHTML`，
   `#sidebar-dynamic-content` 随之换成新节点 —— 一律按**元素身份**判断是否已挂（`route-panel.js`
   的 `livePanel`、`sidebar-refit.js` 的 `historyContainer` 都是这么做的）。
2. **必须 `takeOverHeader`**：核心给所有 `.panel-section:not(.station-history-section)` 注入了
   折叠 `onclick`，自定义区块挂载后要把它摘掉，否则两套折叠语义互相抵消。
3. **纳入快照**：侧栏收起 / 重开时核心会强制清掉非历史区块的 `collapsed`，自定义区块要一并
   纳入 `route-panel.js` 的 `snapshotSidebarSections` / `restoreSidebarSections`。
4. **别自行写 `.collapsed`**：只发意图给 6.2 的状态机，否则又回到"三套机制互猜"的老路。
