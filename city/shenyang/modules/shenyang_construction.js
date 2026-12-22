/**
 * CGo OpenMap - 沈阳建设进度配置
 *
 * 机制在 core/shared/construction/：数据读取、信息卡、专题图都由共享层实现；
 * 本文件只声明沈阳的数据全局名、线路顺序与文案。
 */
(function () {
    "use strict";

    const construction = window.CGoConstruction;
    if (!construction || typeof construction.register !== "function") {
        console.warn("[shenyang_construction] 共享层 CGoConstruction 未加载，建设进度模块未注册");
        return;
    }

    construction.register({
        idPrefix: "shenyang",
        dataGlobal: "SHENYANG_CONSTRUCTION_DATA",
        title: "建设进度",
        // 建设进度分区按用户要求放在内容区最末端（transfers=30 之后）；「在建线路」入口在同为末尾的 order 39。
    order: 40,
        targetTab: "line-tab",
        sourceNote: "以上进度来自官方公开报道，更新至 2026-12-16；具体以官方公告为准"
    });

    // 专题图在沈阳的展示范围与顺序；不要在共享层写死沈阳线路 ID。
    window.CGO_CONSTRUCTION_PROGRESS_CONFIG = {
        idPrefix: "shenyang",
        lineOrder: ["SYM06", "SYM09", "SYM10"],
        dataGlobal: "SHENYANG_CONSTRUCTION_DATA",
        title: "建设进度",
        sourceNote: "以上进度来自官方公开报道，更新至 2026-12-16"
    };

    document.dispatchEvent(new CustomEvent("cgo:city-module-ready", {
        detail: { cityId: "shenyang", moduleId: "shenyang-construction" }
    }));
})();
