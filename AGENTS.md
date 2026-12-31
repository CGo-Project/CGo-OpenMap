# AGENTS.md - CGo OpenMap AI Agent 快速上手指南

> **适用对象**：各类 AI Coding Agent（包括 DeepSeek-V3/R1 驱动的 Agent、Antigravity、Claude Code、Cursor、Cline、Roo Code 等）。
> **核心目标**：帮助 AI Agent 快速理解项目架构、遵循设计原则、高效准确地执行城市移植、线路/站点增改、样式定制及 Bug 修复任务。

---

## 1. 项目概述与技术栈

**CGo OpenMap** 是一款现代、轻量、高扩展性的开源城市轨道交通交互线路图引擎。

- **核心技术栈**：
  - **结构与渲染**：HTML5 + 原生 SVG 矢量渲染 + CSS3（基于 CSS 变量驱动的主题系统）
  - **核心逻辑**：纯原生 JavaScript (ES6+)，**零前端构建工具与打包依赖**（无需 Vite/Webpack/Node.js 构建步骤）
  - **组件体系**：原生 Web Components (`core/cgo-ui.js`，包含 `<cgo-icon>` 等自定义元素)
  - **离线与 PWA**：原生 Service Worker (`sw.js`) 与 `manifest.json`
- **运行方式**：纯静态 Web 资源，通过任意静态 HTTP 服务器（如 VS Code Live Server、`npx serve .`、`python3 -m http.server`）即可直接在浏览器中运行。

---

## 2. 核心架构最高铁律与开发大前提（严禁违反）

### 🚨 重要大前提（最高原则）：项目所有内容必须为纯前端，禁止使用任何其他（如 Node.js / PM2 / React 等）技术
> **⚠️ 核心技术底线**：本项目所有内容**必须且只能为纯前端静态实现**！**严禁使用任何其他技术栈**（包括但不限于 Node.js 服务端应用、PM2 进程守护/管理、Express/Koa 服务端框架、React、Vue、Angular、Svelte 重型框架及 Vite、Webpack 构建打包工具）。
>
> 1. **纯前端绝对纯粹性**：所有界面、核心引擎、城市数据、车站信息板模块、排版算法及交互脚本，必须且只能基于原生 Web 标准构建（原生 HTML5 + 原生 SVG + CSS3 + Vanilla JS + 原生 Web Components），不包含任何服务端代码与编译器。
> 2. **严禁引入 Node.js 服务端与 PM2 守护**：严禁在项目中编写 Node.js 后端应用服务、严禁使用 PM2 进行进程守护与常驻进程管理（如编写 `ecosystem.config.js`、启后台守护进程等）、严禁依赖任何持久化后台接口或中间件服务。所有数据获取与渲染均在客户端静态进行。
> 3. **严禁引入 React / Vue 等重型框架与打包编译器**：严禁引入 React、Vue、Angular、Svelte、Next.js、Nuxt 等现代重型前端框架；严禁引入 Vite、Webpack、Rollup、Parcel、Babel 等打包编译工具。所有代码必须能够无需编译在现代浏览器中直接执行。
> 4. **100% 纯静态开箱即用**：项目必须能够在任意纯静态托管环境（如 GitHub Pages、Cloudflare Pages、Nginx 纯静态目录、甚至是本地轻量静态 HTTP 服务）中 100% 完整运行。
>
> 📌 **唯一破例例外场景**：
> - **允许破例**：**如果有监控车站运营状态、监控目标网页变化等特殊后台巡检或服务情况，可以破例**使用 Node.js、PM2 进程守护或轻量脚本进行后台监控与维护；
> - **严禁破例（绝对红线）**：**除监控车站、监控网页等监控场景外，其他所有主要地图功能（包括核心渲染引擎、SVG 矢量绘制、视口缩放平移、全网车站检索、车站信息板各模块、样式系统与城市线网业务数据层等）一律严格禁止破例**，必须且只能为纯原生前端静态实现！

### 🚨 铁律一：核心引擎与城市业务数据彻底解耦
1. **`core/` 目录为多城市通用引擎**：
   - 负责 SVG 绘制、视口缩放漫游、手势处理、全局搜索、图例调度、主题切换、图卡弹窗等通用交互。
   - **严禁**在 `core/` 下的任何脚本中硬编码特定城市的车站 ID（如 `M101`）、特定线路名称（如 `1号线`）、特定颜色或特定城市的私有业务逻辑。
2. **`city/` 目录为城市业务数据层**：
   - 所有特定城市（如北京 `city/beijing/`、沈阳 `city/shenyang/`、青岛 `city/qingdao/`、合肥 `city/hefei/`、上海 `city/shanghai/` 等）的车站坐标、线路走向、站距、图例结构、时刻表，**必须且只能**存放在 `city/{city_id}/` 目录下。
   - 所有新城市必须通过 `city/data.js` 的 `CITY_REGISTRY` 进行注册。

### 🚨 铁律二：零重型依赖与单文件纯粹性
- 贯彻项目**纯前端**重要大前提：除**监控车站、监控网页等特殊场景允许破例**外，**其他所有主要地图功能一律严格禁止破例**，严禁引入 Node.js 服务端服务、PM2 进程管理、React/Vue 等重型框架或需要额外编译器的依赖包。
- 新增功能需遵循原生 Web 标准（Vanilla JS, Web Components, Standard DOM/SVG APIs），确保任意静态环境即开即用。

### 🚨 铁律三：严禁破坏暗色/亮色主题与多端适配
- 所有颜色必须优先使用 `css/cgo_clr.css` 和 `css/style.css` 中定义的 CSS 变量（如 `var(--theme-bg)`, `var(--text-color)` 等）。
- 任何 UI 变更必须同时适配桌面端（鼠标滚轮、悬浮、拖拽）与移动触控端（多点手势捏合缩放、触控拖拽）。

### 🚨 铁律四：代码或数据修改必须同步更新 Service Worker 与版本号
- 本项目基于原生 Service Worker（`sw.js`）实现离线预缓存与性能加速。
- **任何新增文件、修改车站/线路数据或核心引擎逻辑后，必须同步更新 `sw.js` 中的 `CACHE_NAME` 缓存版本号**（新增文件还须同步登记至 `ASSETS_TO_CACHE` 数组），**否则更改将无法生效**。
- **版本号格式铁律（严禁省略或格式不匹配）**：
  `sw.js` 中的 `const CACHE_NAME = 'cgo-openmap-v{yymmdd.hhmmss}'` 以及全站所有静态资源引用和动态脚本加载所带的 `?v={yymmdd.hhmmss}`（含 `var v` 与 `const version` 变量），**格式必须严格为 `yymmdd.hhmmss`，共 12 位纯数字带一个小数点**（前 6 位为年月日，后 6 位为时分秒，如 `261022.223300`）。**禁止省略秒数（如 4 位时分）、禁止非标准格式或位数缺失，全站版本串必须保持 100% 绝对一致**。
- **改完版本号必须跑校验脚本**（不要靠肉眼比对）：

  ```bash
  node scripts/check-cache-assets.mjs
  ```

  它会扫描全仓静态资源与 SW `CACHE_NAME` 的全部版本串是否**完全一致**且格式合法，并核对 `ASSETS_TO_CACHE` 本地文件是否存在。
- ✅ **版本号一键更新**：`node scripts/bump-version.mjs` 按当前时间生成 `yymmdd.hhmmss` 并统改全站版本串（含 `sw.js` 的 `CACHE_NAME`），末尾自动跑 `check-cache-assets.mjs` 验收；`--set <yymmdd.hhmmss>` 指定版本、`--dry-run` 只预览。新增文件仍须手动登记到 `ASSETS_TO_CACHE`。
- 🚨 **最常见的翻车点：只改了 `main.html` 和 `sw.js`**。地图页版本号更新了，但首页 `index.html`、
  编辑器页、隐私政策页、内置说明页仍是旧值 —— 这不是「次要文件无所谓」，而是会让全站版本一致性直接失败
  （参见 PR #60 的评审意见）。**一次改动，全站版本串一起改（推荐直接跑 `node scripts/bump-version.mjs`），然后跑一次校验脚本。**
- 💡 **排错第一准则**：在开发与调试过程中，**若出现“无论怎么修改代码/数据，页面表现都毫无变化、怎么改都不起作用”的情况，请务必首先思考是否是 Service Worker 强缓存导致的可能性！**

### 🚨 铁律五（最重要！）：UI 图标必须严格使用 CGoUI 矢量组件，严禁在界面与模块中滥用 Emoji
- **强制使用 `<cgo-icon>`**：所有按钮、表单、提示横幅、图例、弹窗及车站信息板自定义模块中，**必须且只能**使用原生 Web Components 图标组件 `<cgo-icon name="..." size="..."></cgo-icon>`（如 `<cgo-icon name="location" size="14"></cgo-icon>`、`<cgo-icon name="time" size="14"></cgo-icon>`、`<cgo-icon name="route" size="14"></cgo-icon>`、`<cgo-icon name="map" size="14"></cgo-icon>`、`<cgo-icon name="train" size="14"></cgo-icon>` 等）。
- **严禁滥用 Emoji 表情符号**：严禁在 UI 界面、模块标题、列表前缀中使用 Emoji（如 🚇、🏛️、⏱️、⏳、🔄、🚌、📍、💡 等）。Emoji 在 Windows/Mac/iOS/Android 各操作系统下色调与字重不一致，破坏界面专业美感，且无法适配暗色/亮色主题与 CSS 矢量变量。
- **唯一例外**：除非实在在 CGoUI 内置图标库（`core/cgo-ui.js`）中匹配不到任何合适或语义相近的图标，才可作为最末降级手段。

