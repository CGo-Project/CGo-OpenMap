/**
 * CGo OpenMap - PWA 渐进式离线缓存 Service Worker (sw.js)
 */

const CACHE_NAME = 'cgo-openmap-v270101.125501';
// 地图瓦片专用缓存：与静态资源版本无关，激活新版本时需保留
const TILE_CACHE_NAME = 'map-tiles-cache';
const ASSETS_TO_CACHE = [
    "./city/singapore/QUALITY_REVIEW.md",
    "./city/singapore/PR-READINESS.md",

    "./city/singapore/assets/brand/public-transport.svg",
    "./city/singapore/modules/sentosa-express.js",
    "./city/singapore/modules/service-patterns.js",
    "./city/singapore/assets/line/sentosa-express.svg",
    "./city/singapore/assets/brand/sentosa.svg",
    "./city/singapore/assets/fonts/SingaporeChinese-Regular.woff",
    "./city/singapore/assets/fonts/SingaporeChinese-Bold.woff",
    "./city/singapore/assets/fonts/OFL-NotoSansCJK.txt",
    "./city/singapore/assets/line/BP.svg",
    "./city/singapore/assets/line/CCL.svg",
    "./city/singapore/assets/line/DTL.svg",
    "./city/singapore/assets/line/EWL.svg",
    "./city/singapore/assets/line/NEL.svg",
    "./city/singapore/assets/line/NSL.svg",
    "./city/singapore/assets/line/PTC.svg",
    "./city/singapore/assets/line/STC.svg",
    "./city/singapore/assets/line/TEL.svg",
    "./city/singapore/MAINTAINER_GUIDE.md",
    "./city/singapore/FONT-NOTICE.md",
    "./city/singapore/assets/water-light.svg",
    "./city/singapore/assets/water-dark.svg",
    "./city/singapore/assets/fonts/Lato-Regular.ttf",
    "./city/singapore/assets/fonts/Lato-Bold.ttf",
    "./city/singapore/assets/fonts/OFL.txt",
    "./city/singapore/modules/unpaid-transfer.js",
    "./city/singapore/data_reference_geometry.js",
    "./city/singapore/modules/airport-shuttle.js",
    "./city/singapore/modules/construction.js",
    "./city/singapore/data_construction.js",
    "./city/singapore/data_legend.js",
    "./city/singapore/data_stations.js",
    "./city/singapore/singapore.js",
    "./city/singapore/style.css",
    "./city/singapore/data_virtual_transfers.js",
    "./city/singapore/data_scattered.js",
    "./city/singapore/data_timetable.js",
    "./city/singapore/data_notopen.js",
    "./city/singapore/data_lines.js",
    "./city/singapore/stacard/script.js",
    "./city/singapore/station_geo.json",

    // 页面与入口
    './',
    './index.html',
    './main.html',
    './core/portal-data.js',
    './core/portal-view.js',
    './core/portal-map-data.js',
    './core/portal-map.js',
    './core/portal-map-admin1-data.js',
    './core/mobile-sheet.js',
    './core/panel-tab-swipe.js',
    './readme.html',
    './privacy.html',
    './offline.html',
    './CONTRIBUTING.md',
    './PORTING.md',
    './QUICKSTART.md',
    './docs/QUALITY_STANDARDS.md',

    // 样式表
    './css/style.css',
    './css/cgo_clr.css',
    './css/cgo_element.css',
    './css/cgo_ui.css',
    './css/cgo_components.css',
    './core/cgo-wm/styles.css',
    './css/cgowm-openmap.css',

    // CGoWM 统一窗口管理系统与适配层
    './core/cgo-wm/addons.js',
    './core/cgo-wm/bridge.js',
    './core/cgo-wm/constants.js',
    './core/cgo-wm/dialogs.js',
    './core/cgo-wm/emitter.js',
    './core/cgo-wm/flags.js',
    './core/cgo-wm/global.js',
    './core/cgo-wm/index.js',
    './core/cgo-wm/layout-tree.js',
    './core/cgo-wm/manager.js',
    './core/cgo-wm/sanitize.js',
    './core/cgo-wm/sheet-controller.js',
    './core/cgo-wm/sidebar-state.js',
    './core/cgo-wm/storage.js',
    './core/cgo-wm/utils.js',
    './core/cgo-wm/workspace.js',
    './core/cgowm-adapter.js',
    './core/cgowm-dialogs.js',
    './core/markdown-viewer.js',

    // 核心通用 JS 库
    './core/cgo-ui.js',
    './core/pwa-viewport.js',
    './core/tool-theme.js',
    './core/station-board.js',
    './core/image-viewer.js',
    './core/station-addons.js',
    './core/script.js',
    './core/city-neighbors.js',
    './core/map3-host-bridge.js',
    './core/help.js',
    './core/path-geometry.js',
    './core/line-routing.js',
    './core/station-icons.js',
    './core/a11y.js',
    './core/settings.js',
    './core/notice.js',

    // 城市配置与业务数据 (示例：北京)
    './city/data.js',
    './city/beijing/beijing.js',
    './city/beijing/style.css',
    './city/beijing/modules/beijing_cultural.js',
    './city/beijing/stacard/script.js',
    './city/beijing/data_stations.js',
    './city/beijing/data_lines.js',
    './city/beijing/data_virtual_transfers.js',
    './city/beijing/data_scattered.js',
    './city/beijing/data_notopen.js',
    './city/beijing/data_legend.js',
    './city/beijing/data_timetable.js',
    './city/beijing/amap_data.json',
    './city/beijing/staname.csv',
    './city/beijing/assets/compass.svg',
    './city/beijing/assets/gate.svg',

    // 城市配置与业务数据 (beijing_plan)
    './city/beijing_plan/beijing_plan.js',
    './city/beijing_plan/style.css',
    './city/beijing_plan/data_stations.js',
    './city/beijing_plan/data_lines.js',
    './city/beijing_plan/data_legend.js',
    './city/beijing_plan/data_notopen.js',
    './city/beijing_plan/data_scattered.js',
    './city/beijing_plan/data_timetable.js',
    './city/beijing_plan/data_virtual_transfers.js',
    './city/beijing_plan/assets/line_A.svg',
    './city/beijing_plan/assets/line_C.svg',
    './city/beijing_plan/assets/line_D.svg',
    './city/beijing_plan/assets/line_E.svg',
    './city/beijing_plan/assets/line_F.svg',
    './city/beijing_plan/assets/line_G.svg',
    './city/beijing_plan/assets/line_H.svg',
    './city/beijing_plan/assets/line_L.svg',
    './city/beijing_plan/assets/line_M.svg',
    './city/beijing_plan/assets/line_N.svg',
    './city/beijing_plan/assets/line_P.svg',
    './city/beijing_plan/assets/line_R.svg',
    './city/beijing_plan/assets/line_S.svg',
    './city/beijing_plan/assets/line_T.svg',
    './city/beijing_plan/assets/line_Y.svg',
    './city/beijing_plan/assets/line_LF.svg',
    './city/beijing_plan/assets/line_JL.svg',
    './city/beijing_plan/assets/line_JW.svg',
    './city/beijing_plan/assets/line_NW.svg',
    './city/beijing_plan/assets/line_R1.svg',
    './city/beijing_plan/assets/line_X.svg',
    './city/beijing_plan/assets/line_1719.svg',
    './city/beijing_plan/assets/line_M101.svg',
    './city/beijing_plan/assets/line_M102.svg',
    './city/beijing_plan/assets/line_M103.svg',
    './city/beijing_plan/assets/line_M104.svg',
    './city/beijing_plan/assets/line_R4S.svg',
    './city/beijing_plan/assets/line_T1.svg',
    './city/beijing_plan/stacard/script.js',
    './city/beijing_plan/staname.csv',



    // 城市配置与业务数据 (taizhou)
    './city/taizhou/taizhou.js',
    './city/taizhou/data_stations.js',
    './city/taizhou/data_lines.js',
    './city/taizhou/data_legend.js',
    './city/taizhou/data_notopen.js',
    './city/taizhou/data_scattered.js',
    './city/taizhou/data_timetable.js',
    './city/taizhou/data_virtual_transfers.js',
    './city/taizhou/staname.csv',
    './city/taizhou/assets/logo.svg',
    './city/taizhou/stacard/script.js',

    // 城市配置与业务数据 (huangshi)
    './city/huangshi/huangshi.js',
    './city/huangshi/data_stations.js',
    './city/huangshi/data_lines.js',
    './city/huangshi/data_legend.js',
    './city/huangshi/data_notopen.js',
    './city/huangshi/data_scattered.js',
    './city/huangshi/data_timetable.js',
    './city/huangshi/data_virtual_transfers.js',
    './city/huangshi/staname.csv',
    './city/huangshi/assets/logo.svg',
    './city/huangshi/stacard/script.js',

    // 城市配置与业务数据 (huaian)
    './city/huaian/huaian.js',
    './city/huaian/data_stations.js',
    './city/huaian/data_lines.js',
    './city/huaian/data_legend.js',
    './city/huaian/data_notopen.js',
    './city/huaian/data_scattered.js',
    './city/huaian/data_timetable.js',
    './city/huaian/data_virtual_transfers.js',
    './city/huaian/staname.csv',
    './city/huaian/assets/logo.svg',
    './city/huaian/stacard/script.js',

    // 城市配置与业务数据 (tianshui)
    './city/tianshui/tianshui.js',
    './city/tianshui/data_stations.js',
    './city/tianshui/data_lines.js',
    './city/tianshui/data_legend.js',
    './city/tianshui/data_notopen.js',
    './city/tianshui/data_scattered.js',
    './city/tianshui/data_timetable.js',
    './city/tianshui/data_virtual_transfers.js',
    './city/tianshui/staname.csv',
    './city/tianshui/assets/logo.svg',
    './city/tianshui/stacard/script.js',

    // 城市配置与业务数据 (jiaxing)
    './city/jiaxing/jiaxing.js',
    './city/jiaxing/data_stations.js',
    './city/jiaxing/data_lines.js',
    './city/jiaxing/data_legend.js',
    './city/jiaxing/data_notopen.js',
    './city/jiaxing/data_scattered.js',
    './city/jiaxing/data_timetable.js',
    './city/jiaxing/data_virtual_transfers.js',
    './city/jiaxing/staname.csv',
    './city/jiaxing/assets/logo.svg',
    './city/jiaxing/stacard/script.js',

    // 城市配置与业务数据 (示例：三亚)
    './city/sanya/sanya.js',
    './city/sanya/data_legend.js',
    './city/sanya/data_lines.js',
    './city/sanya/data_notopen.js',
    './city/sanya/data_scattered.js',
    './city/sanya/data_stations.js',
    './city/sanya/data_timetable.js',
    './city/sanya/data_virtual_transfers.js',
    './city/sanya/assets/logo.svg',
    './city/sanya/stacard/script.js',

    // 城市配置与业务数据 (示例：南平)
    './city/nanping/nanping.js',
    './city/nanping/data_legend.js',
    './city/nanping/data_lines.js',
    './city/nanping/data_notopen.js',
    './city/nanping/data_scattered.js',
    './city/nanping/data_stations.js',
    './city/nanping/data_timetable.js',
    './city/nanping/data_virtual_transfers.js',
    './city/nanping/assets/logo.svg',
    './city/nanping/stacard/script.js',

    // 城市配置与业务数据 (示例：辽源)
    './city/liaoyuan/liaoyuan.js',
    './city/liaoyuan/data_legend.js',
    './city/liaoyuan/data_lines.js',
    './city/liaoyuan/data_notopen.js',
    './city/liaoyuan/data_scattered.js',
    './city/liaoyuan/data_stations.js',
    './city/liaoyuan/data_timetable.js',
    './city/liaoyuan/data_virtual_transfers.js',
    './city/liaoyuan/stacard/script.js',

    // 城市配置与业务数据 (示例：文山)
    './city/wenshan/wenshan.js',
    './city/wenshan/data_legend.js',
    './city/wenshan/data_lines.js',
    './city/wenshan/data_notopen.js',
    './city/wenshan/data_scattered.js',
    './city/wenshan/data_stations.js',
    './city/wenshan/data_timetable.js',
    './city/wenshan/data_virtual_transfers.js',
    './city/wenshan/stacard/script.js',

    // 城市配置与业务数据 (示例：澳門)
    './city/macau/macau.js',
    './city/macau/data_legend.js',
    './city/macau/data_lines.js',
    './city/macau/data_notopen.js',
    './city/macau/data_scattered.js',
    './city/macau/data_stations.js',
    './city/macau/data_timetable.js',
    './city/macau/data_virtual_transfers.js',
    './city/macau/assets/logo.svg',
    './city/macau/assets/lrt-hengqin.svg',
    './city/macau/assets/lrt-seacpai.svg',
    './city/macau/assets/lrt-taipa.svg',
    './city/macau/stacard/script.js',
    // 城市配置与业务数据 (示例：上海)
    './city/shanghai/shanghai.js',
    './city/shanghai/style.css',
    './city/shanghai/stacard/script.js',
    './city/shanghai/data_stations.js',
    './city/shanghai/data_lines.js',
    './city/shanghai/data_virtual_transfers.js',
    './city/shanghai/data_scattered.js',
    './city/shanghai/data_notopen.js',
    './city/shanghai/data_legend.js',
    './city/shanghai/data_timetable.js',
    './city/shanghai/data_urls.js',
    './city/shanghai/amap_data.json',
    './city/shanghai/staname.csv',
    './city/shanghai/assets/icon-railway.svg',
    './city/shanghai/assets/icon-airport.svg',
    './city/shanghai/assets/icon-maglev.svg',

    // 城市配置与业务数据 (沈阳)
    './city/shenyang/shenyang.js',
    './city/shenyang/modules/shenyang_map.js',
    './city/shenyang/modules/shenyang_station_board.js',
    './city/shenyang/modules/shenyang_station_title.js',
    './city/shenyang/modules/shenyang_cultural.js',
    './city/shenyang/modules/shenyang_service_info.js',
    './city/shenyang/modules/shenyang_calligraphy.js',
    './city/shenyang/modules/shenyang_facilities.js',
    './city/shenyang/modules/shenyang_exits.js',
    './city/shenyang/stacard/script.js',
    './city/shenyang/stacard/data.js',
    './city/shenyang/data_calligraphy.js',
    './city/shenyang/data_facilities.js',
    './city/shenyang/data_exits.js',
    './city/shenyang/data_stations.js',
    './city/shenyang/data_lines.js',
    './city/shenyang/data_virtual_transfers.js',
    './city/shenyang/data_scattered.js',
    './city/shenyang/data_notopen.js',
    './city/shenyang/data_construction.js',
    './city/shenyang/modules/shenyang_construction.js',
    './city/shenyang/data_opening.js',
    './city/shenyang/data_opening_history.js',
    './city/shenyang/data_legend.js',
    './city/shenyang/data_timetable.js',
    './core/shared/route/loop-direction.js',
    './core/shared/base/geo-estimate.js',
    './core/shared/station/timetable-renderer.js',
    './core/shared/station/stacard-engine.js',
    './core/shared/base/station-title.js',
    './core/shared/base/rdot-label.js',
    './core/shared/base/viewport-inset.js',
    // 分享卡（车站卡 / 行程卡）：DOM → canvas 海报 + 弹窗三动作，六城共用
    './core/shared/base/svg-raster.js',
    './core/shared/base/poster.js',
    './core/shared/base/share-card.js',
    './core/shared/base/share-card.css',
    './core/shared/station/tip-card.js',
    './core/shared/base/label-active.js',
    './core/shared/base/tram-label-scale.js',
    './core/shared/station/adjacent-jump.js',
    './core/shared/station/adjacent-jump.css',
    './core/shared/station/calligraphy.js',
    './core/shared/station/calligraphy.css',
    './core/shared/station/facilities.js',
    './core/shared/station/facilities.css',
    // 建设进度（共享层）：数据/信息卡 + 专题图（沈阳试点，后续城市复用）
    './core/shared/construction/construction.js',
    './core/shared/construction/construction.css',
    './core/shared/construction/construction-progress-map.js',
    './core/shared/construction/construction-progress-map.css',
    './city/dalian/data_construction.js',
    './city/dalian/modules/dalian_construction.js',
    './city/changchun/data_construction.js',
    './city/changchun/modules/changchun_construction.js',
    './core/shared/station/exit-vertical.js',
    './core/shared/station/exits.js',
    './core/shared/station/exit-search.js',
    './city/shenyang/data_hotspots.js',
    './city/dalian/data_hotspots.js',
    './city/changchun/data_hotspots.js',
    './city/harbin/data_hotspots.js',
    './city/hohhot/data_hotspots.js',
    './core/shared/station/exits.css',
    './core/shared/feedback/feedback.js',
    './core/shared/feedback/feedback.css',
    './core/shared/station/opening-schedule.js',
    './core/shared/station/opening-schedule.css',
    './core/shared/station/rename-schedule.js',
    // 行程规划（三城共用）：线路接续声明解析 / 数据构建器 / 规划内核 / 面板
    './core/shared/station/line-link.js',
    './core/shared/route/route-data.js',
    './core/shared/route/route-planner.js',
    './core/shared/route/route-panel.js',
    './core/shared/route/route-panel.css',
    // 行程面板的按需脚本：面板图标与「站点搜索」，由各城 route-panel 之前顺序加载
    './core/shared/route/route-panel-icons.js',
    './core/shared/route/route-panel-search.js',
    // 跨城市「查找最近车站」（三城共用）：接管核心 LBS 的 confirm，改用 cgo-modal 三选一
    './core/shared/station/nearest-station.js',
    './core/shared/station/nearest-station.css',
    // 固定侧栏「浮岛卡片」改造（三城共用）：几何跟随标题栏浮岛、卡片等距、标题栏线路标
    './core/shared/base/sidebar-refit.js',
    './core/shared/base/sidebar-refit.css',
    // 车站详情卡片的 Tier B 液态玻璃底板（由 sidebar-refit.js 一并注入）
    './core/shared/base/station-panel-glass.css',
    // 地图小工具（东北四市共用）：票价图 / 等时圈，入口在「查找最近车站」按钮下方
    './core/shared/tools/map-tools.js',
    './core/shared/tools/map-tools-color.js',
    './core/shared/tools/map-tools.css',
    // 线网发展史（沈阳）：按开通沿革把线网逐段「长」出来，作为免选站工具挂进地图小工具。
    // 三层结构：内核 + 状态计算（model）+ 视频导出（export），按此顺序加载，经 window.CGoOpeningHistoryShared 互通
    './core/shared/tools/opening-history.js',
    './core/shared/tools/opening-history.model.js',
    './core/shared/tools/opening-history.export.js',
    './core/shared/tools/opening-history.css',
    // 第三方（非本仓编写）：MP4 封装器，仅「导出视频」时按需注入；MIT，版权与许可见同目录 LICENSE 文本
    './core/shared/tools/vendor/mp4-muxer.min.js',
    // 第三方（非本仓编写）：二维码生成，仅打开分享卡时按需注入；MIT，见同目录 qrcode-generator.LICENSE.txt
    './core/shared/tools/vendor/qrcode-generator.js',
    './city/shenyang/amap_data.json',
    './city/shenyang/staname.csv',
    './city/shenyang/style.css',
    './city/shenyang/assets/airport.svg',
    './city/shenyang/assets/compass.svg',
    './city/shenyang/assets/fangcheng.svg',
    './city/shenyang/assets/fangcheng_mono.svg',
    './city/shenyang/assets/hntram.svg',
    './city/shenyang/assets/railway.svg',
    './city/shenyang/assets/transfer-badge.svg',
    './city/shenyang/assets/tram-5.svg',

    // ── 站名题字图（沈阳，67 张 / 合计约 5.7 MB）刻意「不」预缓存 ─────────────
    // 一次访问通常只会看到 1~2 个题字站，全量预拉等于让首访白白下载几 MB。
    // 静态资源的 fetch 策略本就是「精确命中缓存 → 未命中则网络拉取并回填」，
    // 故把它们从本清单移出即自动变成按需缓存：看过才下载，之后离线可用；
    // 某站没有题字图时模块会回退标准中英文标题，不影响可用性。
    // ⚠️ 替换题字图后仍须递增 CACHE_NAME：旧缓存靠版本号整体作废，
    //    而题字图的 URL 上没有 ?v= 可以穿透缓存。
    // 城市配置与业务数据 (合肥)
    './city/hefei/hefei.js',
    './city/hefei/modules/hefei_timetable.js',
    './city/hefei/modules/hefei_cultural.js',
    './city/hefei/stacard/script.js',
    './city/hefei/data_stations.js',
    './city/hefei/data_lines.js',
    './city/hefei/data_virtual_transfers.js',
    './city/hefei/data_scattered.js',
    './city/hefei/assets/railway.svg',
    './city/hefei/data_notopen.js',
    './city/hefei/data_legend.js',
    './city/hefei/data_timetable.js',
    './city/hefei/amap_data.json',
    './city/hefei/staname.csv',

    // 城市配置与业务数据 (悉尼)
    './city/sydney/sydney.js',
    './city/sydney/style.css',
    './city/sydney/stacard/script.js',
    './city/sydney/data_stations.js',
    './city/sydney/data_lines.js',
    './city/sydney/data_virtual_transfers.js',
    './city/sydney/data_scattered.js',
    './city/sydney/data_notopen.js',
    './city/sydney/data_legend.js',
    './city/sydney/data_timetable.js',
    './city/sydney/staname.csv',
    './city/sydney/assets/sydney_deco.svg',
    './city/sydney/assets/PublicSans-var-latin.woff2',
    './assets/fonts/SourceHanSansSC-rare-ext-400.woff2',
    './assets/fonts/SourceHanSansSC-rare-ext-500.woff2',
    './assets/fonts/SourceHanSansSC-rare-ext-700.woff2',
    './city/sydney/assets/line/T1.svg',
    './city/sydney/assets/line/T2.svg',
    './city/sydney/assets/line/T3.svg',
    './city/sydney/assets/line/T4.svg',
    './city/sydney/assets/line/T5.svg',
    './city/sydney/assets/line/T6.svg',
    './city/sydney/assets/line/T7.svg',
    './city/sydney/assets/line/T8.svg',
    './city/sydney/assets/line/T9.svg',
    './city/sydney/assets/line/M1.svg',
    './city/sydney/assets/line/CONV.svg',
    './city/sydney/assets/line/MW.svg',
    './city/sydney/assets/line/WSA.svg',

    // 城市配置与业务数据 (香港)
    './city/hongkong/hongkong.js',
    './city/hongkong/style.css',
    './city/hongkong/stacard/script.js',
    './city/hongkong/data_stations.js',
    './city/hongkong/data_lines.js',
    './city/hongkong/data_virtual_transfers.js',
    './city/hongkong/data_scattered.js',
    './city/hongkong/data_notopen.js',
    './city/hongkong/data_legend.js',
    './city/hongkong/data_timetable.js',
    './city/hongkong/staname.csv',
    './city/hongkong/data_fares.js',
    './city/hongkong/data_buses.js',
    './city/hongkong/assets/hongkong_deco.svg',
    './city/hongkong/assets/line/AEL.svg',
    './city/hongkong/assets/line/DRL.svg',
    './city/hongkong/assets/line/EAL.svg',
    './city/hongkong/assets/line/ISL.svg',
    './city/hongkong/assets/line/KTL.svg',
    './city/hongkong/assets/line/SIL.svg',
    './city/hongkong/assets/line/TKL.svg',
    './city/hongkong/assets/line/TWL.svg',
    './city/hongkong/assets/line/TML.svg',
    './city/hongkong/assets/line/TCL.svg',
    './city/hongkong/assets/line/LR.svg',
    './city/hongkong/assets/line/HSR.svg',

    // 城市配置与业务数据 (深圳)
    './city/shenzhen/shenzhen.js',
    './city/shenzhen/style.css',
    './city/shenzhen/stacard/script.js',
    './city/shenzhen/data_stations.js',
    './city/shenzhen/data_lines.js',
    './city/shenzhen/data_virtual_transfers.js',
    './city/shenzhen/data_scattered.js',
    './city/shenzhen/data_notopen.js',
    './city/shenzhen/data_legend.js',
    './city/shenzhen/data_timetable.js',
    './city/shenzhen/assets/shenzhen_deco.svg',
    './city/shenzhen/assets/line/L6B.svg',
    './city/shenzhen/amap_data.json',

    // 城市配置与业务数据 (青岛)
    './city/qingdao/qingdao.js',
    './city/qingdao/style.css',
    './city/qingdao/stacard/script.js',
    './city/qingdao/data_stations.js',
    './city/qingdao/data_lines.js',
    './city/qingdao/data_virtual_transfers.js',
    './city/qingdao/data_scattered.js',
    './city/qingdao/data_notopen.js',
    './city/qingdao/data_legend.js',
    './city/qingdao/data_timetable.js',
    './city/qingdao/data_station_names.js',
    './city/qingdao/data_interval_times.js',
    './city/qingdao/data_construction.js',
    './city/qingdao/modules/qingdao_interval_times.js',
    './city/qingdao/modules/qingdao_station_name_history.js',
    './city/qingdao/modules/qingdao_construction_progress_map.js',
    './city/qingdao/modules/qingdao_travel_guide.js',
    './city/qingdao/modules/qingdao_engineering_name_notice.js',
    './city/qingdao/modules/qingdao_timetable.js',
    './city/qingdao/modules/qingdao_construction.js',
    './city/qingdao/modules/qingdao_line_badges.js',
    './city/qingdao/amap_data.json',
    './city/qingdao/staname.csv',
    './city/qingdao/assets/qingdao_sea.svg',
    './city/qingdao/assets/compass.svg',
    './city/qingdao/assets/Aircraft.svg',
    './city/qingdao/assets/China_Railway.svg',
    './city/qingdao/assets/Long_Distance_Bus.svg',
    './city/qingdao/assets/Ship.svg',
    './city/qingdao/assets/Streetcar.svg',

    // 城市配置与业务数据 (大连)
    './city/dalian/dalian.js',
    './city/dalian/modules/dalian_map.js',
    './city/dalian/modules/dalian_timetable.js',
    './city/dalian/modules/dalian_transfers.js',
    './city/dalian/modules/dalian_station_title.js',
    './city/dalian/modules/dalian_facilities.js',
    './city/dalian/modules/dalian_exits.js',
    './city/dalian/stacard/script.js',
    './city/dalian/data_stations.js',
    './city/dalian/data_lines.js',
    './city/dalian/data_opening_history.js',
    './city/dalian/data_virtual_transfers.js',
    './city/dalian/data_scattered.js',
    './city/dalian/data_notopen.js',
    './city/dalian/data_opening.js',
    './city/dalian/data_legend.js',
    './city/dalian/data_timetable.js',
    './city/dalian/data_facilities.js',
    './city/dalian/data_exits.js',
    './city/dalian/amap_data.json',
    './city/dalian/assets/compass.svg',
    './city/dalian/assets/dalian_sea.svg',
    './city/dalian/assets/tram-201-interval.svg',
    './city/dalian/assets/tram-201.svg',
    './city/dalian/assets/tram-202.svg',

    // 城市配置与业务数据 (长春)
    './city/changchun/changchun.js',
    './city/changchun/modules/changchun_service_info.js',
    './city/changchun/modules/changchun_station_title.js',
    './city/changchun/modules/changchun_facilities.js',
    './city/changchun/modules/changchun_exits.js',
    './city/changchun/stacard/script.js',
    './city/changchun/data_stations.js',
    './city/changchun/data_lines.js',
    './city/changchun/data_opening_history.js',
    './city/changchun/data_virtual_transfers.js',
    './city/changchun/data_scattered.js',
    './city/changchun/data_notopen.js',
    './city/changchun/data_opening.js',
    './city/changchun/data_legend.js',
    './city/changchun/data_timetable.js',
    './city/changchun/data_facilities.js',
    './city/changchun/data_exits.js',
    './city/changchun/staname.csv',
    './city/changchun/amap_data.json',
    './city/changchun/assets/airport.svg',
    './city/changchun/assets/ccgj.svg',
    './city/changchun/assets/railway.svg',
    './city/changchun/assets/transfer-badge.svg',
    './city/changchun/assets/tram-54.svg',
    './city/changchun/assets/tram-55.svg',

    // 城市配置与业务数据 (福州)
    './city/fuzhou/fuzhou.js',
    './city/fuzhou/modules/fuzhou_timetable.js',
    './city/fuzhou/modules/fuzhou_site_space.js',
    './city/fuzhou/modules/fuzhou_cultural.js',
    './city/fuzhou/modules/fuzhou_airport.js',
    './city/fuzhou/modules/fuzhou_railway.js',
    './city/fuzhou/modules/fuzhou_express_service.js',
    './city/fuzhou/modules/fuzhou_route_schemes.js',
    './city/fuzhou/stacard/script.js',
    './city/fuzhou/data_stations.js',
    './city/fuzhou/data_lines.js',
    './city/fuzhou/data_virtual_transfers.js',
    './city/fuzhou/data_scattered.js',
    './city/fuzhou/data_notopen.js',
    './city/fuzhou/data_legend.js',
    './city/fuzhou/data_timetable.js',
    './city/fuzhou/data_site_space.js',
    './city/fuzhou/data_search_pinyin.js',
    './city/fuzhou/data_opening_history.js',
    // 官方站间票价表（官网「票价线路查询」接口抓取，10302 组）
    './city/fuzhou/data_official_fare.js',
    './city/fuzhou/data_express.js',
    // 文旅景点名录（含建库时算好的最近车站与直线距离）
    './city/fuzhou/data_attractions.js',
    './city/fuzhou/staname.csv',
    './city/fuzhou/amap_data.json',
    './city/fuzhou/assets/fuzhou_sea.svg',
    // 水域层的枢纽徽标（国铁车站 / 机场）：官方线路图图例的图标
    './city/fuzhou/assets/fuzhou_railway.svg',
    './city/fuzhou/assets/fuzhou_airport.svg',

    // 城市配置与业务数据 (苏州)
    './city/suzhou/suzhou.js',
    './city/suzhou/stacard/script.js',
    './city/suzhou/amap_data.json',
    './city/suzhou/data_stations.js',
    './city/suzhou/data_lines.js',
    './city/suzhou/data_virtual_transfers.js',
    './city/suzhou/data_scattered.js',
    './city/suzhou/data_notopen.js',
    './city/suzhou/data_legend.js',
    './city/suzhou/data_timetable.js',
    './city/suzhou/data_station_info.js',
    './city/suzhou/modules/suzhou_station_info.js',
    './city/suzhou/modules/suzhou_timetable.js',
    './city/suzhou/staname.csv',
    // 高新有轨电车线路徽标
    './city/suzhou/assets/tram-1.svg',
    './city/suzhou/assets/tram-2.svg',

    // 青岛线路徽标（核心统一从根目录 assets/svg/ 读取）
    './assets/svg/icon@01.svg', './assets/svg/icon@02.svg',
    './assets/svg/icon@03.svg',
    './assets/svg/icon@04.svg',
    './assets/svg/icon@05.svg',
    './assets/svg/icon@06.svg',
    './assets/svg/icon@07.svg',
    './assets/svg/icon@08.svg',
    './assets/svg/icon@09.svg',
    './assets/svg/icon@15.svg',
    './assets/svg/icon@lg.svg',
    './assets/svg/icon@xha.svg',

    // 城市配置与业务数据 (兰州)
    './city/lanzhou/lanzhou.js',
    './city/lanzhou/style.css',
    './city/lanzhou/stacard/script.js',
    './city/lanzhou/data_stations.js',
    './city/lanzhou/data_lines.js',
    './city/lanzhou/data_virtual_transfers.js',
    './city/lanzhou/data_scattered.js',
    './city/lanzhou/data_notopen.js',
    './city/lanzhou/data_legend.js',
    './city/lanzhou/data_timetable.js',
    './city/lanzhou/data_full_timetable.js',
    './city/lanzhou/data_station_names.js',
    './city/lanzhou/modules/lanzhou_station_names.js',
    './city/lanzhou/modules/lanzhou_timetable.js',
    './city/lanzhou/modules/lanzhou_full_timetable.js',
    './city/lanzhou/modules/lanzhou_travel_guide.js',
    './city/lanzhou/modules/lanzhou_operation_status.js',
    './city/lanzhou/modules/lanzhou_fare_table.js',
    './city/lanzhou/staname.csv',
    './city/lanzhou/amap_data.json',
    './city/lanzhou/assets/lanzhou_river.svg',
    './city/lanzhou/assets/pricetable.jpg',

    // 城市配置与业务数据 (哈尔滨)
    './city/harbin/harbin.js',
    './city/harbin/modules/harbin_line_badges.js',
    './city/harbin/modules/harbin_map.js',
    './city/harbin/modules/harbin_station_title.js',
    './city/harbin/modules/harbin_exits.js',
    './city/harbin/stacard/script.js',
    './city/harbin/data_stations.js',
    './city/harbin/data_lines.js',
    './city/harbin/data_opening_history.js',
    './city/harbin/data_virtual_transfers.js',
    './city/harbin/data_scattered.js',
    './city/harbin/data_legend.js',
    './city/harbin/data_timetable.js',
    './city/harbin/data_exits.js',
    './city/harbin/data_notopen.js',
    './city/harbin/staname.csv',
    './city/harbin/amap_data.json',
    './city/harbin/assets/songhuajiang.svg',

    // 城市配置与业务数据 (呼和浩特)
    './city/hohhot/hohhot.js',
    './city/hohhot/style.css',
    './city/hohhot/modules/hohhot_mongolian.js',
    './city/hohhot/modules/hohhot_station_board.js',
    './city/hohhot/modules/hohhot_timetable.js',
    './city/hohhot/modules/hohhot_facilities.js',
    './city/hohhot/modules/hohhot_exits.js',
    './city/hohhot/stacard/script.js',
    './city/hohhot/data_stations.js',
    './city/hohhot/data_lines.js',
    './city/hohhot/data_opening_history.js',
    './city/hohhot/data_virtual_transfers.js',
    './city/hohhot/data_scattered.js',
    './city/hohhot/data_legend.js',
    './city/hohhot/data_timetable.js',
    './city/hohhot/data_notopen.js',
    './city/hohhot/data_facilities.js',
    './city/hohhot/data_exits.js',
    './city/hohhot/staname.csv',
    './city/hohhot/amap_data.json',
    // 呼和浩特线路徽标（微圆角方标 + 中文/蒙文/英文三行）
    './city/hohhot/assets/line-1.svg',
    './city/hohhot/assets/line-2.svg',

    // 福州线路徽标
    './assets/svg/icon@fz_BE.svg',
    './assets/svg/icon@bh.svg',

    // 城市配置与业务数据 (石家庄)
    './city/shijiazhuang/shijiazhuang.js',
    './city/shijiazhuang/data_stations.js',
    './city/shijiazhuang/data_lines.js',
    './city/shijiazhuang/data_legend.js',
    './city/shijiazhuang/data_notopen.js',
    './city/shijiazhuang/data_timetable.js',
    './city/shijiazhuang/data_virtual_transfers.js',
    './city/shijiazhuang/data_scattered.js',
    './city/shijiazhuang/staname.csv',
    './city/shijiazhuang/modules/shijiazhuang_cultural.js',
    './city/shijiazhuang/stacard/script.js',
    './city/shijiazhuang/style.css',


    // 城市配置与业务数据 (南京)
    './city/nanjing/nanjing.js',
    './city/nanjing/data_stations.js',
    './city/nanjing/data_lines.js',
    './city/nanjing/data_virtual_transfers.js',
    './city/nanjing/data_scattered.js',
    './city/nanjing/data_legend.js',
    './city/nanjing/data_timetable.js',
    './city/nanjing/data_notopen.js',
    './city/nanjing/stacard/script.js',
    './city/nanjing/modules/nanjing_timetable.js',
    './city/nanjing/staname.csv',
    './city/nanjing/amap_data.json',
    './city/nanjing/assets/railway.svg',

    // 南京线路徽标（Beijing S1 样式文字徽标）
    './assets/svg/icon@S1.svg',
    './assets/svg/icon@S2.svg',
    './assets/svg/icon@S3.svg',
    './assets/svg/icon@S6.svg',
    './assets/svg/icon@S7.svg',
    './assets/svg/icon@S8.svg',
    './assets/svg/icon@S9.svg',
    './assets/svg/icon@NMA.svg',
    // 滁州线路徽标（宁滁线文字徽标）
    './assets/svg/icon@CZ1.svg',
    // 厦门线路徽标（快速公交 BRT 文字徽标）
    './assets/svg/icon@l06.svg',

    // 贵阳线路徽标（复用北京 S1 的国家铁路 S1 标与三乐铁路国铁标）
    './assets/svg/icon@27.svg',
    './assets/svg/icon@56.svg',

    // 城市配置与业务数据 (厦门)
    './city/xiamen/xiamen.js',
    './city/xiamen/style.css',
    './city/xiamen/modules/xiamen_brt_routes.js',
    './city/xiamen/modules/xiamen_timetable.js',
    './city/xiamen/stacard/script.js',
    './city/xiamen/data_stations.js',
    './city/xiamen/data_lines.js',
    './city/xiamen/data_virtual_transfers.js',
    './city/xiamen/data_scattered.js',
    './city/xiamen/data_legend.js',
    './city/xiamen/data_timetable.js',
    './city/xiamen/data_notopen.js',
    './city/xiamen/staname.csv',
    './city/xiamen/amap_data.json',
    './city/xiamen/assets/xiamen_sea.svg',

    // 图标与清单素材
    './assets/icons/icon-192.png',
    './assets/icons/icon-512.png',
    './assets/icons/shortcut-sort.png',
    './assets/icons/shortcut-location.png',
    './assets/icons/shortcut-time.png',
    './assets/icons/omicon.png',
    './assets/icons/omicon2.png',
    './assets/icons/beian.png',
    './assets/icons/cgowx.png',
    './assets/icons/favicon.ico',
    './assets/images/qq.png',
    './assets/images/screenshot-1.png',
    './assets/images/screenshot-mobile.png',
    './manifest.json',

    "./city/hanoi/assets/hn-2a.svg",
    "./city/hanoi/assets/hn-3.svg",
    "./city/hanoi/data_legend.js",
    "./city/hanoi/data_lines.js",
    "./city/hanoi/data_stations.js",
    "./city/hanoi/hanoi.js",
    "./city/pyongyang/assets/logo.svg",
    "./city/pyongyang/assets/py-cl.svg",
    "./city/pyongyang/assets/py-hk.svg",
    "./city/pyongyang/assets/py-ks.svg",
    "./city/pyongyang/assets/py-t1.svg",
    "./city/pyongyang/assets/py-t2.svg",
    "./city/pyongyang/assets/py-t3.svg",
    "./city/pyongyang/assets/py_water.svg",
    "./city/pyongyang/data_legend.js",
    "./city/pyongyang/data_lines.js",
    "./city/pyongyang/data_notopen.js",
    "./city/pyongyang/data_scattered.js",
    "./city/pyongyang/data_stations.js",
    "./city/pyongyang/data_timetable.js",
    "./city/pyongyang/data_virtual_transfers.js",
    "./city/pyongyang/pyongyang.js",
    "./city/pyongyang/stacard/script.js",
    "./city/pyongyang/staname.csv",
    "./city/taichung/assets/tc-blue.svg",
    "./city/taichung/assets/tc-green.svg",
    "./city/taichung/assets/tc-red.svg",
    "./city/taichung/data_legend.js",
    "./city/taichung/data_lines.js",
    "./city/taichung/data_notopen.js",
    "./city/taichung/data_stations.js",
    "./city/taichung/data_virtual_transfers.js",
    "./city/taichung/taichung.js",
    "./city/xiangxi/assets/xx-maglev.svg",
    "./city/xiangxi/data_legend.js",
    "./city/xiangxi/data_lines.js",
    "./city/xiangxi/data_stations.js",
    "./city/xiangxi/xiangxi.js",
    "./city/yancheng/assets/yc-srt1.svg",
    "./city/yancheng/data_legend.js",
    "./city/yancheng/data_lines.js",
    "./city/yancheng/data_stations.js",
    "./city/yancheng/yancheng.js",
    "./city/yibin/assets/yb_water.svg",
    "./city/yibin/data_legend.js",
    "./city/yibin/data_lines.js",
    "./city/yibin/data_scattered.js",
    "./city/yibin/data_stations.js",
    "./city/yibin/data_virtual_transfers.js",
    "./city/yibin/yibin.js",
    "./city/chuanxi/assets/cx-blue.svg",
    "./city/chuanxi/assets/cx-dual.svg",
    "./city/chuanxi/assets/cx-dusi.svg",
    "./city/chuanxi/assets/cx-green.svg",
    "./city/chuanxi/chuanxi.js",
    "./city/chuanxi/data_legend.js",
    "./city/chuanxi/data_lines.js",
    "./city/chuanxi/data_notopen.js",
    "./city/chuanxi/data_stations.js",
    "./city/jinhua/assets/jh-jyd.svg",
    "./city/jinhua/data_legend.js",
    "./city/jinhua/data_lines.js",
    "./city/jinhua/data_stations.js",
    "./city/jinhua/jinhua.js",
    "./city/lijiang/assets/lj-line1.svg",
    "./city/lijiang/data_legend.js",
    "./city/lijiang/data_lines.js",
    "./city/lijiang/data_stations.js",
    "./city/lijiang/lijiang.js",
    "./city/saigon/assets/saigon-line1.svg",
    "./city/saigon/data_legend.js",
    "./city/saigon/data_lines.js",
    "./city/saigon/data_stations.js",
    "./city/saigon/saigon.js",
    "./city/wuhu/data_legend.js",
    "./city/wuhu/data_lines.js",
    "./city/wuhu/data_stations.js",
    "./city/wuhu/wuhu.js",
    "./city/chuanxi/data_scattered.js",
    "./city/chuanxi/data_timetable.js",
    "./city/chuanxi/data_virtual_transfers.js",
    "./city/chuanxi/stacard/script.js",
    "./city/jinhua/data_notopen.js",
    "./city/jinhua/data_scattered.js",
    "./city/jinhua/data_timetable.js",
    "./city/jinhua/data_virtual_transfers.js",
    "./city/jinhua/stacard/script.js",
    "./city/lijiang/data_notopen.js",
    "./city/lijiang/data_scattered.js",
    "./city/lijiang/data_timetable.js",
    "./city/lijiang/data_virtual_transfers.js",
    "./city/lijiang/stacard/script.js",
    "./city/saigon/data_notopen.js",
    "./city/saigon/data_scattered.js",
    "./city/saigon/data_timetable.js",
    "./city/saigon/data_virtual_transfers.js",
    "./city/saigon/stacard/script.js",
    "./city/wuhu/data_notopen.js",
    "./city/wuhu/data_scattered.js",
    "./city/wuhu/data_timetable.js",
    "./city/wuhu/data_virtual_transfers.js",
    "./city/wuhu/stacard/script.js",
    "./city/chuzhou/data_legend.js",
    "./city/chuzhou/data_lines.js",
    "./city/chuzhou/data_stations.js",
    "./city/chuzhou/chuzhou.js",
    "./city/chuzhou/data_notopen.js",
    "./city/chuzhou/data_scattered.js",
    "./city/chuzhou/data_timetable.js",
    "./city/chuzhou/data_virtual_transfers.js",
    "./city/chuzhou/stacard/script.js",
    "./city/chuzhou/amap_data.json",
    "./city/jinan/assets/jinan_water_water_873.svg",
    "./city/jinan/assets/jinan_text_labels.svg",
    "./city/jinan/assets/icon@jy.svg",
    "./city/jinan/assets/icon@yb.svg",
    "./city/jinan/assets/compass.svg",
    "./city/jinan/data_legend.js",
    "./city/jinan/data_lines.js",
    "./city/jinan/data_notopen.js",
    "./city/jinan/data_scattered.js",
    "./city/jinan/data_stations.js",
    "./city/jinan/data_timetable.js",
    "./city/jinan/data_virtual_transfers.js",
    "./city/jinan/data_station_board.js",
    "./city/jinan/data_station_details.js",
    "./city/jinan/data_station_full.js",
    "./city/jinan/data_station_globals.js",
    "./city/jinan/modules/jinan_station_board.js",
    "./city/jinan/jinan.js",
    "./city/jinan/stacard/script.js",
    // 第五批：洛阳
    "./city/luoyang/luoyang.js",
    "./city/luoyang/data_legend.js",
    "./city/luoyang/data_lines.js",
    "./city/luoyang/data_notopen.js",
    "./city/luoyang/data_scattered.js",
    "./city/luoyang/data_stations.js",
    "./city/luoyang/data_timetable.js",
    "./city/luoyang/data_virtual_transfers.js",
    "./city/luoyang/staname.csv",
    "./city/luoyang/assets/logo.svg",
    "./city/luoyang/stacard/script.js",
    // 第五批：乌鲁木齐（中/维/英三语）
    "./city/urumqi/urumqi.js",
    "./city/urumqi/data_legend.js",
    "./city/urumqi/data_lines.js",
    "./city/urumqi/data_notopen.js",
    "./city/urumqi/data_scattered.js",
    "./city/urumqi/data_stations.js",
    "./city/urumqi/data_timetable.js",
    "./city/urumqi/data_virtual_transfers.js",
    "./city/urumqi/assets/logo.svg",
    "./city/urumqi/assets/airport-mrt.svg",
    "./city/urumqi/stacard/script.js",
    // 第五批：红河（开远米轨观光小火车 + 红河有轨电车）
    "./city/honghe/honghe.js",
    "./city/honghe/data_legend.js",
    "./city/honghe/data_lines.js",
    "./city/honghe/data_notopen.js",
    "./city/honghe/data_scattered.js",
    "./city/honghe/data_stations.js",
    "./city/honghe/data_timetable.js",
    "./city/honghe/data_virtual_transfers.js",
    "./city/honghe/modules/honghe_kaiyuan_next_train.js",
    "./city/honghe/assets/tram.svg",
    "./city/honghe/assets/kaiyuan-train.svg",
    "./city/honghe/assets/logo.svg",
    "./city/honghe/stacard/script.js",
    // 第五批：太原（1、2 号线，大南门换乘）
    "./city/taiyuan/taiyuan.js",
    "./city/taiyuan/data_legend.js",
    "./city/taiyuan/data_lines.js",
    "./city/taiyuan/data_notopen.js",
    "./city/taiyuan/data_scattered.js",
    "./city/taiyuan/data_stations.js",
    "./city/taiyuan/data_timetable.js",
    "./city/taiyuan/data_virtual_transfers.js",
    "./city/taiyuan/stacard/script.js",
    // 第五批：迪拜（红线两条交路 + 绿线，阿拉伯语/中文/英文三语站名）
    "./city/dubai/assets/line-green.svg",
    "./city/dubai/assets/line-red.svg",
    "./city/dubai/assets/logo.svg",
    "./city/dubai/data_legend.js",
    "./city/dubai/data_lines.js",
    "./city/dubai/data_notopen.js",
    "./city/dubai/data_scattered.js",
    "./city/dubai/data_stations.js",
    "./city/dubai/data_timetable.js",
    "./city/dubai/data_virtual_transfers.js",
    "./city/dubai/dubai.js",
    "./city/dubai/stacard/script.js",
    "./city/dubai/style.css",
    // 第五批：贵阳（1/2/3号线、S1线与贵阳环线）
    "./city/guiyang/guiyang.js",
    "./city/guiyang/data_legend.js",
    "./city/guiyang/data_lines.js",
    "./city/guiyang/data_notopen.js",
    "./city/guiyang/data_scattered.js",
    "./city/guiyang/data_stations.js",
    "./city/guiyang/data_timetable.js",
    "./city/guiyang/data_virtual_transfers.js",
    "./city/guiyang/stacard/script.js",
    // 南昌（1/2/3/4 号线，含 2025 年延长线）
    "./city/nanchang/nanchang.js",
    "./city/nanchang/data_stations.js",
    "./city/nanchang/data_lines.js",
    "./city/nanchang/data_legend.js",
    "./city/nanchang/data_notopen.js",
    "./city/nanchang/data_scattered.js",
    "./city/nanchang/data_timetable.js",
    "./city/nanchang/data_virtual_transfers.js",
    "./city/nanchang/modules/nanchang_cultural.js",
    "./city/nanchang/stacard/script.js",
    "./city/nanchang/staname.csv"
];

