/**
 * CGo OpenMap - 大连建设进度配置
 * 机制在 core/shared/construction/；本文件只声明数据全局名、线路顺序与文案。
 * 4 号线一期未开通；0401 梭鱼湾东属二期，暂不纳入进度数据。
 */
(function () {
    "use strict";

    const construction = window.CGoConstruction;
    if (!construction || typeof construction.register !== "function") {
        console.warn("[dalian_construction] 共享层 CGoConstruction 未加载，建设进度模块未注册");
        return;
    }

    construction.register({
        idPrefix: "dalian",
        dataGlobal: "DALIAN_CONSTRUCTION_DATA",
        title: "建设进度",
        // 与沈阳一致：入口 order 39、进度分区 order 40，均排在 transfers=30 之后。
        order: 40,
        targetTab: "line-tab",
        sourceNote: "以上进度来自官方公开报道，更新至 2026-12-16；具体以官方公告为准"
    });

    window.CGO_CONSTRUCTION_PROGRESS_CONFIG = {
        idPrefix: "dalian",
        lineOrder: ["DLM04"],
        dataGlobal: "DALIAN_CONSTRUCTION_DATA",
        title: "建设进度",
        sourceNote: "以上进度来自官方公开报道，更新至 2026-12-16"
    };

    document.dispatchEvent(new CustomEvent("cgo:city-module-ready", {
        detail: { cityId: "dalian", moduleId: "dalian-construction" }
    }));
})();
