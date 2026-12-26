/**
 * CGo OpenMap - 长春开通时刻表 (city/changchun/data_opening.js)
 *
 * 记录已确定开通时间的未开通区段与车站；由共享层
 * core/shared/station/opening-schedule.js 在渲染前应用：
 *   - 开通时刻之前：车站保持 type "no"，区段虚线保留，车站面板底部显示倒计时；
 *   - 开通时刻之后：车站转为开通后站型，未开通区段虚线撤销，跨过时刻时页面自动刷新。
 * 未在此登记的未开通车站与区段一律按"永久未开通"处理，不做任何转换。
 *
 * 字段说明（时间必须写成带时区偏移量的 ISO 8601，精确到分即可）：
 *   id            条目标识，仅用于阅读与日志
 *   lineId        线路 ID，用于取该线车站与匹配未开通区段
 *   name          展示名，出现在车站面板底部的倒计时文案里
 *   opensAt       开通时刻，如 "2026-09-28T07:58+08:00"
 *   opensAs       未开通车站开通后的站型，默认 "dot"
 *   mergedAs      被并入的既有站升级后的站型，默认 "tsf"
 *   merge         未开通站 → 既有站的合并映射（换乘侧站开通后并入既有站）
 *   holdStations  可选：暂缓开通的车站 ID，所在区段开通时仍保持未开通
 *                 （不转正、不显示倒计时，footer 回落「该车站目前尚未运营」）
 *   notOpenLines  需要撤销的 data_notopen.js 条目标识（按条目上的 id 或 lineId 匹配；
 *                 分段开通时写 id 只撤销对应区段，写 lineId 撤销该线全部未开通段）
 *   noticeSummary 可选：新开通通知的摘要（默认「{name} 已于 {时刻} 开通运营」）
 *   noticeDetail  可选：帮助弹窗中的通知正文（默认同摘要）
 *   noticeWindowDays 可选：该条目的通知推送窗口天数（默认 30 天）
 */
const CGO_OPENING_SCHEDULE = [
    {
        id: "CCM05-phase1",
        lineId: "CCM05",
        name: "5号线一期工程",
        // 长春轨道交通5号线一期工程于 2026-09-28 07:58 开通初期运营
        opensAt: "2026-09-28T07:58+08:00",
        opensAs: "dot",
        mergedAs: "tsf",
        // 开通前为"既有站的 dot + 5 号线侧的 no"两个独立站点；
        // 开通后并入既有站并把既有站升级为换乘站。
        // 东大桥（0501）不在合并之列：它与 3 号线东大桥站厅并不连通，属付费出站换乘，
        // 开通后保留为独立车站（站型由 opensAs 决定），换乘关系登记在 data_virtual_transfers.js。
        //
        // ⚠️ 本表**必须保留**，即便站点数据已写回开通态：
        //   - 新开通通知（shared/station/opening-schedule.js 的 getOpenNotices，推送窗口
        //     noticeWindowDays 默认 30 天）与开通前倒计时都以本表为唯一数据源，
        //     删掉条目＝通知与倒计时一起失效；
        //   - 下面的 merge / notOpenLines 现在只是**幂等兜底**：站点数据（data_stations.js
        //     的 -1 站条目已删、data_lines.js 的 5 号线站序已改指既有站、既有站已标 tsf、
        //     data_notopen.js 的 CCM05 虚线已撤）写回开通态后，这两项在运行时不再有实际动作，
        //     但保留可在数据回退时自动恢复合并行为。
        merge: {
            "0127-1": "0127",
            "0233-1": "0233",
            "0729-1": "0729",
            "0335-1": "0335",
            "0628-1": "0628"
        },
        // 长影旧址博物馆（0508）暂缓开通：5 号线一期 9-28 开通初期运营时该站不开通
        holdStations: ["0508"],
        notOpenLines: ["CCM05"]
    },
    {
        // 5 号线一期暂缓站长影旧址博物馆（0508）补开。
        // 开通时刻取当日该站两方向中较早的首班车（上行 5:36，下行 5:49）。
        id: "CCM05-changying-museum",
        lineId: "CCM05",
        name: "长影旧址博物馆站",
        opensAt: "2026-10-22T05:36+08:00",
        opensAs: "dot",
        stationIds: ["0508"]
    },
    {
        // 1 号线南延先期段：红嘴子—兴启路（红石、兴创路、兴博路、兴启路）。
        // 柳家（0140）、永春南（0141）计划 2027 年底开通，其未开通虚线继续由
        // data_notopen.js 的 CCM01-south-phase2 条目保留。
        // 官方公布 12 月 21 日开通；当日新开通站两方向中较早的首班车是
        // 上行兴启路 5:19（下行兴启路 6:19），按当日首班车取 5:19 作为开通时刻。
        id: "CCM01-south-phase1",
        lineId: "CCM01",
        name: "1号线南延线先期段",
        opensAt: "2026-12-21T05:19+08:00",
        opensAs: "dot",
        stationIds: ["0136", "0137", "0138", "0139"],
        notOpenLines: ["CCM01-south-phase1"],
        noticeSummary: "1号线南延线先期段（红嘴子—兴启路）已于 2026年12月21日开通运营",
        noticeDetail: "1号线南延线先期段红石、兴创路、兴博路、兴启路四站开通初期运营；柳家、永春南两站计划 2027 年底开通。"
    },
    {
        // 3 号线南延线：长影世纪城—文远大路（天泽大路、文远大路）。
        // 官方公布 12 月 27 日开通初期运营、与既有 3 号线贯通。
        // 当日新开通站两方向中较早的首班车是上行文远大路 5:55
        // （天泽大路 5:57，下行天泽大路 5:58），按当日首班车取 5:55 作为开通时刻。
        id: "CCM03-south",
        lineId: "CCM03",
        name: "3号线南延线",
        opensAt: "2026-12-27T05:55+08:00",
        opensAs: "dot",
        stationIds: ["0356", "0357"],
        notOpenLines: ["CCM03"],
        noticeSummary: "3号线南延线（长影世纪城—文远大路）已于 2026年12月27日开通运营",
        noticeDetail: "3号线南延线天泽大路、文远大路两站开通初期运营，与既有 3 号线贯通运营；3 号线运营里程达 36.8 公里，共 36 座车站。"
    }
];

if (typeof window !== "undefined") {
    window.CGO_OPENING_SCHEDULE = CGO_OPENING_SCHEDULE;
}