/**
 * 预缓存架构策略：
 * 1. CORE_SHELL_PATTERNS：最小化核心 App Shell 外壳资产（约 28 项：入口 HTML、manifest、CSS、核心运行脚本、城市注册表与主图标）。
 *    在 install 事件中以小批量节流预缓存（跳过已缓存项），就绪后立即 skipWaiting() 激活接管页面，
 *    确保在启用「Update on reload」时也不产生百余并发风暴，并让 PWABuilder、Lighthouse 等审计工具快速通过离线检测。
 * 2. 其余核心/共享与城市资源：待页面加载完成并进入空闲期后，由客户端通过 PRECACHE_REMAINING 触发后台平滑缓行预热，
 *    同时由 fetch 拦截器的运行时按需缓存提供第二道离线可用性兜底保障。
 */
const CORE_SHELL_PATTERNS = [
    /^\.\/(?:index\.html|main\.html|offline\.html)?$/,
    /^\.\/manifest\.json$/,
    /^\.\/css\//,
    /^\.\/core\/(?:cgo-ui|tool-theme|portal-data|portal-view|portal-map-data|portal-map|a11y|script|station-board|station-icons|line-routing|path-geometry|mobile-sheet|panel-tab-swipe)\.js$/,
    /^\.\/city\/data\.js$/,
    /^\.\/assets\/icons\/(?:favicon\.ico|icon-192\.png|omicon\.png|omicon2\.png)$/
];

