/**
 * CGo OpenMap - 长春建设进度配置
 * 机制在 core/shared/construction/；本文件只声明数据全局名、线路顺序与文案。
 * 范围：1 号线南延、3 号线南延、9 号线一期。5/7 号线已开通，不纳入。
 */
(function () {
    "use strict";

    const construction = window.CGoConstruction;
    if (!construction || typeof construction.register !== "function") {
        console.warn("[changchun_construction] 共享层 CGoConstruction 未加载，建设进度模块未注册");
        return;
    }

    construction.register({
        idPrefix: "changchun",
        dataGlobal: "CHANGCHUN_CONSTRUCTION_DATA",
        title: "建设进度",
        // 与沈阳一致：入口 order 39、进度分区 order 40，均排在 transfers=30 之后。
        order: 40,
        targetTab: "line-tab",
        sourceNote: "以上进度来自官方公开报道，更新至 2026-12-16；具体以官方公告为准"
    });

    window.CGO_CONSTRUCTION_PROGRESS_CONFIG = {
        idPrefix: "changchun",
        lineOrder: ["CCM01", "CCM03", "CCM09"],
        dataGlobal: "CHANGCHUN_CONSTRUCTION_DATA",
        title: "建设进度",
        // 1 南延 / 3 南延 / 9 一期分布在地图南侧与东侧，进入专题时自动适配到在建范围。
        fitOnShow: true,
        sourceNote: "以上进度来自官方公开报道，更新至 2026-12-16"
    };

    document.dispatchEvent(new CustomEvent("cgo:city-module-ready", {
        detail: { cityId: "changchun", moduleId: "changchun-construction" }
    }));
})();