### 🚨 铁律六：严格执行线路图质量评定规范（拒收残次排版与拓扑缺陷）
- 所有参与修改车站数据、调整走向、移植新城市或执行质量评审的 Agent，产出成果与评审打分**必须严格基于 [《线路图质量评定规范与治理方案》(docs/QUALITY_STANDARDS.md)](docs/QUALITY_STANDARDS.md) 中确立的「第三次客观评分标准」**（以北京、沈阳、上海、香港等标杆城市为参照真源）：
  - **评审双防铁律**：既严禁第一版“唯文件论与虚高人情分”（坚决杜绝合肥式压线放行）；也严禁第二版“脱离可用性的教条极端苛刻”（坚决杜绝因待补站距或官方高精度线型而将香港、深圳断崖式降级）；
  - **准入门槛**：发起 PR 前必须自查达到 **C 级（≥ 60 分）**；经评审整改达到 **B 级（≥ 70 分及以上）** 且通过自动化回归自检后方允许合并上线！
  1. **排版零压线零重叠**：站名文字绝对禁止骑跨或压在轨道线上，严禁遮挡换乘图元，相邻站名严禁重叠，8 方向对齐合理；
  2. **正交几何与倒角平滑**：斜线倾角全网统一步调，转弯必须使用标准倒角平滑过渡，**严禁使用短直线碎步拼接伪模拟曲线**。遵循「可不循已有标准，但自创标准必须美观」的底线；
  3. **数据真实与求实底线**：**绝对禁止人为机械伪造假数据**（如石家庄机械硬编码 600m 假站距与 2min 假耗时），若数据暂缺官方里程必须使用 `"??"` 占位合规闭合；
  4. **空间利用率与缩放可读性**：严禁大面积无效空白与松散拉跨（以北京线网为标杆，合理利用每一寸空隙），确保全图在缩小概览（Zoom-out）时文字依然清晰可读；
  5. **硬性数据与元数据完整**：站间距 `distances` 长度严格匹配站数；`city/data.js` 中主理人 `maintainers`、`officialMapUrl`、视口中心 `center` 必须完整填写，严禁上线后信息残缺；
  6. **方向明确防堆砌**：特色功能必须有明确的主攻方向（旅客服务导向 vs 工程规划导向，不超过 2 个），凡提供必须 100% 形成业务闭环无报错，严禁杂乱贪多堆砌半成品；
  7. **自检前置与零污染**：提交前必须在本地运行 `node editor/tests/selfcheck.js` 确保 100% 通过自检，且控制台零报错，严禁单城带病污染全局。

### 🚨 铁律七：注释精简与非北京城市去模板化规范（严禁堆砌长篇教学 Schema 注释）
- **北京作为示例城市保留详尽注释**：北京（`city/beijing/`）作为 CGo OpenMap 全局唯一的基准与范式标杆城市，各数据文件中保留详尽的 Schema 规范、字段定义、架构依赖与移植教学指南，此设计合规且必要，供主理人与开发者学习参考。
- **非北京城市生成时严禁照抄教学大段注释**：当 AI Agent 或主理人根据北京（或其它范例）生成/移植新城市时，**绝对禁止盲目照抄复制北京文件里的大段教学模板注释、长篇 Schema 规范字典、结构说明与移植小贴士**（例如严禁在新城市中保留 `city/beijing/...` 路径说明、`company: "北京地铁"` 示例或整屏的字段字典）。
- **极简原则与去模板化**：新城市所有文件（`data_stations.js`、`data_lines.js`、`data_legend.js`、`{city}.js` 等）必须彻底清理掉冗长复杂的教学外框与介绍段，**只保留本城市真正必需的业务注释**（如本地特有的坐标系说明、图层特殊说明、数据源版次与换算比例等），保持代码与数据文件干净、清晰、纯粹。

### 🚨 铁律八：自定义线路标（`assets/*.svg`）优先使用 `vitool` 标准导出

凡是不走 `assets/svg/icon@NN.svg` 通用模板的自定义线路标，**优先使用 `CGo-Web-Tools/vitool` 的「自定义文字线路标」加载项点击「导出 OpenMap 标准 SVG」生成，并将 `vitool` 导出的格式视为标准格式**（自动完成文字转曲、注入 `--svgclr` / `--svgtext` 变量与 `stroke: #ffffff` 白色描边，并输出 `data_lines.js` 配色片段）。

**两套来源、两套版式，互不混用**（同一城市内尽量只用其中一套，避免侧栏徽标风格不一致）：

| 来源 | 画布 | 白色描边 | 文字 | 适用 |
|---|---|---|---|---|
| **vitool 导出（优先，标准格式）** | `viewBox` 高 150、宽随字数动态（≥190），色块 `x=1.5 y=26.5 rx=3.5` | **有**，`stroke: #ffffff` 3px | 自动转曲（离线降级时为 `<text>`，需后续转曲） | 普通双语文字线路标 |
| **手动 / AI 自制（下方「手绘三档版式」）** | 固定 `220×150`，色块 `x=0 y=25 w=220 h=100 rx=5` | **无** | 必须转曲 | 双色色块、三语版等 vitool 暂未覆盖的造型 |

> 下方「手绘三档版式」的所有规则（含「不加白色描边」「190px 铺满」）**只约束手动 / AI 自制的线路标，不适用于 vitool 导出文件**。

**手绘三档版式**：仅当需要手动使用矢量画图工具（Illustrator / Figma）或 AI 工具自制时，**必须**沿用以下统一三档版式（版式真源为 `city/shenzhen/assets/line/L6B.svg`）：

**画布与底版（三档完全一致）**
- `viewBox="0 0 220 150"`，色块 `<rect x="0" y="25" width="220" height="100" rx="5" ry="5"/>`
- **不加白色描边**；颜色走 CSS 变量 `--svgclr` / `--svgtext`，写在 `<svg style="...">` 上
- 文字实际可用宽度 190px（左右各留 15px）

**三档，按名称字数选**

| 档位 | 适用 | 中文基线 / 字号 | 英文基线 / 字号 |
|---|---|---|---|
| 四字版 | 3~4 字（`金义东线`、`M-TR专线`：连续罗马字母算 1 个位） | **82** / 56~58 | **113** / 24~26 |
| 六字版 | 5 字及以上（`都四山地轨道`、`雪山观光火车`） | **76** / 46 | **110** / 24~25 |
| 三语版 | 越/韩 + 中 + 英 三行（胡志明市、平壤） | 61 / 94 / 117 | 30 / 30 / 20 |

**文字规则**
- **必须转曲**：线路标 SVG 里的文字**一律转成 path**，交付物中不允许出现 `<text>`。
  客户端没装对应字体时 `<text>` 会退化成默认字体、`textLength` 也会失真；
  转曲后造型永远一致，也顺便消除了 font-family 的跨端差异。
  转曲时按「Arial > 思源黑体（或本语言字体）」逐字选字：
  罗马字母用 **Arial Bold**，汉字用 **Noto Sans SC / 思源黑体**，谚文用本机韩文字体（如 Malgun Gothic）。
  若必须保留 `<text>`（仅在无法转曲时），`font-family` 顺序也必须是
  `Arial, 'Noto Sans SC', 'Source Han Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif`。
- 中文主行：横向压到 190px 铺满（这是"字大"的关键）；转曲前等价于
  `textLength="190" lengthAdjust="spacingAndGlyphs"`。
- 英文 / 罗马字母：**只压不拉**。自然宽度超过 190 才横向压缩，塞得下就按原始宽度居中，
  **绝对不允许把短英文拉伸到满宽**。
- 双色色块（如川西 M-TR 蓝绿）用 `clipPath` 裁圆角 + 两片矩形重叠 4px，避免交界处 1px 缝。
- 转曲后的 path 坐标保留 2 位小数即可，再多的位数只会让文件变大。

> 历史坑：早期自造标用 190×150 + 4px 白描边 + 固定 `font-size` 无 `textLength`，
> 结果每枚标的字号、字重、上下留白都不一致，缩到侧栏 22px 时糊成一团。

> 📚 **规则分片（`./.agents/rules/`）**：按需查阅，别把整份文档塞进上下文。
> - [cache-versioning.md](.agents/rules/cache-versioning.md)：SW 缓存名与全站版本号硬性规范（铁律四细则）
> - [large-files.md](.agents/rules/large-files.md)：大文件清单与「禁整读」约定

---

## 3. 项目目录结构速查