const CACHE_VERSION = CACHE_NAME.replace(/^cgo-openmap-v/, '');
const CORE_PRECACHE_BATCH_SIZE = 4;
const CORE_PRECACHE_BATCH_GAP_MS = 40;
const PRECACHE_BATCH_SIZE = 2;
const PRECACHE_BATCH_GAP_MS = 180;
const PRECACHE_MAX_FILES_PER_RUN = 40;
const PRECACHE_TIME_BUDGET_MS = 8000;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let isPrecaching = false;
let precacheCompleted = false;
let navigationInFlight = 0;

async function getCachedUrlSet(cache) {
    const keys = await cache.keys();
    return new Set(keys.map((req) => req.url));
}

function resolveAssetUrl(url) {
    return new URL(url, self.location.href).href;
}

async function cacheAssetSafe(cache, url, cachedUrlSet = null) {
    const resolvedUrl = cachedUrlSet ? resolveAssetUrl(url) : null;
    if (cachedUrlSet) {
        if (cachedUrlSet.has(resolvedUrl)) return { status: 'hit' };
    } else {
        const matched = await cache.match(url);
        if (matched) return { status: 'hit' };
    }

    const res = await fetch(url);
    if (res.status === 429 || res.status === 503) {
        return { status: 'rate_limited', httpStatus: res.status };
    }
    if (!res || !res.ok) {
        return { status: 'skip', httpStatus: res ? res.status : 0 };
    }
    await cache.put(url, res);
    if (cachedUrlSet) cachedUrlSet.add(resolvedUrl);
    return { status: 'added' };
}

