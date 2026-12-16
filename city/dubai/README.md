# 迪拜轨道交通线路图

迪拜地铁红线（两条交路）与绿线，共 53 座车站（红线 35 座、绿线 20 座，Union 与 BurJuman 两站共用）。

| 线路 | ID | 交路 / 区间 | 车站 | 主色 |
|---|---|---|---:|---|
| 红线 | `DX-RED` | Centrepoint—Life Pharmacy（29 站）；Centrepoint—Expo 2020（31 站，两交路共用 25 站） | 35 | `#DC241F` |
| 绿线 | `DX-GRN` | E&—Creek | 20 | `#009530` |

## 数据来源与处理

- **站位与走向**：用户提供的 `迪拜.ai`。站位取 AI 中 53 个站圆圆心，整体平移 `x + 100 / y + 100`；线路走向按 AI 折线抽出，并在换乘站与分叉点补齐共享线路节点。红线两条交路中，靠下的分支终点为 Expo 2020；另一条主支终点为 Life Pharmacy。
- **站名**：英文、阿拉伯文站名取自 Wikipedia 的 Red Line、Green Line 当前站表；中文名为本图自行翻译（含品牌/地名译写）。主站名使用阿拉伯语，副站名使用「中文 + 英文」两行，与平壤的三行站名结构一致。
- **线路标识色**：红线 `#DC241F`、绿线 `#009530`，取自 Wikipedia 线路配色；线路标为按项目 220×150 标准版式制作的阿拉伯语/中文/英文三语转曲文字标（الخط الأحمر / 红线 / Red Line；الخط الأخضر / 绿线 / Green Line）。
- **城市主题色**：`#2D2F7A`；按项目深蓝/藏青主题规范，暗色模式使用白色 `#FFFFFF`。
- **徽标**：使用用户提供的 `logo_Dubai.svg`，已去除 Illustrator 根节点属性与 XML 头，颜色统一为 `currentColor`，存于 `assets/logo.svg`。
- **换乘与交路**：Union、BurJuman 分别共用 `DXR18`、`DXR19` 并采用同一坐标；红线以 `hasbranch: true` 建立两条交路，绿线为单线。
- **站名排版**：阿拉伯语按 RTL 显示；三语站名比中文双名城市更高，`style.css` 略微收紧行高与字号，并在阿拉伯语与中文之间增加 4px 间隔；密集站序按新的 `align` 用 `offset` 做少量横向/纵向避让。

## 站名与中文译写说明

- 英文/阿拉伯文使用当前维基百科站名，包含最新更名：National Paints（原 Jabal Ali）、Life Pharmacy（原 UAE Exchange）、Garmin、Al Fardan Exchange、Insurance Market 等。
- 中文为直接翻译或通行音译，例如： Centrepoint「中心点」、E&「阿联酋电信」、Airport Terminal 3/1「机场3号/1号航站楼」、Burj Khalifa/Dubai Mall「哈利法塔/迪拜购物中心」、Expo 2020「2020世博会」、DMCC「迪拜多商品中心」、National Paints「国家涂料」、Life Pharmacy「生命药房」。

## 待补

- 逐站站间距暂未取得官方数值，红绿线 `distances` 均为 `"??"`；如后续有官方里程，可按现有站序补齐。
- 当前未录入首末班车、出入口、文旅介绍等专属模块，使用通用站名、线路与换乘信息。

## 参考来源

- 用户提供的 `迪拜.ai`、`logo_Dubai.svg`。
- Wikipedia：[Red Line (Dubai Metro)](https://en.wikipedia.org/wiki/Red_Line_(Dubai_Metro))、[Green Line (Dubai Metro)](https://en.wikipedia.org/wiki/Green_Line_(Dubai_Metro))。
- RTA 官方地铁页面：<https://www.rta.ae/wps/portal/rta/ae/public-transport/dubai-metro>
- RTA 官方地铁/电车指南（线路图 PDF）：<https://rta.ae/links/rta-e-brochures/RTA-Metro-Tram-guide-en.pdf>