```text
openmap/
├── index.html                  # 欢迎首页门户 (展示标题欢迎、已注册城市动态排序、主理人名录与导航)
├── main.html                   # 线路图核心交互画布 (包含基础DOM、SVG生成与多城市业务脚本加载)
├── LICENSE                     # 双轨开源许可协议 (GNU AGPLv3 + ODbL 1.0)
├── CONTRIBUTING.md              # 社区贡献与城市主理人指南
├── AGENTS.md                   # AI Agent 快速上手指南 (本文件)
├── QUICKSTART.md               # 初学者 AI 快速上手实操手册
├── PORTING.md                  # 城市移植详细操作指南
├── README.md                   # 开源项目说明主文档
├── readme.html                 # 网页版内置说明弹窗页面
├── privacy.html                # 隐私政策页面
├── manifest.json               # PWA 配置文件
├── sw.js                       # Service Worker 离线缓存
├── editor/                     # 开放地图编辑器 (OpenMap Editor / CGoUI Ribbon 生产力工作台)
│   ├── index.html              # 现代化 Ribbon 工作台页面 (Liquid Glass 折射 + 四分组功能区)
│   ├── css/                    # 界面布局、Ribbon 工具栏与 8 方向轮盘检视面板样式
│   │   ├── editor-layout.css
│   │   ├── editor-ribbon.css
│   │   └── editor-components.css
│   ├── js/                     # 模块化流水线、纯函数几何算法与图层系统
│   │   ├── core/               # 统一工程模型、条目级外科回写 (CityProjectIO) 与撤销栈 (HistoryManager)
│   │   ├── algorithms/         # 折角反算 (SegmentRouter)、数据清洗 (DataSanitizer)、8方向避让 (AlignSolver)、拓扑连通 (TopologyTracer)
│   │   ├── layers/             # 统一视口 (Viewport)、参考底图 (GhostTransformer)、线路层、车站层、水域层、自由文本层
│   │   ├── pipelines/          # 三大流水线：矢量导入 (Ingest)、存量维护 (Surgical)、CAD自由规划 (Draw)
│   │   ├── tools/              # PDF矢量解析、DeepSeek识图、维基匹配、批量放站、里程管理、零依赖ZIP导出
│   │   └── ui/                 # Ribbon控制器、属性检视面板与 8 方向轮盘
│   └── tests/
│       └── selfcheck.js        # 自动化回归测试（221项断言覆盖15座城市与纯函数算法）
├── docs/                       # 架构设计与二次开发文档
│   ├── DEVELOPER_GUIDE.md      # 核心架构、图层系统、渲染算法与底层开发手册
│   └── STATION_MODULE_GUIDE.md # 车站信息板自定义模块开发与配置指南
├── core/                       # 核心渲染与交互引擎 (多城市通用)
│   ├── script.js               # 主引擎：SVG生成、视口矩阵变换、平滑飞跃定位、事件监听
│   ├── station-board.js        # 车站信息板调度引擎与内置标准模块注册表
│   ├── cgo-ui.js               # Web Components 组件库 (<cgo-icon> 等)
│   ├── path-geometry.js        # 折线倒角几何 (引擎与 OpenMap Editor 编辑器共用的唯一真源)
│   ├── station-icons.js        # 车站图元模板与尺寸 (引擎与 OpenMap Editor 共用的唯一真源)
│   ├── line-routing.js         # 交路（way1…way99）模型：交路枚举、走向归属与高亮方案的唯一真源
│   ├── city-neighbors.js       # 邻城衔接：邻城影子、拉到边缘切换城市、缩小后双城并看 (按注册表 neighbors 配置)
│   ├── settings.js             # 偏好设置面板逻辑 (主题、全屏、清除缓存)
│   ├── help.js                 # 帮助与关于弹窗逻辑
│   ├── notice.js               # 动态公告与消息提示
│   └── tool-theme.js           # 亮暗主题切换控制器
├── city/                       # 城市数据层 (按城市解耦)
│   ├── data.js                 # 城市注册总线 (CITY_REGISTRY) 与运行时元数据
│   ├── beijing/                # 示例城市 (北京)
│   │   ├── beijing.js          # 城市特有业务关系与模块调度配置
│   │   ├── modules/            # 城市专属特色模块 (如 beijing_cultural.js)
│   │   ├── data_stations.js    # 车站坐标、中英文名、对齐方式、类型 (dot/tsf/rdot)
│   │   ├── data_lines.js       # 线路序列、颜色、站距、分支/环线配置
│   │   ├── data_legend.js      # 图例分组与分类显示
│   │   ├── data_timetable.js   # 车站首末班车时刻数据
│   │   ├── data_notopen.js     # 在建与规划虚线走向
│   │   ├── data_virtual_transfers.js # 出站虚拟换乘/站外连通映射
│   │   ├── data_scattered.js   # 孤立/特殊连接线路段
│   │   ├── staname.csv         # 拼音缩写、多音字与旧站名搜索库
│   │   └── stacard/            # 车站详情卡片与站台结构图组件
│   ├── shenyang/               # 示例城市 (沈阳，社区贡献范例)
│   │   ├── shenyang.js         # 城市业务逻辑 (换乘站呼出线/方城文化地标等)
│   │   ├── style.css           # 城市专属样式表
│   │   ├── data_stations.js    # 车站数据 (1~4、9、10号线等)
│   │   ├── data_lines.js       # 线路走向与站距配置
│   │   └── ...                 # 图例、卡片与检索等全套数据
│   ├── hefei/                  # 示例城市 (合肥，社区贡献范例)
│   │   ├── hefei.js            # 城市业务逻辑与模块配置
│   │   ├── modules/            # 城市专属特色模块 (文旅、时刻表)
│   │   ├── data_stations.js    # 车站数据 (1~8号线及S1线)
│   │   └── data_lines.js       # 线路走向与站距配置
│   └── qingdao/                # 示例城市 (青岛，社区贡献范例)
│       ├── qingdao.js          # 城市业务逻辑 (运营中心归属/综合交通换乘等)
│       ├── modules/            # 专属特色模块 (在建工程、工程名提示、更名历史、时刻表)
│       ├── data_stations.js    # 车站数据 (8条在运营及8段在建线路)
│       ├── data_lines.js       # 线路走向与快线配置
│       └── assets/             # 海域轮廓底图与国铁/机场/轮渡图标
├── css/                        # 样式系统
│   ├── style.css               # 地图引擎核心样式、图层排版、手势动画
│   ├── cgo_clr.css             # 线路标志色与全局主题配色变量
│   ├── cgo_element.css         # UI 基础元素样式 (按钮、输入框、徽章)
│   ├── cgo_ui.css              # CGoUI 基础样式
│   └── cgo_components.css      # 车站卡片、检索面板与弹窗样式
└── assets/                     # 静态资源
    ├── icons/                  # 应用图标、车站徽标、天气地标
    └── svg/                    # 线路数字徽标 (icon@01.svg ~ icon@57.svg 等)
```

---

## 4. 关键数据结构与规范

### 4.1 城市注册 (`city/data.js`)

在 `CITY_REGISTRY` 中注册城市基础信息：
```javascript
const CITY_REGISTRY = {
    "shanghai": {
        id: "shanghai",
        name: "上海",
        themeColor: "#b72626",          // 城市专属主题色 (Hex，驱动主要按钮、悬浮态与高亮，留空使用默认蓝色)
        themeColorDark: "#dc3636ff",    // 暗色模式专属主题色 (Hex，驱动暗色模式下标题与Logo高亮，留空默认回退到 #ffffff)
        svglogo: '<svg xmlns="http://www.w3.org/2000/svg"><path d="..."/></svg>', // 城市官方矢量徽标 (收录去色去 viewBox，留空默认显示小火车图标)
        folder: "./city/shanghai",
        mainLogic: "./city/shanghai/shanghai.js",
        center: { x: 1000, y: 800 },   // 初始视口居中坐标
        defaultScale: 1.0,              // 初始缩放比例
        minZoomPercent: 50,             // 最小缩放百分比（缺省 50，支持数字或 "50%" 字符串）
        maxZoomPercent: 300,            // 最大缩放百分比（缺省 300，支持数字或 "300%" 字符串）
        mapSize: { width: 2200, height: 1800 }, // 画布总尺寸 (px)
        searchCity: "上海",             // 高德行政区检索名称
        title: "CGo OpenMap - 上海轨道交通线路图",
        keywords: "上海地铁, 申通地铁, 线路图, 轨道交通",
        description: "由 CGo OpenMap 驱动的上海轨道交通智能交互线路图",
        isDefault: false
    }
};
```