async function precacheBatch(cache, assets, batchSize = PRECACHE_BATCH_SIZE, gapMs = PRECACHE_BATCH_GAP_MS, options = {}) {
    const {
        cachedUrlSet = null,
        yieldOnNavigation = false,
        deadlineMs = 0
    } = options;
    let added = 0;
    for (let i = 0; i < assets.length; i += batchSize) {
        if (yieldOnNavigation && navigationInFlight > 0) break;
        if (deadlineMs > 0 && Date.now() >= deadlineMs) break;

        const batch = assets.slice(i, i + batchSize);
        const results = await Promise.allSettled(batch.map((url) => cacheAssetSafe(cache, url, cachedUrlSet)));
        let rateLimited = false;
        let batchFetched = 0;
        for (const r of results) {
            if (r.status === 'fulfilled') {
                if (r.value.status !== 'hit') batchFetched++;
                if (r.value.status === 'added') added++;
                if (r.value.status === 'rate_limited') rateLimited = true;
            } else {
                batchFetched++;
            }
        }
        if (rateLimited) break;
        if (batchFetched > 0 && i + batchSize < assets.length && gapMs > 0) {
            await sleep(gapMs);
        }
    }
    return added;
}

/**
 * 带有可恢复机制与生命周期保护的后台非核心城市资源预热
 * 核心特性：
 * 1. 通过 cache.keys() 一次性建集去重，避免串行 cache.match 阻塞；
 * 2. 单次预热受文件数与时间预算限制，并在有页面导航进行时立即让路，防止 event.waitUntil 长锁 SW 生命周期；
 * 3. 避免单次长时间阻塞 install 事件，保持秒级 App Shell 就绪速度。
 */
