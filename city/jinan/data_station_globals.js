/**
 * 将 Jinan 经典脚本里的 stationsData / linesData 暴露到 window，
 * 供「泉城出行」站级模块查询站名、线路与完整数据。
 */
(function () {
    if (typeof window === "undefined") return;
    try {
        if (typeof stationsData !== "undefined") window.stationsData = stationsData;
    } catch (err) {
        // stationsData 尚未加载时忽略。
    }
    try {
        if (typeof linesData !== "undefined") window.linesData = linesData;
    } catch (err) {
        // linesData 尚未加载时忽略。
    }
})();