> 💡 **城市品牌定制规范**：
> - `themeColor`：亮色模式城市专属主题色（优先 6 位 Hex 如 `#b72626`、`#c60a16`，亦兼容 3/8 位 Hex）。未设置时自动继承系统经典深蓝（`#00263b`）。不同城市之间色彩完全隔离，杜绝相互污染。
> - `themeColorDark`：暗色模式专属主题色（兼容 3/6/8 位 Hex）。驱动暗色模式下顶栏城市标题（`.title-city`）与矢量徽标（`.header-logo-wrapper`）着色。未设置或留空时系统自动安全回退至纯白色（`#ffffff`）。
> - **城市主理人色彩选定与亮暗调配原则（确保对比度与可读性）**：
>   - **浅色系主题色**（如亮黄、明绿、浅粉青）：暗色模式（`themeColorDark`）可直接使用；亮色模式（`themeColor`）在白底上容易字迹发虚，需适当调深、加浓或增加饱和度。
>   - **深色系主题色**（如正红、墨绿、棕褐、深紫）：亮色模式（`themeColor`）可直接使用官方原色；暗色模式（`themeColorDark`）在黑底下容易与背景融为一体，需适当调浅、提亮以增强辨识度。
>   - **难调深色或特定体系**（如深蓝色、藏青等）：调浅后易产生发灰或脏色，在暗色模式下建议直接使用纯白色（`#ffffff`）。典型标杆如**北京地铁**：亮色模式为深蓝（`themeColor: "#004060"`），暗色模式直接配置为白色（`themeColorDark: "#ffffff"`）。
> - `svglogo`：收录时**必须去色（移除硬编码 fill）、去 viewBox 并去除 XML 头部**。前端基于 `currentColor` 自动适配亮暗与悬浮反白，并通过 `getBBox()` 自动自适应缩放至与小火车图标一致的 `22px × 22px`。留空则自动降级展示小火车图标。


### 4.1.1 全局物理尺度与站距等比缩放规范（针对线网过挤/过散）
- 当收到用户要求“调整全局尺度”、“拉大/缩小站间距”、“解决文字拥挤叠字”时，**必须严格遵循 [《地图全局物理尺度与站距等比伸缩操作指南与 AI 提示词规范》(docs/GLOBAL_SCALE_PROMPT.md)](docs/GLOBAL_SCALE_PROMPT.md)**；
- **核心红线**：这是物理坐标等比伸缩，**严禁**只调整 `defaultScale`（视口缩放会放大字号与图标，无法解决遮挡）；
- **操作范围**：同步等比缩放 `data_stations.js`（所有 `x, y` 坐标，**严禁修改 `offset: { x, y }` 文本微调值**）、`data_lines.js`（折点 `pathPoints` 及各分支点阵）、`data_notopen.js`（若有）、`city/data.js`（`mapSize` 与 `center`），并递增 `sw.js` 缓存版本号；
- 可直接调用项目内置 CLI 工具：`node scripts/rescale-city.js <city_id> <scaleFactor>`。

### 4.1.2 门户首页（概览）城市状态与卡片排序规则
门户首页（`index.html`）的**「概览 / 总览」选项卡**（视图模式标识 `time`，由 `core/portal-view.js` 的 `renderTimeView` 驱动）展示已收录城市卡片，Agent 在增改城市元数据（`city/data.js`）时必须严格理解并遵循以下排序与过滤机制：

1. **前置准入与过滤守卫（Filtering Guard）**：
   - 标记为 `hidden: true`（隐藏）、`status: "delisted"`（已下架）或 `status: "offline"`（未上线 / 离线规划线网，如 `beijing_plan`）的城市，在门户概览视图中**自动过滤，不予渲染展示**；
   - 只有 `status` 为 `demo`、`active`、`updating` 的城市才进入概览卡片排序流。
2. **三级联合排序流水线（Three-tier Sorting Pipeline）**：
   - **一级排序：按运营状态权重（Status Rank，数值越小越靠前）**
     - `status: "demo"`（权重 1）：**核心标杆范例**（置顶展示，如北京）；
     - `status: "active"`（权重 2）：**已上线城市**（绝大多数正常提供服务的城市）；
     - `status: "updating"`（权重 3）：**更新中城市**（正在进行大版本改版、站距核算或图面施工的城市，如合肥、石家庄，统一排在已上线城市之后）；
     - 其他/未知状态（权重 99）：自动兜底排至最后。
   - **二级排序：按车站数目降序（Station Count Descending，从多到少）**
     - 在相同状态内部（如众多的 `active` 城市之间，或多个 `updating` 城市之间），**严格按全网车站总数从多到少降序排列**；
     - 车站数量获取优先级：优先读取 `city/data.js` 中该城市注册项的 `stationCount`（数字）；若未定义，则自动调用 `PortalData.getCityStationCount(city)` 从 `core/portal-data.js` 的 `CITY_STATION_COUNTS` 常量字典匹配；若仍未匹配则兜底按 0 计。
   - **三级保序：按录入入驻时间升序（Register Date Ascending，先来后到）**
     - 若状态等级与车站数完全相同，按 `registerDate`（如 `"2026-10-28"`）升序排序，早期入驻的城市排在前面；若缺省则默认按 `'1970-01-01'` 处理。
   - **关联城市紧随（可选 `sortAfter`）**：注册项可用 `sortAfter: "锚点城市id"` 让该城市在概览中紧随锚点城市展示（如滁州 `sortAfter: "nanjing"`），用于表达邻城线网关联；锚点不在概览列表时按原排序。
3. **状态胶囊徽章（Status Badge）视觉映射**：
   - `status: "demo"` → `badge-primary`（主题紫蓝），图标 `<cgo-icon name="sparkle">`，文本「核心范例」；
   - `status: "active"` → `badge-success`（清新绿），图标 `<cgo-icon name="check-circle">`，文本「已上线」；
   - `status: "updating"` → `badge-warning`（警示橙），图标 `<cgo-icon name="refresh">`，文本「更新中」；
   - `status: "recruiting"`（或主理人 `isRecruiting: true`） → `badge-warning`，图标 `<cgo-icon name="sparkle">`，文本「招募主理人」；
   - `status: "offline"` → 隐藏徽章（在门户中不显示卡片）。

### 4.2 车站定义 (`data_stations.js`)

每个车站以唯一 ID 为 Key：
```javascript
const stationsData = {
    "M101": {
        type: "dot",                // 站类: dot(普通站，包含地铁站和市郊铁路站), tsf(换乘站), no(暂缓开通), rdot(单独零散的国铁火车站)
        x: 820,                     // 画布 X 坐标 (像素，左上角为原点 0,0)
        y: 640,                     // 画布 Y 坐标 (像素)
        cn: "人民广场",              // 中文站名
        en: "People's Square",      // 英文站名
        align: "top-right",         // 文本对齐锚点: top, bottom, left, right, top-left, top-right, bottom-left, bottom-right
        offset: { x: 4, y: -2 },    // 文本相对站点的微调像素偏移
        textScale: { cn: 1.0, en: 1.0 }, // 文本缩放比例 (可选)
        hideLabel: false            // 是否隐藏文本标签 (可选)
    }
};
```

> **换乘站规范**：多条线路相交的换乘车站，各线路必须共用**相同的车站 ID 与坐标**，或者配置虚拟换乘映射。

### 4.3 线路走向 (`data_lines.js`)

```javascript
const linesData = [
    // 1. 标准单线
    {
        id: "M1",
        name: "1号线",
        color: "#E4002B",            // 线路主色 (16进制 Hex)
        svg: "icon@01.svg",          // 线路图标 (复用 assets/svg/ 下通用模板)
        company: "申通地铁第一运营公司",
        stationIds: ["M101", "M102", "M103"], // 按运行顺序排列的车站 ID 数组
        distances: [1200, 1500]       // 站间距 (米)，严格满足 length === stationIds.length - 1
    },
    // 2. 环线 (必须声明 isLoop: true)
    {
        id: "M4",
        name: "4号线",
        color: "#5B2C84",
        isLoop: true,
        stationIds: ["M401", "M402", "M403", "M404"],
        distances: [1100, 1250, 1300, 950] // 顺时针站距 (length === stationIds.length)
    },
    // 3. 多交路 / 分支 / Y字形线路 (必须声明 hasbranch: true)
    //    每条 way 都是一条完整运营交路（两端终点站之间），可以有 way1 … way99
    {
        id: "M11",
        name: "11号线",
        color: "#852655",
        hasbranch: true,
        wayNames: { way1: "花桥—迪士尼", way2: "嘉定北—迪士尼" }, // 可选：交路显示名
        "stationIds-way1": ["M1101", "M1102", "M1103"],  // 花桥 → 分歧站 → 迪士尼
        "stationIds-way2": ["M1104", "M1102", "M1103"],  // 嘉定北 → 分歧站 → 迪士尼
        "distances-way1": [1300, 1400],
        "distances-way2": [1800, 1400],
        // 走向：main = 所有交路共用主干（只画一次、只亮一次），branchN = wayN 独有区段
        "pathPoints-main": [/* 分歧站 → 迪士尼 */],
        "pathPoints-branch1": [/* 花桥 → 分歧站 */],
        "pathPoints-branch2": [/* 嘉定北 → 分歧站 */]
    }
];
```