async function runPrecacheRemaining(notifyClients = false) {
    if (isPrecaching || precacheCompleted || navigationInFlight > 0) return;
    isPrecaching = true;
    try {
        const cache = await caches.open(CACHE_NAME);
        const coreAssets = ASSETS_TO_CACHE.filter(url =>
            CORE_SHELL_PATTERNS.some(re => re.test(url))
        );
        const remainingAssets = ASSETS_TO_CACHE.filter(url => !coreAssets.includes(url));

        // 一次性获取已缓存 URL 集合，实现快速断点续传
        const cachedUrlSet = await getCachedUrlSet(cache);
        const unhitAssets = remainingAssets.filter(url => !cachedUrlSet.has(resolveAssetUrl(url)));

        let newlyAdded = 0;
        if (unhitAssets.length === 0) {
            precacheCompleted = true;
        } else {
            const chunk = unhitAssets.slice(0, PRECACHE_MAX_FILES_PER_RUN);
            newlyAdded = await precacheBatch(cache, chunk, PRECACHE_BATCH_SIZE, PRECACHE_BATCH_GAP_MS, {
                cachedUrlSet,
                yieldOnNavigation: true,
                deadlineMs: Date.now() + PRECACHE_TIME_BUDGET_MS
            });
            if (newlyAdded >= unhitAssets.length) {
                precacheCompleted = true;
            }
        }

        if (notifyClients) {
            const clients = await self.clients.matchAll();
            clients.forEach(c => {
                c.postMessage({
                    type: 'PRECACHE_COMPLETE',
                    version: CACHE_NAME,
                    cachedCount: remainingAssets.length - unhitAssets.length + newlyAdded
                });
            });
        }
    } catch (err) {
        console.warn('[SW] 后台预热异常:', err);
    } finally {
        isPrecaching = false;
    }
}

