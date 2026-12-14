/**
 * CGo OpenMap - 厦门车站首末班车时刻 (city/xiamen/data_timetable.js)
 *
 * 来源：厦门地铁/厦门公交官方首末班车时刻图（用户提供，2026-12）。
 * 结构：线路 ID → 车站 ID → { cn, url, source, directions: { 终点站: { first, last } } }。
 * 终点站所在方向无载客列车时不写该方向；图中 06:00 蓝字为区间车始发，按原表照录。
 */

const GLOBAL_SCHEDULE_DATA = {
    "M1": {
        "M101": {
            cn: "镇海路",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "岩内": { first: "06:00", last: "23:00" } }
        },
        "M102": {
            cn: "中山公园",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:13", last: "23:49" }, "岩内": { first: "06:01", last: "23:01" } }
        },
        "M103": {
            cn: "将军祠",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:11", last: "23:47" }, "岩内": { first: "06:03", last: "23:04" } }
        },
        "M104": {
            cn: "文灶",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:09", last: "23:45" }, "岩内": { first: "06:05", last: "23:06" } }
        },
        "M105": {
            cn: "湖滨东路",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:07", last: "23:43" }, "岩内": { first: "06:00", last: "23:08" } }
        },
        "M106": {
            cn: "莲坂",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:05", last: "23:41" }, "岩内": { first: "06:01", last: "23:10" } }
        },
        "M107": {
            cn: "莲花路口",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:03", last: "23:39" }, "岩内": { first: "06:03", last: "23:12" } }
        },
        "M108": {
            cn: "吕厝",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:01", last: "23:37" }, "岩内": { first: "06:05", last: "23:14" } }
        },
        "M109": {
            cn: "乌石浦",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:00", last: "23:35" }, "岩内": { first: "06:00", last: "23:16" } }
        },
        "M110": {
            cn: "塘边",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:04", last: "23:33" }, "岩内": { first: "06:01", last: "23:18" } }
        },
        "M111": {
            cn: "火炬园",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:02", last: "23:31" }, "岩内": { first: "06:03", last: "23:20" } }
        },
        "M112": {
            cn: "殿前",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:00", last: "23:28" }, "岩内": { first: "06:06", last: "23:22" } }
        },
        "M113": {
            cn: "高崎",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:07", last: "23:26" }, "岩内": { first: "06:00", last: "23:24" } }
        },
        "M114": {
            cn: "集美学村",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:03", last: "23:22" }, "岩内": { first: "06:04", last: "23:29" } }
        },
        "M115": {
            cn: "园博苑",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:00", last: "23:18" }, "岩内": { first: "06:07", last: "23:32" } }
        },
        "M116": {
            cn: "杏林村",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:03", last: "23:16" }, "岩内": { first: "06:09", last: "23:34" } }
        },
        "M117": {
            cn: "杏锦路",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:02", last: "23:15" }, "岩内": { first: "06:00", last: "23:36" } }
        },
        "M118": {
            cn: "官任",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:00", last: "23:13" }, "岩内": { first: "06:02", last: "23:38" } }
        },
        "M119": {
            cn: "诚毅广场",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:04", last: "23:10" }, "岩内": { first: "06:04", last: "23:40" } }
        },
        "M120": {
            cn: "集美软件园",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:01", last: "23:08" }, "岩内": { first: "06:06", last: "23:42" } }
        },
        "M121": {
            cn: "集美大道",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:00", last: "23:06" }, "岩内": { first: "06:08", last: "23:44" } }
        },
        "M122": {
            cn: "天水路",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:04", last: "23:04" }, "岩内": { first: "06:11", last: "23:47" } }
        },
        "M123": {
            cn: "厦门北站",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:01", last: "23:01" }, "岩内": { first: "06:13", last: "23:49" } }
        },
        "M124": {
            cn: "岩内",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "镇海路": { first: "06:00", last: "23:00" } }
        },
    },
    "M2": {
        "M201": {
            cn: "天竺山",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "五缘湾": { first: "06:00", last: "23:00" } }
        },
        "M202": {
            cn: "东孚",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:12", last: "次日00:07" }, "五缘湾": { first: "06:02", last: "23:02" } }
        },
        "M203": {
            cn: "东瑶",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:09", last: "次日00:04" }, "五缘湾": { first: "06:05", last: "23:05" } }
        },
        "M204": {
            cn: "鼎美",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:07", last: "次日00:02" }, "五缘湾": { first: "06:08", last: "23:08" } }
        },
        "M205": {
            cn: "马銮中心",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:04", last: "23:59" }, "五缘湾": { first: "06:10", last: "23:10" } }
        },
        "M206": {
            cn: "新阳大道",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:02", last: "23:57" }, "五缘湾": { first: "06:13", last: "23:13" } }
        },
        "M207": {
            cn: "新垵",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:00", last: "23:54" }, "五缘湾": { first: "06:00", last: "23:15" } }
        },
        "M208": {
            cn: "翁角路",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:11", last: "23:52" }, "五缘湾": { first: "06:02", last: "23:17" } }
        },
        "M209": {
            cn: "马青路",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:06", last: "23:48" }, "五缘湾": { first: "06:06", last: "23:22" } }
        },
        "M210": {
            cn: "海沧行政中心",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:04", last: "23:46" }, "五缘湾": { first: "06:08", last: "23:24" } }
        },
        "M211": {
            cn: "海沧商务中心",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:02", last: "23:44" }, "五缘湾": { first: "06:10", last: "23:26" } }
        },
        "M212": {
            cn: "海沧湾公园",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:00", last: "23:41" }, "五缘湾": { first: "06:00", last: "23:28" } }
        },
        "M213": {
            cn: "邮轮中心",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:11", last: "23:38" }, "五缘湾": { first: "06:03", last: "23:32" } }
        },
        "M214": {
            cn: "建业路",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:08", last: "23:35" }, "五缘湾": { first: "06:06", last: "23:34" } }
        },
        "M215": {
            cn: "湖滨中路",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:06", last: "23:33" }, "五缘湾": { first: "06:08", last: "23:36" } }
        },
        "M216": {
            cn: "体育中心",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:04", last: "23:31" }, "五缘湾": { first: "06:10", last: "23:38" } }
        },
        "M217": {
            cn: "育秀东路",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:02", last: "23:29" }, "五缘湾": { first: "06:12", last: "23:40" } }
        },
        "M108": {
            cn: "吕厝",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:00", last: "23:27" }, "五缘湾": { first: "06:00", last: "23:42" } }
        },
        "M219": {
            cn: "江头",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:12", last: "23:25" }, "五缘湾": { first: "06:02", last: "23:44" } }
        },
        "M220": {
            cn: "后埔",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:10", last: "23:23" }, "五缘湾": { first: "06:04", last: "23:46" } }
        },
        "M221": {
            cn: "蔡塘",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:08", last: "23:21" }, "五缘湾": { first: "06:06", last: "23:48" } }
        },
        "M222": {
            cn: "古地石",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:06", last: "23:19" }, "五缘湾": { first: "06:07", last: "23:50" } }
        },
        "M223": {
            cn: "岭兜",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:04", last: "23:17" }, "五缘湾": { first: "06:10", last: "23:52" } }
        },
        "M224": {
            cn: "软件园二期",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:02", last: "23:15" }, "五缘湾": { first: "06:12", last: "23:54" } }
        },
        "M225": {
            cn: "何厝",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:00", last: "23:13" }, "五缘湾": { first: "06:00", last: "23:56" } }
        },
        "M226": {
            cn: "观音山",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:11", last: "23:11" }, "五缘湾": { first: "06:01", last: "23:58" } }
        },
        "M227": {
            cn: "东宅",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:09", last: "23:09" }, "五缘湾": { first: "06:03", last: "次日00:00" } }
        },
        "M228": {
            cn: "两岸金融中心",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:08", last: "23:08" }, "五缘湾": { first: "06:05", last: "次日00:01" } }
        },
        "M229": {
            cn: "五通",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:06", last: "23:06" }, "五缘湾": { first: "06:07", last: "次日00:03" } }
        },
        "M230": {
            cn: "湿地公园",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:04", last: "23:04" }, "五缘湾": { first: "06:09", last: "次日00:05" } }
        },
        "M231": {
            cn: "钟宅",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:02", last: "23:02" }, "五缘湾": { first: "06:11", last: "次日00:07" } }
        },
        "M317": {
            cn: "五缘湾",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "天竺山": { first: "06:00", last: "23:00" } }
        },
    },
    "M3": {
        "M325": {
            cn: "蔡厝",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:00", last: "23:00" } }
        },
        "M324": {
            cn: "后村",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:02", last: "23:02" }, "蔡厝": { first: "06:07", last: "23:43" } }
        },
        "M323": {
            cn: "浦边",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:03", last: "23:03" }, "蔡厝": { first: "06:06", last: "23:41" } }
        },
        "M322": {
            cn: "翔安市民公园",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:05", last: "23:05" }, "蔡厝": { first: "06:04", last: "23:39" } }
        },
        "M321": {
            cn: "鼓锣",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:00", last: "23:07" }, "蔡厝": { first: "06:02", last: "23:37" } }
        },
        "M320": {
            cn: "林前",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:02", last: "23:09" }, "蔡厝": { first: "06:00", last: "23:35" } }
        },
        "M319": {
            cn: "洪坑",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:03", last: "23:11" }, "蔡厝": { first: "06:09", last: "23:33" } }
        },
        "M318": {
            cn: "东界",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:05", last: "23:13" }, "蔡厝": { first: "06:07", last: "23:31" } }
        },
        "S212": {
            cn: "国际博览中心",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:08", last: "23:16" }, "蔡厝": { first: "06:05", last: "23:29" } }
        },
        "M317": {
            cn: "五缘湾",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:00", last: "23:21" }, "蔡厝": { first: "06:00", last: "23:24" } }
        },
        "M316": {
            cn: "湖里创新园",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:02", last: "23:24" }, "蔡厝": { first: "06:08", last: "23:21" } }
        },
        "M315": {
            cn: "坂尚",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:04", last: "23:26" }, "蔡厝": { first: "06:06", last: "23:19" } }
        },
        "M314": {
            cn: "安兜",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:00", last: "23:29" }, "蔡厝": { first: "06:03", last: "23:16" } }
        },
        "M313": {
            cn: "小东山",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:02", last: "23:31" }, "蔡厝": { first: "06:01", last: "23:14" } }
        },
        "M111": {
            cn: "火炬园",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:03", last: "23:33" }, "蔡厝": { first: "06:00", last: "23:12" } }
        },
        "M311": {
            cn: "华荣路",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:05", last: "23:35" }, "蔡厝": { first: "06:10", last: "23:10" } }
        },
        "M310": {
            cn: "湖里公园",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:00", last: "23:37" }, "蔡厝": { first: "06:08", last: "23:08" } }
        },
        "M309": {
            cn: "人才中心",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:02", last: "23:39" }, "蔡厝": { first: "06:05", last: "23:05" } }
        },
        "M216": {
            cn: "体育中心",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:04", last: "23:41" }, "蔡厝": { first: "06:03", last: "23:04" } }
        },
        "M105": {
            cn: "湖滨东路",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "厦门火车站": { first: "06:06", last: "23:43" }, "蔡厝": { first: "06:01", last: "23:01" } }
        },
        "M306": {
            cn: "厦门火车站",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "蔡厝": { first: "06:00", last: "23:00" } }
        },
    },
    "M4": {
        "M401": {
            cn: "集美软件园北",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "前浯": { first: "08:00", last: "20:00" } }
        },
        "M402": {
            cn: "后溪",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "集美软件园北": { first: "08:25", last: "20:25" }, "前浯": { first: "08:02", last: "20:02" } }
        },
        "M123": {
            cn: "厦门北站",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "集美软件园北": { first: "08:22", last: "20:22" }, "前浯": { first: "08:05", last: "20:05" } }
        },
        "M404": {
            cn: "官浔",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "集美软件园北": { first: "08:16", last: "20:16" }, "前浯": { first: "08:11", last: "20:11" } }
        },
        "M405": {
            cn: "丙洲",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "集美软件园北": { first: "08:13", last: "20:13" }, "前浯": { first: "08:14", last: "20:14" } }
        },
        "M406": {
            cn: "城场",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "集美软件园北": { first: "08:09", last: "20:09" }, "前浯": { first: "08:00", last: "20:18" } }
        },
        "M319": {
            cn: "洪坑",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "集美软件园北": { first: "08:03", last: "20:03" }, "前浯": { first: "08:05", last: "20:24" } }
        },
        "M409": {
            cn: "前浯",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "集美软件园北": { first: "08:00", last: "20:00" } }
        },
    },
    "M5": {
        "M503": {
            cn: "角江路",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "华侨大学": { first: "06:00", last: "23:00" } }
        },
        "M504": {
            cn: "角美中心",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "角江路": { first: "06:04", last: "23:38" }, "华侨大学": { first: "06:02", last: "23:01" } }
        },
        "M505": {
            cn: "文圃路",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "角江路": { first: "06:01", last: "23:36" }, "华侨大学": { first: "06:00", last: "23:04" } }
        },
        "M506": {
            cn: "角海路",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "角江路": { first: "06:00", last: "23:34" }, "华侨大学": { first: "06:01", last: "23:06" } }
        },
        "M507": {
            cn: "角美东",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "角江路": { first: "06:33", last: "23:32" }, "华侨大学": { first: "06:04", last: "23:08" } }
        },
        "M509": {
            cn: "一农",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "角江路": { first: "06:29", last: "23:28" }, "华侨大学": { first: "06:08", last: "23:11" } }
        },
        "M510": {
            cn: "林埭",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "角江路": { first: "06:27", last: "23:26" }, "华侨大学": { first: "06:10", last: "23:13" } }
        },
        "M204": {
            cn: "鼎美",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "角江路": { first: "06:24", last: "23:23" }, "华侨大学": { first: "06:00", last: "23:16" } }
        },
        "M205": {
            cn: "马銮中心",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "角江路": { first: "06:22", last: "23:21" }, "华侨大学": { first: "06:02", last: "23:18" } }
        },
        "M514": {
            cn: "西滨",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "角江路": { first: "06:16", last: "23:15" }, "华侨大学": { first: "06:00", last: "23:24" } }
        },
        "M515": {
            cn: "碑头",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "角江路": { first: "06:14", last: "23:13" }, "华侨大学": { first: "06:01", last: "23:26" } }
        },
        "M516": {
            cn: "杏滨",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "角江路": { first: "06:11", last: "23:11" }, "华侨大学": { first: "06:04", last: "23:28" } }
        },
        "M517": {
            cn: "内茂",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "角江路": { first: "06:10", last: "23:09" }, "华侨大学": { first: "06:00", last: "23:30" } }
        },
        "M518": {
            cn: "董任",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "角江路": { first: "06:08", last: "23:07" }, "华侨大学": { first: "06:01", last: "23:31" } }
        },
        "M118": {
            cn: "官任",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "角江路": { first: "06:05", last: "23:05" }, "华侨大学": { first: "06:04", last: "23:34" } }
        },
        "M520": {
            cn: "杏林湾",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "角江路": { first: "06:02", last: "23:02" }, "华侨大学": { first: "06:07", last: "23:37" } }
        },
        "M521": {
            cn: "华侨大学",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "角江路": { first: "06:00", last: "23:00" } }
        },
    },
    "BRT": {
        "M601": {
            cn: "第一码头",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "前埔枢纽站": { first: "06:10", last: "23:00" }, "厦门北站": { first: "05:45", last: "22:15" }, "同安枢纽站": { first: "06:10", last: "22:00" } }
        },
        "M602": {
            cn: "开禾路口",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:29", last: "00:15" }, "前埔枢纽站": { first: "06:10", last: "23:00" }, "厦门北站": { first: "05:45", last: "22:16" }, "同安枢纽站": { first: "06:10", last: "22:01" } }
        },
        "M603": {
            cn: "思北站",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:28", last: "00:14" }, "前埔枢纽站": { first: "06:11", last: "23:01" }, "厦门北站": { first: "05:46", last: "22:17" }, "同安枢纽站": { first: "06:11", last: "22:02" } }
        },
        "M604": {
            cn: "斗西路口",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:26", last: "00:13" }, "前埔枢纽站": { first: "06:12", last: "23:02" }, "厦门北站": { first: "05:47", last: "22:18" }, "同安枢纽站": { first: "06:12", last: "22:04" } }
        },
        "M605": {
            cn: "二市",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:25", last: "00:12" }, "前埔枢纽站": { first: "06:14", last: "23:03" }, "厦门北站": { first: "05:48", last: "22:19" }, "同安枢纽站": { first: "06:14", last: "22:05" } }
        },
        "M606": {
            cn: "文灶(BRT)",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:24", last: "00:11" }, "前埔枢纽站": { first: "06:15", last: "23:04" }, "厦门北站": { first: "05:50", last: "22:20" }, "同安枢纽站": { first: "06:15", last: "22:06" } }
        },
        "M607": {
            cn: "金榜公园",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:22", last: "00:10" }, "前埔枢纽站": { first: "06:16", last: "23:05" }, "厦门北站": { first: "05:51", last: "22:21" }, "同安枢纽站": { first: "06:16", last: "22:07" } }
        },
        "M608": {
            cn: "火车站",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:21", last: "00:09" }, "前埔枢纽站": { first: "06:18", last: "23:06" }, "厦门北站": { first: "05:52", last: "22:22" }, "同安枢纽站": { first: "06:18", last: "22:08" } }
        },
        "M609": {
            cn: "莲坂(BRT)",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:19", last: "00:07" }, "前埔枢纽站": { first: "06:20", last: "23:08" }, "厦门北站": { first: "05:54", last: "22:24" }, "同安枢纽站": { first: "06:20", last: "22:10" } }
        },
        "M610": {
            cn: "龙山桥",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:17", last: "00:06" }, "前埔枢纽站": { first: "06:21", last: "23:09" }, "厦门北站": { first: "05:55", last: "22:25" }, "同安枢纽站": { first: "06:21", last: "22:12" } }
        },
        "M611": {
            cn: "卧龙晓城",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:15", last: "00:04" }, "前埔枢纽站": { first: "06:23", last: "23:11" }, "厦门北站": { first: "05:57", last: "22:27" }, "同安枢纽站": { first: "06:23", last: "22:14" } }
        },
        "M612": {
            cn: "东芳山庄",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:14", last: "00:03" }, "前埔枢纽站": { first: "06:24", last: "23:12" }, "厦门北站": { first: "05:59", last: "22:28" }, "同安枢纽站": { first: "06:24", last: "22:15" } }
        },
        "M613": {
            cn: "蔡塘(BRT)",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:40", last: "00:01" }, "前埔枢纽站": { first: "06:40", last: "21:58" }, "厦门北站": { first: "06:01", last: "22:32" }, "同安枢纽站": { first: "06:15", last: "22:19" } }
        },
        "M614": {
            cn: "金山",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:38", last: "23:58" }, "前埔枢纽站": { first: "06:38", last: "21:55" }, "厦门北站": { first: "06:03", last: "22:34" }, "同安枢纽站": { first: "06:17", last: "22:21" } }
        },
        "M615": {
            cn: "市行政服务中心",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:36", last: "23:57" }, "前埔枢纽站": { first: "06:36", last: "21:53" }, "厦门北站": { first: "06:05", last: "22:36" }, "同安枢纽站": { first: "06:19", last: "22:23" } }
        },
        "M616": {
            cn: "双十中学",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:34", last: "23:55" }, "前埔枢纽站": { first: "06:34", last: "21:52" }, "厦门北站": { first: "06:07", last: "22:38" }, "同安枢纽站": { first: "06:21", last: "22:25" } }
        },
        "M617": {
            cn: "县后",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:32", last: "23:53" }, "前埔枢纽站": { first: "06:32", last: "21:50" }, "厦门北站": { first: "06:09", last: "22:39" }, "同安枢纽站": { first: "06:23", last: "22:27" } }
        },
        "M618": {
            cn: "高崎机场",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:31", last: "23:52" }, "前埔枢纽站": { first: "06:31", last: "21:48" }, "厦门北站": { first: "06:11", last: "22:41" }, "同安枢纽站": { first: "06:25", last: "22:29" } }
        },
        "M619": {
            cn: "T4候机楼",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:30", last: "23:51" }, "前埔枢纽站": { first: "06:30", last: "21:47" }, "厦门北站": { first: "06:12", last: "22:42" }, "同安枢纽站": { first: "06:26", last: "22:30" } }
        },
        "M620": {
            cn: "嘉庚体育馆(BRT)",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:23", last: "23:44" }, "前埔枢纽站": { first: "06:23", last: "21:30" }, "厦门北站": { first: "06:20", last: "22:50" }, "同安枢纽站": { first: "06:24", last: "21:30" } }
        },
        "M621": {
            cn: "诚毅学院",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:22", last: "23:42" }, "前埔枢纽站": { first: "06:22", last: "21:28" }, "厦门北站": { first: "06:21", last: "22:52" }, "同安枢纽站": { first: "06:23", last: "21:28" } }
        },
        "M622": {
            cn: "华侨大学(BRT)",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:21", last: "23:40" }, "前埔枢纽站": { first: "06:21", last: "21:26" }, "厦门北站": { first: "06:23", last: "22:54" }, "同安枢纽站": { first: "06:21", last: "21:26" } }
        },
        "M623": {
            cn: "大学城",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:20", last: "23:39" }, "前埔枢纽站": { first: "06:20", last: "21:25" }, "厦门北站": { first: "06:24", last: "22:55" }, "同安枢纽站": { first: "06:20", last: "21:25" } }
        },
        "M624": {
            cn: "产业研究院",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:19", last: "23:37" }, "前埔枢纽站": { first: "06:19", last: "21:24" }, "厦门北站": { first: "06:26", last: "22:56" }, "同安枢纽站": { first: "06:19", last: "21:24" } }
        },
        "M625": {
            cn: "中科院",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:17", last: "23:36" }, "前埔枢纽站": { first: "06:17", last: "21:22" }, "厦门北站": { first: "06:27", last: "22:58" }, "同安枢纽站": { first: "06:17", last: "21:22" } }
        },
        "M626": {
            cn: "东宅(BRT)",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:14", last: "23:33" }, "前埔枢纽站": { first: "06:14", last: "21:19" }, "厦门北站": { first: "06:31", last: "23:01" }, "同安枢纽站": { first: "06:14", last: "21:19" } }
        },
        "M627": {
            cn: "田厝",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:13", last: "23:32" }, "前埔枢纽站": { first: "06:13", last: "21:17" }, "厦门北站": { first: "06:32", last: "23:02" }, "同安枢纽站": { first: "06:13", last: "21:17" } }
        },
        "M628": {
            cn: "厦门北站(BRT)",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:10", last: "23:30" }, "前埔枢纽站": { first: "06:10", last: "21:15" }, "同安枢纽站": { first: "06:10", last: "21:15" } }
        },
        "M601_2": {
            cn: "凤林(BRT)",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:38", last: "22:27" }, "前埔枢纽站": { first: "06:38", last: "21:39" }, "厦门北站": { first: "06:38", last: "21:39" }, "同安枢纽站": { first: "06:26", last: "22:39" } }
        },
        "M602_2": {
            cn: "东安",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:37", last: "22:26" }, "前埔枢纽站": { first: "06:37", last: "21:38" }, "厦门北站": { first: "06:37", last: "21:38" }, "同安枢纽站": { first: "06:27", last: "22:40" } }
        },
        "M603_2": {
            cn: "后田",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:35", last: "22:23" }, "前埔枢纽站": { first: "06:35", last: "21:36" }, "厦门北站": { first: "06:35", last: "21:36" }, "同安枢纽站": { first: "06:29", last: "22:43" } }
        },
        "M604_2": {
            cn: "东亭",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:33", last: "22:21" }, "前埔枢纽站": { first: "06:33", last: "21:35" }, "厦门北站": { first: "06:33", last: "21:35" }, "同安枢纽站": { first: "06:31", last: "22:45" } }
        },
        "M605_2": {
            cn: "美峰",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:31", last: "22:20" }, "前埔枢纽站": { first: "06:31", last: "21:34" }, "厦门北站": { first: "06:31", last: "21:34" }, "同安枢纽站": { first: "06:33", last: "22:46" } }
        },
        "M606_2": {
            cn: "蔡店",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:29", last: "22:18" }, "前埔枢纽站": { first: "06:29", last: "21:31" }, "厦门北站": { first: "06:29", last: "21:31" }, "同安枢纽站": { first: "06:35", last: "22:48" } }
        },
        "M607_2": {
            cn: "潘涂",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:27", last: "22:16" }, "前埔枢纽站": { first: "06:27", last: "21:30" }, "厦门北站": { first: "06:27", last: "21:30" }, "同安枢纽站": { first: "06:38", last: "22:50" } }
        },
        "M608_2": {
            cn: "滨海新城(西柯)枢纽站",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:23", last: "22:14" }, "前埔枢纽站": { first: "06:24", last: "21:27" }, "厦门北站": { first: "06:24", last: "21:27" }, "同安枢纽站": { first: "06:40", last: "22:52" } }
        },
        "M609_2": {
            cn: "官浔(BRT)",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:21", last: "22:12" }, "前埔枢纽站": { first: "06:22", last: "21:26" }, "厦门北站": { first: "06:22", last: "21:26" }, "同安枢纽站": { first: "06:43", last: "22:54" } }
        },
        "M610_2": {
            cn: "轻工食品园",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:19", last: "22:10" }, "前埔枢纽站": { first: "06:20", last: "21:24" }, "厦门北站": { first: "06:20", last: "21:24" }, "同安枢纽站": { first: "06:45", last: "22:56" } }
        },
        "M611_2": {
            cn: "四口圳",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:16", last: "22:08" }, "前埔枢纽站": { first: "06:18", last: "21:22" }, "厦门北站": { first: "06:18", last: "21:22" }, "同安枢纽站": { first: "06:48", last: "22:58" } }
        },
        "M612_2": {
            cn: "工业集中区",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:14", last: "22:06" }, "前埔枢纽站": { first: "06:16", last: "21:20" }, "厦门北站": { first: "06:16", last: "21:20" }, "同安枢纽站": { first: "06:50", last: "23:00" } }
        },
        "M613_2": {
            cn: "第三医院",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:12", last: "22:04" }, "前埔枢纽站": { first: "06:14", last: "21:18" }, "厦门北站": { first: "06:14", last: "21:18" }, "同安枢纽站": { first: "06:52", last: "23:02" } }
        },
        "M614_2": {
            cn: "城南",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:11", last: "22:02" }, "前埔枢纽站": { first: "06:12", last: "21:17" }, "厦门北站": { first: "06:12", last: "21:17" }, "同安枢纽站": { first: "06:54", last: "23:04" } }
        },
        "M615_2": {
            cn: "同安枢纽站",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:10", last: "22:00" }, "前埔枢纽站": { first: "06:10", last: "21:15" }, "厦门北站": { first: "06:10", last: "21:15" } }
        },
        "M602_3": {
            cn: "洪文",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:12", last: "23:02" }, "前埔枢纽站": { first: "06:26", last: "23:13" }, "厦门北站": { first: "06:12", last: "21:17" }, "同安枢纽站": { first: "06:12", last: "21:17" } }
        },
        "M601_3": {
            cn: "前埔枢纽站",
            url: "https://www.xmgdjt.com.cn/",
            source: "厦门地铁/厦门公交官方首末班车时间表（用户提供图，2026-12）",
            directions: { "第一码头": { first: "06:10", last: "23:00" }, "厦门北站": { first: "06:10", last: "21:15" }, "同安枢纽站": { first: "06:10", last: "21:15" } }
        },
    },
};