> **交路（way）模型**（唯一真源 `core/line-routing.js`）：车站被哪几条交路经过，就点亮哪几条交路。
> 点共用主干上的车站 ⇒ 主线支线一起亮；点某条交路独有的车站 ⇒ 只亮「支线 + 它贯通的主线」
> （上海 11 号线点花桥 ⇒ 花桥—嘉定新城—迪士尼）。因此 `pathPoints-main` 必须写**真正共用**
> 的那一截，不能把某个端部臂当主干。同一段点阵写了两遍会按点阵签名合并，只画/亮一次；
> 被部分交路共用的区段可用 `pathPoints-xxx: { points, ways: ["way1","way2"] }` 显式声明归属。
>
> 走向键与交路的对应关系：`main` / `pathPoints` = 全部交路共用；`branchN` / `wayN` = 仅 wayN。
> 一条交路有多段独有走向时用字母后缀区分：`pathPoints-way1a`、`pathPoints-way1b`（都归 way1）；
> 若某条交路自己就是一整条点阵（如金花、台中，两条交路各自画全程），可直接写成
> `pathPoints-way1` / `pathPoints-way2`。**写错归属会被自检拦住**：`selfcheck.js` 逐条核对
> 「每条交路的每个车站是否都落在归属于它的走向上」，把某条交路的区段写成别人的分支会直接报错。

### 4.4 矢量徽标颜色注入机制
- `assets/svg/icon@01.svg` ~ `icon@57.svg` 为内置矢量模板，内部使用 CSS 变量动态驱动。
- 无需为新城市额外绘制数字 SVG。只需在 `data_lines.js` 中声明：
  - `color`: 线路主色
  - `svgclr` (可选): 图标底色（默认同 `color`）
  - `svgtext` (可选): 图标文字颜色（默认 `#FFFFFF`）

### 4.4.1 邻城衔接（`neighbors`，如深圳 ⇄ 香港）

地理上相邻、但在系统里仍各自独立的两座城市，可在 `city/data.js` 的注册项里互相声明 `neighbors`，
由 `core/city-neighbors.js` 统一处理（引擎不含任何城市私有判断）：

```javascript
"hongkong": {
    lineWidth: 8.15,                       // 本城示意图线宽，邻城据此换算影子比例
    shadowDeco: "./city/hongkong/assets/hongkong_deco.svg", // 作为影子时的底图（可选）
    minZoomPercent: 18,                    // 最小缩放百分比（允许缩得更小，才能同屏看到两座城市）
    maxZoomPercent: 300,                   // 最大缩放百分比
    neighbors: [{
        id: "shenzhen", edge: "top",       // 邻城在本城哪一侧：top / bottom / left / right
        scale: 1.5, offset: { x: -1050.64, y: -2046.9 }, // 本城坐标 = offset + scale × 邻城坐标
        title: ["深圳", "Shenzhen"]
    }]
}
```

- **影子**：邻城线网只画在本城画布之外、邻城所在一侧的半平面里；
- **拉到边缘进入**：可多露出一段影子，继续拉（拖拽按位移、滚轮/方向键逐次累计）出现进度环，拉满后过渡到邻城，
  URL 带 `nbfrom` / `at`（邻城坐标与等效缩放）/ `sel`（可选，落地后选中的车站），到达后还原同一画面再滑回邻城画布；
- **双城并看**：缩放低于「本城 ∪ 邻城」刚好装进视口的比例时，边界放宽到两城并集，点击影子直接进入；
- 两侧的 `scale` / `offset` 必须互为逆变换；`scale` 建议取两图线宽之比，保证影子与本城线路粗细一致；
- 城市可声明 `minZoomPercent` / `maxZoomPercent`（百分比，缺省 `50` ~ `300`，支持纯数字或 `"80%"` 字符串）覆盖默认缩放范围，提高 `minZoomPercent` 可防止用户缩小至全图后直接截图；引擎仍向下兼容旧字段 `minScale` / `maxScale`（同时存在时百分比字段优先）。

### 4.5 可定制模块化车站信息板（`core/station-board.js`）

车站信息板采用**模块注册化架构**，核心调度逻辑与城市业务数据完全解耦。各城市主理人可根据本地城市特点与运营需求，自主开关、重排序或定制扩展以下 7 大核心领域内容：

1. 🏛️ **文旅信息**：车站周边历史名胜古迹、红色旅游景点、网红商圈与地标导览（如北京历史名胜、沈阳方城文脉）。
2. ⏱️ **运行时刻信息**：首末班车发车时刻、平日/节假日运营时刻表及全天班次分布。
3. ⏳ **预计进站时间**：列车实时到站倒计时、发车预估及行车间隔动态指示。
4. 🔄 **换乘详情**：同台换乘指引、立体通道换乘、出站限时虚拟免换乘规则、换乘步行耗时与火车站/航站楼连通提示。
5. 🚌 **接驳空间**：地面微循环公交线路、出租车/网约车站台、P+R 驻车换乘停车场、共享单车接驳区。
6. 🏗️ **站台结构**：岛式/侧式站台示意、楼梯/自动扶梯/垂直无障碍电梯分布位置、车厢编号与最佳换乘车门指引。
7. 🍼 **设施指南**：母婴关爱室、无障碍卫生间、AED 自动体外除颤仪、便民服务台与失物招领处。

#### 模块注册与城市配置规范
- **注册模块**：在 `city/{city_id}/modules/` 下编写模块脚本，调用 `window.StationBoard.registerModule({ id, name, targetTab, order, shouldRender, render, onMounted })`；
- **配置与调度**：在 `city/{city_id}/{city_id}.js` 中配置 `stationBoard` 字典统一调度；
- **同步加载机制**：城市专属模块脚本必须在城市主逻辑 `{city}.js` 中通过 `document.write` 同步引入，确保在核心引擎执行前就绪。
- 完整开发手册与 API 规范请参阅：[《车站信息板自定义模块开发与配置指南》](docs/STATION_MODULE_GUIDE.md)。

---

## 5. OpenMap Editor (开放地图编辑器) 架构与 Agent 协作指南

> [!NOTE]
> **OpenMap Editor (`/editor/`)** 是整合了全功能交互编辑、水域河流、自由规划、百科表格放站、里程管理与智能转换（PDF/AI矢量直通提取、DeepSeek视觉识图、条目级外科手术式无损回写、8方向文字避让）的**统一现代化生产力工作台**。界面全面升级为 CGoUI 2.2 Ribbon 效率类布局与 Liquid Glass 折射空间滤镜。

OpenMap Editor（`editor/index.html`）提供三大核心流水线：

- **智能提取流水线 (Ingest Pipeline)**：解决“新城市手工测量 `(x, y)` 坐标繁琐且易出错”，从高清矢量 PDF/AI 或位图自动提取并规整整套城市数据；
- **存量维护流水线 (Surgical Pipeline)**：**OpenMap 任意已注册城市的可视化外科手术级编辑器**。从顶栏下拉框（或线路图「偏好设置 → 编辑此图」，或直接访问 `editor/index.html?city={city_id}`）载入 `city/{city_id}/`，即可：
  - **车站**：拖站 / 方向键挪站、改中英文站名、切换类型、调站名朝向与文字偏移、删站；
  - **线路**：点图例项或直接点画布上的线条选中，改线路名 / 标志色 / 运营公司 / `useStrictRounding`，
    并可拖动走向折点、双击线条插入折点、`Delete` 删折点（分支线路的
    `pathPoints-main` / `-branch1` / `-branch2` 一并支持）；
    选中拐角折点后还能调该拐角的圆角半径 `r`（留空=自动按夹角取 18/8px，`0`=保持直角）。
  - **8 方向轮盘**：右侧检视面板配备 8 方向避让轮盘，毫秒级即时预览并写回 `align` 字段。
  - 导出时只改写你实际动过的条目——挪一个折点，`git diff` 里就只有那一行 `{ x: …, y: … }`。
- **自由规划流水线 (Draw Pipeline)**：空白画布新建城市、网格与夹角吸附（135°/90°）、河道水域绘制、自由文字注释与一键 OpenMap 标准 ZIP 打包导出。

### 5.1 核心架构与模块分工
- `editor/js/core/city-project-io.js`：**城市工程读写层**。读取 `city/{city_id}/data_*.js` 并保留源码原文，提供条目级「外科手术式回写」与分支线路数据模型访问器。
- `editor/js/core/history-manager.js`：**统一历史撤销栈**（消解各处独立撤销栈，支持 60 步历史与脏状态追踪）。
- `editor/js/algorithms/data-sanitizer.js`：**识别结果净化与几何校正器**（纯函数）。噪点站剔除、脏站名清洗、同名换乘站合并、退化线路剔除，以及墨迹吸附 + 最小二乘相似变换的整体歪斜校正。
- `editor/js/algorithms/segment-router.js`：**折角与走线求解器**（纯函数，135°/90°/斜率折点反算与自动选型）。
- `editor/js/tools/pdf-vector-extractor.js`：基于 Mozilla PDF.js 原生解析 PDF/AI 图层，直通读取矢量路径、OCG 图层语义及 XMP 色板（CMYK/RGB 专色转 Hex），支持多行文字自适应聚类。
- `editor/js/tools/deepseek-vision.js`：客户端直连 DeepSeek 官方视觉大模型（`deepseek-v4-flash-vision-exp`），零中间服务器，用于整网位图拓扑结构解析。
- `editor/js/tools/knowledge-matcher.js`：动态拉取维基百科分类树（MediaWiki API），结合 Levenshtein 模糊编辑距离自动补全站名与中英双语对齐。
- `editor/js/algorithms/align-solver.js`：计算站名与站点的空间相对方位，自动分配 8 方向避让锚点。
- `editor/js/tools/bundle-exporter.js`：纯 JS 零外部依赖直接生成标准 ZIP 压缩包与条目级补丁。