// 1. Service Worker 安装：最小化 App Shell 节流预缓存并立即激活，其余资源待页面空闲后由客户端触发后台预热
self.addEventListener('install', (event) => {
    event.waitUntil((async () => {
        try {
            const cache = await caches.open(CACHE_NAME);
            const cachedUrlSet = await getCachedUrlSet(cache);
            const coreAssets = ASSETS_TO_CACHE.filter(url =>
                CORE_SHELL_PATTERNS.some(re => re.test(url))
            );

            // ① 核心 App Shell 小批量节流预缓存（跳过已缓存项，避免 Update on reload 时产生高并发风暴）
            await precacheBatch(cache, coreAssets, CORE_PRECACHE_BATCH_SIZE, CORE_PRECACHE_BATCH_GAP_MS, { cachedUrlSet });

            // ② 核心就绪后立即跳过等待，秒级激活 Service Worker，彻底解决云端审计超时崩溃问题
            await self.skipWaiting();
        } catch (err) {
            console.error('[SW] 缓存安装异常:', err);
        }
    })());
});

// 2. Service Worker 激活：启用 Navigation Preload、清理陈旧缓存并立即接管页面
self.addEventListener('activate', (event) => {
    event.waitUntil((async () => {
        if (self.registration && self.registration.navigationPreload) {
            try {
                await self.registration.navigationPreload.enable();
            } catch (_) { }
        }
        const keys = await caches.keys();
        await Promise.all(keys.filter(k => k !== CACHE_NAME && k !== TILE_CACHE_NAME).map(k => caches.delete(k)));
        await self.clients.claim();
    })());
});

