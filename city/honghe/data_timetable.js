/**
 * CGo OpenMap - 红河 时刻表数据 (city/honghe/data_timetable.js)
 *
 * 开远米轨观光小火车（HHKY）班次来自用户提供的官方《开远米轨观光小火车运行时刻表》。
 * 57301/57302、57305/57306 每日开行；57303/57304 只在周末、国家法定节假日及
 * 红河州州庆、火把节、矻扎扎节等节假日开行。
 *
 * 节假日日期：
 * - 国家法定节假日：2026、2027 年国务院办公厅放假安排。
 * - 红河州州内节假日：2026 年州庆（11/17—18）、火把节（8/6—7）、矻扎扎节（6/22—23）。
 *   2027 年州内节假日安排尚未见公布，后续公布后补入 holidayRanges.honghe。
 */

const GLOBAL_SCHEDULE_DATA = {};

window.HONGHE_KAIYUAN_TIMETABLE = {
    lineId: "HHKY",
    updated: "2026-12-15",
    timezone: "Asia/Shanghai",
    directions: {
        outbound: { label: "往大塔", originId: "HHK101", destinationId: "HHK107" },
        return: { label: "往开远火车站", originId: "HHK107", destinationId: "HHK101" }
    },
    serviceRule: "57301/57302、57305/57306 每日开行；57303/57304 仅在周末、国家法定节假日及红河州州庆、火把节、矻扎扎节等节假日开行。",
    trips: [
        {
            id: "57301", direction: "outbound", runsOn: "daily",
            stops: {
                HHK101: { depart: "09:40" },
                HHK102: { arrive: "09:45", depart: "09:46" },
                HHK103: { arrive: "09:51", depart: "09:52" },
                HHK104: { arrive: "09:57", depart: "09:58" },
                HHK105: { arrive: "10:03", depart: "10:04" },
                HHK106: { arrive: "10:14", depart: "10:15" },
                HHK107: { arrive: "10:25" }
            }
        },
        {
            id: "57302", direction: "return", runsOn: "daily",
            stops: {
                HHK107: { depart: "10:55" },
                HHK106: { arrive: "11:05", depart: "11:06" },
                HHK105: { arrive: "11:21", depart: "11:22" },
                HHK104: { arrive: "11:27", depart: "11:28" },
                HHK103: { arrive: "11:33", depart: "11:34" },
                HHK102: { arrive: "11:39", depart: "11:40" },
                HHK101: { arrive: "11:45" }
            }
        },
        {
            id: "57303", direction: "outbound", runsOn: "weekendHoliday",
            stops: {
                HHK101: { depart: "13:00" },
                HHK102: { arrive: "13:05", depart: "13:06" },
                HHK103: { arrive: "13:11", depart: "13:12" },
                HHK104: { arrive: "13:17", depart: "13:18" },
                HHK105: { arrive: "13:23", depart: "13:24" },
                HHK106: { arrive: "13:34", depart: "13:35" },
                HHK107: { arrive: "13:45" }
            }
        },
        {
            id: "57304", direction: "return", runsOn: "weekendHoliday",
            stops: {
                HHK107: { depart: "14:15" },
                HHK106: { arrive: "14:25", depart: "14:26" },
                HHK105: { arrive: "14:41", depart: "14:42" },
                HHK104: { arrive: "14:47", depart: "14:48" },
                HHK103: { arrive: "14:53", depart: "14:54" },
                HHK102: { arrive: "14:59", depart: "15:00" },
                HHK101: { arrive: "15:05" }
            }
        },
        {
            id: "57305", direction: "outbound", runsOn: "daily",
            stops: {
                HHK101: { depart: "15:40" },
                HHK102: { arrive: "15:45", depart: "15:46" },
                HHK103: { arrive: "15:51", depart: "15:52" },
                HHK104: { arrive: "15:57", depart: "15:58" },
                HHK105: { arrive: "16:03", depart: "16:04" },
                HHK106: { arrive: "16:14", depart: "16:15" },
                HHK107: { arrive: "16:25" }
            }
        },
        {
            id: "57306", direction: "return", runsOn: "daily",
            stops: {
                HHK107: { depart: "17:05" },
                HHK106: { arrive: "17:15", depart: "17:16" },
                HHK105: { arrive: "17:31", depart: "17:32" },
                HHK104: { arrive: "17:37", depart: "17:38" },
                HHK103: { arrive: "17:43", depart: "17:44" },
                HHK102: { arrive: "17:49", depart: "17:50" },
                HHK101: { arrive: "17:55" }
            }
        }
    ],
    technicalStops: {
        station_2: "玉林山为昆河铁路技术停车站，不办理旅客乘降；返程列车在此停靠冷闸，多停约 5 分钟。"
    },
    holidayRanges: {
        national: [
            { from: "2026-01-01", to: "2026-01-03", name: "元旦" },
            { from: "2026-02-15", to: "2026-02-23", name: "春节" },
            { from: "2026-04-04", to: "2026-04-06", name: "清明节" },
            { from: "2026-05-01", to: "2026-05-05", name: "劳动节" },
            { from: "2026-06-19", to: "2026-06-21", name: "端午节" },
            { from: "2026-09-25", to: "2026-09-27", name: "中秋节" },
            { from: "2026-10-01", to: "2026-10-07", name: "国庆节" },
            { from: "2027-01-01", to: "2027-01-03", name: "元旦" },
            { from: "2027-02-05", to: "2027-02-13", name: "春节" },
            { from: "2027-04-03", to: "2027-04-05", name: "清明节" },
            { from: "2027-05-01", to: "2027-05-05", name: "劳动节" },
            { from: "2027-06-09", to: "2027-06-09", name: "端午节" },
            { from: "2027-09-15", to: "2027-09-15", name: "中秋节" },
            { from: "2027-10-01", to: "2027-10-07", name: "国庆节" }
        ],
        honghe: [
            { from: "2026-06-22", to: "2026-06-23", name: "矻扎扎节" },
            { from: "2026-08-06", to: "2026-08-07", name: "火把节" },
            { from: "2026-11-17", to: "2026-11-18", name: "州庆" }
        ]
    }
};