### 5.1.1 🚨 编辑模式最高铁律：回写必须无损

城市数据文件里有大量**引擎私有或城市私有的字段**：悉尼每座车站带 `marker.parts` / `marker.halo` / `labelSize` / `labelBold`，北京带 `textScale` / `hideLabel`，线路上还有 `overlayStyle`、`svgclr`、`pathPoints-branch1` 等等。

> **严禁**用「把数据解析成对象再整体重新序列化」的方式写回城市文件。
> 那样会**静默丢弃所有未被识别的字段**，对已经逐像素校准过的城市是灾难性的。

正确做法已封装在 `CityProjectIO.patchEntries(源码, 变量名, { update, remove, append })`：
它扫描出每条条目的字面量区间，**递归比对新旧值，只重写真正变了的那个叶子**，未改动的子树连同注释、缩进、字段顺序、手写换行逐字节保留。实测：改一座车站的 `align` 只产生 1 行 diff，改一条线路的 `color` 也只有 1 行，几百个 `pathPoints` 折点不会被重新排版。

### 5.1.2 🚨 遍历线路时必须使用分支安全的访问器 / 交路模型

线路的站序有两种写法：普通线 `stationIds` + `distances`；多交路（分支）线 `hasbranch: true` 配 `stationIds-way1` … `stationIds-way99`（及 `distances-wayN`）。折线点阵同理：`pathPoints`，或 `pathPoints-main` / `-branch1` / `-branchN`（也支持 `{ points, ways: ["way1","way2"] }` 显式声明共用归属）。

北京 `S2`/`S6`/`JX`、上海 `SH5`/`SH10`/`SH11`、悉尼 `T1`/`T2`/`T4`/`T8` 都是分支线路；合肥全网则**只有 `stationIds` 而没有 `distances`**。

> 凡是遍历线路的代码，**必须**走交路模型 `window.CGoLineRouting`（`core/line-routing.js`）：
> `ways(line)` / `allStationIds(line)` / `waysOfStation(line, sid)` / `primaryWay(line, sid)` /
> `neighbors(line, sid)` / `wayLabel(line, way, stations)` / `segments(line, stations)` /
> `plan(line, sid, stations)`。
> 编辑器侧仍可用 `CityProjectIO.lineStationGroups(line)` / `linePathGroups(line)` / `lineAllStationIds(line)`。
> 直接写 `line['stationIds-way1']` 或 `line.stationIds.length`，一碰到分支城市 / 多交路线路
> 就会算错或 `undefined.length` 崩掉。

返回形状（`CGoLineRouting`）：
- `ways(line)` → `[{ key:'way1', index, name, ids, distances, idsKey:'stationIds-way1', distKey:'distances-way1' }, …]`
- `allStationIds(line)` → 跨交路去重后的车站 ID 数组（保持首次出现顺序）
- `waysOfStation(line, sid)` → 经过该站的交路数组（主干车站会有多条）
- `neighbors(line, sid)` → `{ prev, next, multi }`，每项 `{ id, distance, wayKeys }`；
  上一站/下一站面板的唯一数据源。多交路时各交路方向可能不一致（厦门 BRT 快5路与快2/快7 同段反向、
  前埔枢纽站既是快3/快5 的终点又是快6/快9 的起点），所以每条候选都带回「哪几条交路这样走」，
  面板在信息不足时才补注交路名；**不要**自己写 `ids.indexOf(sid) ± 1` 拼前后站
- `segments(line, stations)` → `[{ key, cls, points, ways:Set<wayKey> }]`，`ways` 是该段被哪些交路使用
- `plan(line, sid, stations)` → `{ allLit, litWays, dimWays, litSegKeys, dimSegKeys, litStationIds, dimStationIds }`

另注意：`distances` 允许是空数组（在建线路）或 `"约21千"` 这类人工标注文本，不可假定为等长数字数组。

### 5.1.2.5 🚨 折线倒角：编辑器预览必须与引擎渲染同源

线路折线不是直角折线——`core/path-geometry.js` 会按拐角夹角自动倒圆角
（90° 取 `RADIUS_90`=18px，斜角取 `RADIUS_45`=8px），折点可用 `r` 字段单独覆盖
（`r: 0` 即保持直角），线路可用 `useStrictRounding: true` 收紧倒角限制。
该字段已在实际使用：北京 20 个折点（20/30/400px）、合肥 24 个（28/32/36px），
上海与悉尼则是逐点 `r: 0` 保持直角（走向本就由密集折点描出）。

**线路走向的来源判定**同样收敛在这里（`lineSegments(line, stations)`，内部转调 `core/line-routing.js` 的交路分段），判定链按优先级为：

1. `isPointOnly: true` → **不画走向**，只在图上落站点图元（国铁等散布全城的车站）；
2. 有 `pathPoints*` → 画显式点阵：`pathPoints-main` / `pathPoints` 归**全部交路**共用，
   `pathPoints-branchN` 只归 wayN，`{ points, ways }` 形式按声明的交路归属；
3. 多交路（分支）线路但没有任何 `pathPoints*` → **不回退站序**（分叉几何无法由站序唯一确定）；
4. 单交路且没有 `pathPoints` → 按 `stationIds` 顺序取站点坐标连成一段。

> 返回的每一段都带 `ways: Set<交路键>` 与段键 `key`，引擎靠它决定「点某个车站时哪几段亮」；
> 同一段点阵被写了两遍会按点阵签名合并成一段并合并交路归属，所以重叠区间只画一次、只亮一次。

> **`core/path-geometry.js` 是倒角算法与走向判定的唯一真源**，`core/script.js` 与
> `editor/js/editor-app.js` 都必须调用它，**严禁任何一方复刻第二份实现**。
> 这套判定曾经两边各写一份，结果早期编辑器漏了第 1 条，把北京「中国铁路」24 座
> 散布全城的国铁车站从延庆一路连到大兴，编辑器画布上凭空多出一堆横穿全图的
> 长斜线；第 4 条又漏了倒角，北京 M11 的走向与线路图对不上。
> 编辑器是所见即所得编辑器：若编辑器用直角折线预览、引擎渲染时倒了圆角，
> 用户在编辑器里调出来的走向与圆角上线后就是另一个样子。
> （站名 `offset` 吃过同样的亏，见 `updateSingleLabelStyle` 的注释。）

`selfcheck.js` 里有结构性断言守着这一点。

### 5.1.2.7 🚨 车站图元：模板、尺寸与配色同样必须同源

`core/station-icons.js` 是车站图元的唯一真源：`SVGTemplates`（dot/tsf/tsfo/no/rdot）、
`STATION_SIZE`（dot 10px、tsf 17.5px…，**必须与 `css/style.css` 保持一致**，
`selfcheck.js` 会直接解析该 CSS 比对）、以及 `computeLineColors`
（普通站的环色取第一条经停线路的标志色）。

城市可用 `city.renderStationIcon(station, id)` 完全接管画法——上海的短横与
换乘胶囊、悉尼的 Interchange 底衬即走这条路。编辑器（OpenMap Editor）会在载入城市时尝试接入它。

> ⚠️ **编辑器不能无脑注入城市主脚本**：北京 / 合肥 / 青岛的 `{city}.js` 用
> `document.write` 同步加载专属模块，在 DOMContentLoaded 之后再注入会**直接冲掉
> 整个文档**。因此先取回源码检查，含 `document.write` 的一律跳过（这几座城市本来
> 也没实现 `renderStationIcon`）。

### 5.1.2.8 运行期派生字段一律用 `_` 前缀

`_lineColors`（由线路颜色推导）、`_srcCanvasW/H`（PDF 直通的原画布尺寸）这类
**算出来的、不属于城市数据本身**的字段，必须以 `_` 开头：
`city-project-io.js` 的序列化与编辑器的脏判定都按这个前缀过滤。
否则一载入城市就会显示「477 处改动」，导出摘要把每座车站都列成改过，
甚至可能把派生字段写回数据文件。

### 5.1.3 改动纯函数层或编辑器核心后必须跑自检

```bash
node editor/tests/selfcheck.js
```

零依赖、零构建、不需要浏览器。默认只打印失败项与末尾汇总；加 `--verbose` 才输出全部通过项与分组标题（CI 即用 `--verbose`）。覆盖 `city-project-io.js` 的条目级无损回写、`data-sanitizer.js` 几何校正、折角反算算法、交路（way）模型与高亮方案、维基百科 HTML 表格提取，断言直接跑在 `city/` 下的**全部真实城市数据**上（当前 1016 项断言 / 40 座城市）。改动相关模块后**必须** 100% 跑通再提交。

### 5.2 代码生成完整性自检（由 `openmap_codegen.js` 的 `validateData()` 实际执行）