// 3. 网络请求拦截与缓存调度
self.addEventListener('fetch', (event) => {
    const { url } = event.request;
    if (!url.startsWith('http')) return;
    // 只缓存 GET：Cache API 不接受其他方法，POST 等请求直接放行
    if (event.request.method !== 'GET') return;

    // 开放地图编辑器 (OpenMap Editor) 为开发者规划工具，非大众离线功能，直接放行网络请求不作 SW 拦截与缓存
    const reqUrl = new URL(url);
    if (reqUrl.pathname.includes('/editor/')) return;

    // 地图切片瓦片拦截与专用缓存
    if (url.includes('autonavi.com') || url.includes('cartocdn.com')) {
        event.respondWith((async () => {
            const cache = await caches.open(TILE_CACHE_NAME);
            const cached = await cache.match(event.request);
            if (cached) return cached;
            const res = await fetch(event.request);
            // 只缓存成功的响应；<img> 跨域加载得到的不透明响应读不到状态码，按原有行为照常缓存
            if (res && (res.ok || res.type === 'opaque')) {
                cache.put(event.request, res.clone()).catch(() => { });
            }
            return res;
        })());
        return;
    }

    // 其余跨域请求（字体样式表、第三方接口等）不拦截、不缓存，避免被永久缓存优先
    if (new URL(url).origin !== self.location.origin) return;

    // 页面导航请求（HTML 页面）：网络优先策略 (Network-First)
    // 确保代码更新后刷新浏览器永远呈现最新页面与样式；离线时优雅降级回退至缓存
    if (event.request.mode === 'navigate' || event.request.destination === 'document') {
        event.respondWith((async () => {
            navigationInFlight++;
            try {
                const preloadRes = await event.preloadResponse;
                const networkRes = preloadRes || await fetch(event.request);
                if (networkRes && networkRes.status === 200) {
                    const cache = await caches.open(CACHE_NAME);
                    cache.put(event.request, networkRes.clone()).catch(() => { });
                }
                return networkRes;
            } catch (err) {
                // 离线模式：只在当前 CACHE_NAME 缓存内查找（跨版本全局 caches.match 会翻出别的版本 HTML 造成 JS/CSS 错配）
                const cache = await caches.open(CACHE_NAME);
                const cached = await cache.match(event.request, { ignoreSearch: true });
                if (cached) return cached;
                const indexMatch = await cache.match('./index.html');
                if (indexMatch) return indexMatch;
                const offlineMatch = await cache.match('./offline.html');
                if (offlineMatch) return offlineMatch;
                return new Response(
                    '<!DOCTYPE html><html><head><meta charset="UTF-8"><title>离线模式 - CGo OpenMap</title></head><body><h2>网络连接已断开</h2><p>当前处于离线状态，请检查网络连接后重试。</p><a href="./index.html">返回首页</a></body></html>',
                    { headers: { 'Content-Type': 'text/html; charset=utf-8' } }
                );
            } finally {
                navigationInFlight = Math.max(0, navigationInFlight - 1);
            }
        })());
        return;
    }

    // 静态资源（CSS/JS/图片等）：精准匹配优先 -> 若 ?v= 与当前版本一致则命中无 query 预缓存 -> 网络获取并更新缓存 -> 离线模糊回退
    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME);

        // 1. 优先精确匹配（含完整 query）
        const exactMatch = await cache.match(event.request);
        if (exactMatch) return exactMatch;

        // 2. 若请求携带的 ?v= 与当前 CACHE_NAME 版本完全一致，允许直接复用无 query 的预缓存副本
        if (reqUrl.searchParams.get('v') === CACHE_VERSION) {
            const verMatch = await cache.match(event.request, { ignoreSearch: true });
            if (verMatch) return verMatch;
        }

        // 3. 未命中或版本号已变更：网络拉取最新版本并写入缓存
        try {
            const networkRes = await fetch(event.request);
            if (networkRes && networkRes.status === 200) {
                cache.put(event.request, networkRes.clone()).catch(() => { });
            }
            return networkRes;
        } catch (err) {
            // 离线环境：模糊匹配回退
            const fuzzyMatch = await cache.match(event.request, { ignoreSearch: true });
            if (fuzzyMatch) return fuzzyMatch;
            // 缓存与网络都没有：把错误抛出去（等价于不拦截），**不要**落到隐式 `return undefined`
            throw err;
        }
    })());
});

// 4. 消息通讯控制 (例如由页面触发 SKIP_WAITING 立即激活新 SW，或由受控页面在空闲期延长生命周期预热)
self.addEventListener('message', (event) => {
    if (!event.data) return;
    if (event.data.type === 'SKIP_WAITING') {
        self.skipWaiting();
    } else if (event.data.type === 'PRECACHE_REMAINING' || event.data.type === 'START_BACKGROUND_PRECACHE') {
        // 关键生命周期保护：通过 event.waitUntil 挂靠当前打开页面的消息事件，防止浏览器在空闲时终止 SW
        event.waitUntil(runPrecacheRemaining(true));
    } else if (event.data.type === 'QUERY_PRECACHE_STATUS') {
        event.waitUntil((async () => {
            const cache = await caches.open(CACHE_NAME);
            const coreAssets = ASSETS_TO_CACHE.filter(url => CORE_SHELL_PATTERNS.some(re => re.test(url)));
            const remainingAssets = ASSETS_TO_CACHE.filter(url => !coreAssets.includes(url));
            const cachedUrlSet = await getCachedUrlSet(cache);
            let cachedCount = 0;
            for (const u of remainingAssets) {
                if (cachedUrlSet.has(resolveAssetUrl(u))) cachedCount++;
            }
            if (event.source) {
                event.source.postMessage({
                    type: 'PRECACHE_STATUS',
                    total: remainingAssets.length,
                    cached: cachedCount,
                    isPrecaching: isPrecaching
                });
            }
        })());
    }
});