判定为**错误**（会让健康度指示泛红）：
1. **站间距长度自检**：单线必须满足 `distances.length === stationIds.length - 1`；环线必须满足 `distances.length === stationIds.length`。分支线按 way 逐组校验。
2. **车站 ID 引用自检**：`linesData` 中引用的所有 `stationId` 必须在 `stationsData` 中有定义。

判定为**告警**（不阻断导出）：

3. **孤立车站告警**：未被任何线路引用的车站。
4. **站间距待补告警**：有站序但 `distances` 缺失或为空。这是合法的待补全状态而非错误——`data_lines.js` 明确要求「未经可靠来源核实的站间距不得按坐标推算或补写」，在建线路与合肥全网均属此列；若在此处报错，绝大多数城市的健康度指示会长期泛红而失去意义。
5. **无几何告警**：线路既无站序也无折线走向，不会被渲染。

> 注意：换乘站坐标一致性、`svg` 模板存在性与 `color` 合法性目前**尚未**在 `validateData()` 中实现，请勿据此假定已被校验。补齐这几项是欢迎的贡献方向。

### 5.2 代码生成 5 项铁律校验（由 `openmap_codegen.js` 自动检验）
1. **站间距长度自检**：单线必须满足 `distances.length === stationIds.length - 1`；环线必须满足 `distances.length === stationIds.length`。
2. **车站 ID 引用自检**：`linesData` 中引用的所有 `stationId` 必须在 `stationsData` 中有定义。
3. **换乘站物理对齐自检**：共站换乘的车站物理坐标必须严格统一。
4. **孤立车站告警**：未被任何线路引用的车站将提示警告。
5. **矢量徽标与颜色校验**：`color` 必须符合合法 Hex 格式，引用的 `svg` 需对应 `assets/svg/` 中的模板。

---

## 6. AI 任务处理规则与现有城市功能模板参考（强制执行）

AI Agent 在处理用户任务（如新增城市特性、扩展车站信息板模块、调整线网排版及装饰元素）时，**必须且只能严格参考现有成熟城市的标准化实现模板**，杜绝随意自创新格式：

### 6.0 🚨 多城共享层与「持续更新中的模块」

沈阳（`city/shenyang/`）、大连（`city/dalian/`）、长春（`city/changchun/`）、哈尔滨（`city/harbin/`）、
呼和浩特（`city/hohhot/`）五城共用一份位于 `core/shared/` 的**多城共享层**（已由原 `city/shenyang/shared/`
迁入 `core/shared/`）；福州（`city/fuzhou/`）与苏州（`city/suzhou/`）也按需接入了其中的行程规划链等能力。
上游开发团队建议：这类持续演进的功能**由各城市自行维护、不设为核心强制字段**。

- **完整清单、对外接口与开发约定**：[core/shared/README.md](core/shared/README.md)；
- 其中的**首末班车渲染、车站地图卡片、侧栏站名标题、提示卡片、站名题字、开通时刻、车站设施与
  出入口页签、反馈面板、行程规划、地图小工具**等模块仍在持续增补，各模块当前由哪些城市接入、
  以哪座城市为参考实现，均在该文档第二节与第三节列明；
- 若参与者想为自己的城市实现同类内容，**直接参考该文档标注的城市实现模式即可**，不必从零设计；
  新增共享能力后请同步更新该文档第二节与第三节。
- **命名约定**：这类自维护能力一律带 `cgo` / `CGo` 前缀（如 `window.CGoOpening`、
  `CGO_OPENING_SCHEDULE`、`.cgo-opening-*`、`data-cgo-*`，事件走 `cgo:` 命名空间），
  便于检索归属、避免与后续新增的同名标识符冲突。
  ⚠️ 但该前缀**不代表官方归属**——`cgo` 是项目统一命名空间，上游核心也在用
  （`CGoPathGeometry`、`CGoStationIcons`、`CGO_ASSET_VERSION`、`cgo-icon`）；
  区分核心与自维护要看**位置**：`core/` 为上游核心，`city/{city}/` 下为各城自维护内容。

### 6.1 现有城市几大核心功能模板参考
1. **自定义站名外观和线路标志图标**：
   - **推荐参考实现**：**沈阳样式**（`city/shenyang/shenyang.js` 与 `city/shenyang/style.css`）。
   - **核心技术模式**：
     - 在城市主脚本中实现 `getStationLabelStyle(station, stationId)`，为特殊换乘站应用呼出框（`"callout"`）与气泡引线排版（例如沈阳所有 `type: "tsf"` 换乘站启用 `callout` 引线）；
     - 通过局部 `MutationObserver` 监听车站信息板重新渲染，在车站标题前注入城市专属特色矢量地标徽章（如沈阳方城地标 `assets/fangcheng.svg`）；
     - 线路徽标优先复用 `assets/svg/icon@*.svg` 模板，并在 `data_lines.js` 中配置 `svgclr` / `svgtext` 动态调色。
2. **添加名胜古迹与文旅地标信息**：
   - **推荐参考实现**：**北京处理方式**（`city/beijing/modules/beijing_cultural.js` 与 `city/beijing/beijing.js`）。
   - **核心技术模式**：
     - 严格遵循车站信息板模块化注册规范，调用 `window.StationBoard.registerModule`；
     - 建立站名与历史名胜、古迹地标及游览路线的字典映射，利用 `shouldRender` 精确判定命中车站；
     - 默认挂载于 `'station-info'`（车站信息选项卡），排序设为 `order: 15`（置于车站类型后、运营公司前）；
     - **卡片标题与引导图标严格使用 `<cgo-icon name="tourist" size="14"></cgo-icon>`，严禁在 HTML 字符串中使用 emoji**。
3. **添加首末车运营时刻信息**：
   - **推荐参考实现**：**青岛处理方式**（`city/qingdao/data_timetable.js` 与 `city/qingdao/modules/qingdao_timetable.js`）。
   - **核心技术模式**：
     - 数据端在 `data_timetable.js` 中按线路方向、终点站、平日/节假日多维度规范收录首末车时刻矩阵；
     - 展示端在 `city/{city_id}/modules/` 下编写时刻表模块，将多方向列车发车时刻组织为响应式数据表格，挂载于 `'line-tab'`（线路选项卡）；
     - **表头、方向与辅助指引必须使用 `<cgo-icon name="time" size="14"></cgo-icon>` 与 `<cgo-icon name="arrow-right" size="12"></cgo-icon>`，严禁使用 emoji**。
4. **添加水域（海岸线、海湾、河道与湖泊等）**：
   - **推荐参考实现**：**青岛处理方式**（`city/qingdao/assets/qingdao_sea.svg` 与 `city/qingdao/data_scattered.js`）。
   - **核心技术模式**：
     - 在城市专属 `city/{city_id}/assets/` 下存放纯净的独立水域轮廓 SVG 矢量资源；
     - 在 `data_scattered.js` 中作为底图层装饰元素注入（`type: "svg"`, `layer: "background"`, `zIndex: 1`），精准配置大视口物理坐标原点 `(x, y)` 与 `width/height`；
     - 配合深色模式反转或透明度处理，保持核心渲染引擎（`core/script.js`）零侵入，杜绝在核心引擎中硬编码水域路径。
5. **添加规划与建设进度信息（规划图信息、建设进度、建设资讯、最新信息与预计开通运营安排）**：
   - **推荐参考实现**：**青岛处理方式**（`city/qingdao/data_construction.js`、`city/qingdao/modules/qingdao_construction.js` 与 `city/qingdao/modules/qingdao_engineering_name_notice.js`）。
   - **核心技术模式**：
     - **规划与在建底图拓扑**：在 `data_notopen.js` 中维护未开通/规划线路走向虚线，在 `data_stations.js` 中将规划及在建车站设为 `type: "no"`；
     - **建设进度与资讯数据建模**：在 `data_construction.js` 中按线路 ID 细化组织在建车站（主体结构施工/封顶、开挖深度、最新更新日期）及前后盾构区间（左线/右线贯通状态、工程名称与掘进资讯）；
     - **信息板模块动态挂载**：在 `city/{city_id}/modules/` 编写建设进度模块（注册于 `'line-tab'` 线路选项卡，`order: 24`），动态渲染“上一区间 ➔ 本站 ➔ 下一区间”的完整工程建设链路；
     - **工程暂用名与开通安排提示**：搭配工程名提示模块（如 `qingdao_engineering_name_notice.js`），对工程暂用名标注提示，并展示最新建设进展资讯与预计开通运营安排；
     - **状态标识与杜绝 Emoji**：已完成（绿）、建设中（黄）、未开始/待更新（灰）状态指示严格使用原生 CSS 颜色块与 CGoUI 矢量图标（如 `<cgo-icon name="warning" size="14"></cgo-icon>`、`<cgo-icon name="time" size="14"></cgo-icon>`、`<cgo-icon name="route" size="14"></cgo-icon>`），严禁使用 Emoji。

---

### 6.2 🚨 最重要图标规范：严格使用 CGoUI，严禁使用 Emoji！
- **基本要求**：所有界面输出、按钮、状态标签、图例、弹窗及车站信息板自定义模块中，**必须且只能使用 `<cgo-icon name="..." size="..."></cgo-icon>` 原生组件**。
- **严禁滥用 Emoji**：严禁在代码、HTML 模板、按钮文本及提示语中使用 Emoji 表情符号（如 🚇, 📍, 🏛️, ⏱️, ⏳, 🔄, 🚌, 🍼 等）。
- **降级界限**：**除非且仅当**在 CGoUI 官方图标库（`core/cgo-ui.js`）中实在匹配不到任何语义相近的合适图标时，方允许作为最后的降级手段。
- **常用 CGoUI 图标速查指引**：
  - 车站 / 地点 / 地标：`<cgo-icon name="location" size="14"></cgo-icon>`
  - 路线 / 线路走向：`<cgo-icon name="route" size="14"></cgo-icon>`
  - 列车 / 地铁车次：`<cgo-icon name="train" size="14"></cgo-icon>`
  - 时间 / 首末班时刻：`<cgo-icon name="time" size="14"></cgo-icon>`
  - 地图 / 导览概览：`<cgo-icon name="map" size="14"></cgo-icon>`
  - 换乘 / 连通节点：`<cgo-icon name="transfer" size="14"></cgo-icon>`
  - 出入口 / 进出站闸机：`<cgo-icon name="gate" size="14"></cgo-icon>`
  - 重点亮点 / 推荐特色：`<cgo-icon name="sparkle" size="14"></cgo-icon>`
  - 帮助 / 关于说明：`<cgo-icon name="help" size="14"></cgo-icon>` / `<cgo-icon name="info" size="14"></cgo-icon>`
  - 外部链接 / 跳转指引：`<cgo-icon name="external" size="13"></cgo-icon>` / `<cgo-icon name="arrow-right" size="12"></cgo-icon>`
  - 校验通过 / 成功状态：`<cgo-icon name="check-circle" size="14"></cgo-icon>`
  - 警告提示 / 在建工程：`<cgo-icon name="warning" size="14"></cgo-icon>`
- **城市官方徽标（City Logo）规范**：
  - **核心准则**：在多城市注册（`city/data.js`）与首页城市卡片中，**城市图标尽量不使用自定义 SVG，优先使用 CGoUI 内置城市图标**。
  - CGoUI 现已内置 42+ 个城市轨道交通官方单色矢量标志（如 `beijing`, `shanghai`, `guangzhou`, `shenzhen`, `chengdu`, `chongqing`, `wuhan`, `hangzhou`, `nanjing`, `xian`, `hongkong`, `taipei` 等）。
  - 若城市已在 CGoUI 中收录，`svglogo` 必须设为 `null`；只有在 CGoUI 库中确实没有该城市图标时，才允许在 `svglogo` 中使用自定义 SVG 字符串。

---

## 7. AI Agent 常见任务执行 SOP

### 7.0 🚨 提交纪律：提交时机一律由用户决定

- **未经用户明确指示，禁止执行 `git commit` / `git push`**（含 `git commit --amend`、`git reset` 等改写历史的操作）。
- 每完成一步（改数据、改代码、跑自检、升版本号等）先停下汇报改动与验证结果，**不要急着提交**；等用户明确说“提交”时再提交。
- 用户指示提交后，先跑该步对应的自检，再统一 `git add` + `git commit`；不要自行拆分、合并或改写提交。
- 多步任务可以在工作区连续修改并随时汇报，但提交节奏始终以用户指令为准。

### 任务 A：为项目移植新城市
根据用户情况选择以下两种路径之一：

#### 路径一：借助 OpenMap Editor 开放地图编辑器快速提取与编辑（推荐）
1. 引导用户启动本地静态服务并访问 `http://localhost:8080/editor/`；
2. 上传该城市的高清线路图图片、PDF 或 Adobe Illustrator (.ai) 文件；
3. 执行“视觉识图”或矢量解析，利用 8 方向轮盘排版并执行“45°/90°吸附”；
4. 点击“导出城市工程”，将代码交付给 Agent 或直接放置于 `city/{city_id}/` 下；
5. Agent 协助检查 `city/data.js` 注册表与 `sw.js` 缓存版本更新。

#### 路径二：纯手工编写与数据排版
1. **创建城市目录**：在 `city/` 下新建 `city/{city_id}/`，参考 `city/beijing/`、`city/shenyang/`、`city/qingdao/` 或 `city/hefei/` 准备各个 `data_*.js` 文件。
2. **注册城市**：在 `city/data.js` 的 `CITY_REGISTRY` 中添加新城市元数据。
3. **编写车站与线路**：按顺序填充 `data_stations.js` 和 `data_lines.js`。
4. **清理冗余教学注释（极重要）**：严格遵循铁律七，严禁复制北京示例中大段的 Schema 规范、字段字典、介绍段与移植小贴士，只保留新城市必需的业务注释（如坐标系说明），保持文件整洁清爽。
5. **引入脚本**：在 `main.html` 底部修改引入的城市脚本路径，或保留动态加载支持（通过 `main.html?city={city_id}` 动态访问）。
6. **更新离线缓存**：在 `sw.js` 的 `ASSETS_TO_CACHE` 中登记新城市资源并递增 `CACHE_NAME` 版本号。
7. **验证测试**：启动静态服务验证首页展示、卡片跳转及地图渲染与缩放。

### 任务 B：批量添加/修改站点与调整线路
1. **添加站点**：在 `data_stations.js` 添加车站对象，设置合理的 `(x, y)` 坐标与 `align` 对齐方式。
2. **连接线路**：在 `data_lines.js` 对应线路的 `stationIds` 中插入新站 ID，并同步向 `distances` 插入对应的站间距（注意数组长度校验）。
3. **检查防重叠**：若站名与线网相撞，调整 `align`（如 `top` 改为 `bottom-right`）并微调 `offset`。

### 任务 C：添加出站虚拟换乘
1. 打开 `data_virtual_transfers.js`。
2. 在 `VIRTUAL_FREE_TRANSFER_MAP` 中建立双向或单向连通 ID 关联：
   ```javascript
   const VIRTUAL_FREE_TRANSFER_MAP = {
       "M1205": ["M1308"],
       "M1308": ["M1205"]
   };
   ```

### 任务 D：为城市定制/新增车站信息板模块
1. **明确业务场景与槽位**：根据城市需要，选择定制文旅名胜、运行时刻、预计进站时间、换乘详情、接驳空间、站台结构、便民设施等内容；确定挂载目标（`'line-tab'`、`'station-info'`、`'header'`、`'footer'` 或自定义新 Tab）。
2. **编写模块脚本**：在 `city/{city_id}/modules/{module_name}.js` 中通过 `window.StationBoard.registerModule({...})` 编写渲染逻辑（返回标准 HTML 字符串）。
3. **在城市主脚本中同步引入与调度**：
   - 在 `city/{city_id}/{city_id}.js` 中通过 `document.write('<script src="' + folder + '/modules/{module_name}.js?v=' + v + '"><\/script>');` 同步加载；
   - 在城市对象的 `stationBoard.modules` 字典中配置模块的 `enabled`、`order` 与 `targetTab`。
4. **更新离线缓存**：将新模块文件登记至 `sw.js` 的 `ASSETS_TO_CACHE` 中，并递增 `CACHE_NAME` 版本号。
5. **验证测试**：启动本地服务器，点击对应车站，检查模块内容、事件交互及暗色/浅色模式适配。

---

## 8. 本地运行与调试方法

由于浏览器安全策略（CORS）限制，直接双击 `index.html` 或 `main.html` 无法通过 `file://` 协议加载模块与数据。请使用以下任一方式启动本地静态服务：

```bash
# 方式 1: 使用 npx serve (推荐)
npx serve .

# 方式 2: 使用 Python 3 内置服务器
python3 -m http.server 8080

# 方式 3: VS Code 安装 Live Server 插件后点击右下角 "Go Live"
```

浏览器访问对应端口（如 `http://localhost:8080` 或 `http://127.0.0.1:5500`）即可实时调试。

### ⚠️ 核心注意事项：Service Worker 缓存穿透与失效排查
- **必须更新缓存版本**：修改代码或数据后，务必递增 `sw.js` 中的 `CACHE_NAME` 版本号，**否则更改可能不会生效**。
- **排错第一思考**：如果出现了**“明明修改了代码，但在浏览器里反复刷新也毫无变化、怎么修改都不起作用”**的现象，**请务必首先思考是否是 Service Worker 缓存导致的可能性！**
- **调试推荐操作**：
  1. 按 `F12` 打开浏览器开发者工具，在 **Network（网络）** 标签页勾选 **`Disable cache (停用缓存)`**（只要 DevTools 保持打开，所有请求均直达最新文件）；
  2. 在 **Application（应用）-> Service Workers** 面板中勾选 **`Update on reload`**，或在调试期间直接点击 **`Unregister`** 注销 Service Worker；
  3. 执行硬性强制刷新：`Ctrl + F5`（Windows）或 `Cmd + Shift + R`（Mac）；
  4. 亦可在页面右上角「偏好设置」面板中点击「清除本地缓存并刷新」。
