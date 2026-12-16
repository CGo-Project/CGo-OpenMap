/**
 * CGo OpenMap - 南昌 城市特色模块：跟着地铁游南昌（文旅导览）
 * 数据来源：南昌轨道交通集团“地铁文旅”栏目（https://www.ncmtr.com/zdts_1/2.html）
 * 仅命中站点的车站信息板展示，未命中站点不渲染；内容为静态导览，无外部请求。
 */
(function () {
    "use strict";

    const OFFICIAL_TOUR = "https://www.ncmtr.com/zdts_1/2.html";
    const CULTURAL_SPOTS = {
        "滕王阁": {
            category: "江南名楼",
            title: "滕王阁旅游区",
            summary: "江南三大名楼之一，临赣江而立；可结合万寿宫历史文化街区安排半日游。",
            exit: "1 号线滕王阁站 2 号口（西南门）；万寿宫站 3 号口离景区正门更近",
            hours: "开放与预约以“滕王阁旅游区”公众号当日公告为准",
            tip: "门票与开放时间多源有差异，出发前请在官方公众号实名预约并购票。",
            link: "https://www.ncmtr.com/zdts_1/2.html"
        },
        "万寿宫": {
            category: "历史街区",
            title: "万寿宫历史文化街区",
            summary: "赣派建筑、夜市与南昌小吃聚集地，步行可达滕王阁；站名源自万寿宫商圈。",
            exit: "1 号线万寿宫站",
            hours: "街区全天开放，店铺营业时间以现场为准",
            tip: "从万寿宫站 3 号口前往滕王阁正门更近；夜间人流较大，注意随身物品。",
            link: "https://www.ncmtr.com/zdts_1/2.html"
        },
        "八一馆": {
            category: "红色地标",
            title: "南昌八一起义纪念馆",
            summary: "中山路 380 号，馆藏与旧址群讲述八一起义历史；站内文化墙《红土地》以井冈山与暖红色为主调。",
            exit: "1/3 号线八一馆站 5 号口约 200 米",
            hours: "周二至周日 9:00–21:00（20:30 停止入馆，17:00 后旧址区域关闭），周一闭馆（节假日除外）",
            tip: "免费参观，公众号/小程序实名预约，请携带身份证。",
            link: "https://www.ncmtr.com/zdts_1/2.html"
        },
        "八一广场": {
            category: "城市客厅",
            title: "八一广场 · 八一起义纪念塔",
            summary: "军旗升起的地方，广场、纪念塔、省府大院与江西省美术馆集中；每月 1 日有升旗仪式。",
            exit: "1/2 号线八一广场站 3 号口（纪念塔）、5 号口（省美术馆）",
            hours: "广场全天开放；省美术馆周二至周日 9:00–17:00（16:30 停止入馆），周一闭馆",
            tip: "省美术馆免费预约参观；升旗仪式安排以官方公告为准。",
            link: "https://www.ncmtr.com/zdts_1/2.html"
        },
        "绳金塔": {
            category: "古塔街区",
            title: "绳金塔历史文化街区",
            summary: "始建于唐、塔高约 50 米，是南昌老城地标；街区汇集文创与餐饮，站内公共艺术以塔为元素。",
            exit: "3/4 号线绳金塔站 3 号口出站即到",
            hours: "街区 6:00–22:00，免费；塔院与展馆开放以现场公告为准",
            tip: "站厅文化墙绘有绳金塔、滕王阁、八一大桥、绿地双子塔等地标。",
            link: "https://www.ncmtr.com/zdts_1/4.html"
        },
        "八大山人": {
            category: "书画园林",
            title: "八大山人梅湖景区 · 纪念馆",
            summary: "纪念明末清初画家朱耷（八大山人），梅湖景区与纪念馆相邻；站内以《乡人约南登》为设计元素。",
            exit: "3 号线八大山人站向东步行约 1 公里",
            hours: "梅湖景区全天免费；纪念馆周二至周日 9:00–17:00（16:30 停止入馆），周一闭馆（节假日除外）",
            tip: "纪念馆已取消预约（以现场公告为准）；景区较大，建议穿舒适步行鞋。",
            link: "https://www.ncmtr.com/zdts_1/4.html"
        },
        "秋水广场": {
            category: "江景夜景",
            title: "秋水广场 · 赣江沿岸",
            summary: "红谷滩江畔开阔广场，傍晚可看赣江与对岸滕王阁夜景；站内文化墙“洪城白鹭”以湿地为主题。",
            exit: "1 号线秋水广场站",
            hours: "全天开放；音乐喷泉等设施以现场公告为准",
            tip: "傍晚至夜间光线最佳，江边风大，注意安全与保暖。",
            link: "https://www.ncmtr.com/zdts_1/2.html"
        },
        "地铁大厦": {
            category: "城市商业",
            title: "地铁更新天地 · 绿地 303 观光厅",
            summary: "TOD 商业与红谷滩 CBD 地标，绿地双子塔 303 观光厅可俯瞰赣江两岸。",
            exit: "1/2 号线地铁大厦站 2 号口步行约 500 米至绿地 303",
            hours: "更新天地 10:00–22:00；303 观光厅 11:00–21:00（20:45 停止检票）",
            tip: "观光厅需购票，天气晴好时视野更佳；站内换乘 1、2 号线。",
            link: "https://www.ncmtr.com/zdts_1/2.html"
        },
        "国体中心": {
            category: "体育场馆",
            title: "南昌国际体育中心",
            summary: "“南昌鸟巢”主场馆群，演唱会、赛事与全民健身活动集中。",
            exit: "2 号线国体中心站 2 号口约 200 米",
            hours: "按各场馆与活动安排开放",
            tip: "演出/赛事日人流大，建议预留进出站时间并优先选择公共交通。",
            link: "https://www.ncmtr.com/zdts_1/3.html"
        },
        "学府大道东": {
            category: "城市地标",
            title: "南昌之星摩天轮",
            summary: "赣江畔的高空观景摩天轮，可俯瞰红谷滩与九龙湖片区。",
            exit: "2 号线学府大道东站 2 号口骑行约 1.2 公里",
            hours: "9:00–22:00（21:30 停止验票）",
            tip: "需购票；建议日落前到场，周末排队时间较长。",
            link: "https://www.ncmtr.com/zdts_1/3.html"
        },
        "北罗": {
            category: "园林花木",
            title: "天香园",
            summary: "赣派盆景与候鸟主题园林，适合慢节奏游览。",
            exit: "2 号线北罗站 2 号口步行约 1 公里",
            hours: "8:00–18:00",
            tip: "园区较大，建议穿舒适步行鞋；门票与活动以园区公告为准。",
            link: "https://www.ncmtr.com/zdts_1/3.html"
        },
        "福州路": {
            category: "红色纪念",
            title: "江西革命烈士纪念堂",
            summary: "八一大道旁，纪念江西革命先烈；距地铁站很近。",
            exit: "2 号线福州路站 1 号口约 161 米",
            hours: "9:00–16:00",
            tip: "参观请保持安静，团队讲解以馆方安排为准。",
            link: "https://www.ncmtr.com/zdts_1/3.html"
        },
        "墩子塘": {
            category: "古建寺院",
            title: "杏花楼 · 佑民寺",
            summary: "老城人文片区：杏花楼（水观音亭）与佑民寺相邻，可串联城市漫步。",
            exit: "3 号线墩子塘站 2 号口骑行约 5 分钟至杏花楼，4 号口步行约 10 分钟至佑民寺",
            hours: "杏花楼周二至周日 9:00–17:00（16:30 停止入园）；佑民寺 9:00–17:00（16:00 停止入园）",
            tip: "两处均免费；宗教场所请遵守现场礼仪。",
            link: "https://www.ncmtr.com/zdts_1/4.html"
        },
        "六眼井": {
            category: "历史街区",
            title: "新四军军部旧址 · 系马桩街",
            summary: "老城烟火气与红色旧址并存；站内以“井”的轮廓为设计元素。",
            exit: "3 号线六眼井站 1 号口步行约 500 米至系马桩街；军部旧址骑行约 10 分钟",
            hours: "军部旧址周二至周日 9:00–17:00（16:30 停止入馆），周一闭馆，免费",
            tip: "系马桩街适合傍晚步行寻味；参观旧址请携带身份证。",
            link: "https://www.ncmtr.com/zdts_1/4.html"
        },
        "艾溪湖西": {
            category: "亲子科普",
            title: "南昌市海洋公园",
            summary: "城市海洋馆，海底隧道与企鹅、海兽剧场适合亲子游。",
            exit: "1 号线艾溪湖西站 1 号口直行约 200 米",
            hours: "8:30–17:00",
            tip: "表演场次以园区当日公告为准；周末建议提前购票。",
            link: "https://www.ncmtr.com/zdts_1/2.html"
        },
        "艾溪湖东": {
            category: "生态湿地",
            title: "艾溪湖森林湿地公园 · 艾溪嘻街",
            summary: "大面积城市湿地与环湖绿道，春季赏花、骑行与露营人气高；邻近艾溪嘻街。",
            exit: "1 号线艾溪湖东站 3 号口；3 号线京东大道站 2 号口亦可到达",
            hours: "全天免费开放",
            tip: "园区较大，建议租用共享单车；周末人流较多。",
            link: "https://www.ncmtr.com/zdts_1/2.html"
        },
        "瑶湖东": {
            category: "郊野打卡",
            title: "瑶湖郊野森林公园 · 瑶湖里夜市",
            summary: "瑶湖东岸的“南昌马尔代夫”，沙滩、草甸与湖景适合周末野餐；晚上可逛瑶湖里观光夜市。",
            exit: "1 号线瑶湖东站 3 号口步行约 600 米",
            hours: "全天免费，无需预约",
            tip: "湖边风大、日晒强，注意防晒与补水；夜间返程留意末班车。",
            link: "https://www.ncmtr.com/zdts_1/2.html"
        },
        "鱼尾洲": {
            category: "湿地公园",
            title: "鱼尾洲公园",
            summary: "以“漂浮森林”步道出圈的城市湿地公园，邻近艾溪湖与高新片区。",
            exit: "4 号线鱼尾洲站 3 号口步行约 5 分钟",
            hours: "全天免费，无需预约",
            tip: "栈道湿滑时注意安全，傍晚光线适合拍照。",
            link: "https://www.ncmtr.com/zdts_1/6.html"
        },
        "科技城": {
            category: "艺术场馆",
            title: "高新美术馆",
            summary: "高新区当代艺术展馆，常设与临展并行，适合看展半日游。",
            exit: "4 号线科技城站 1 号口骑行约 3 分钟",
            hours: "周二至周日 9:30–19:00（18:30 停止入馆），周一闭馆",
            tip: "公众号预约入馆；展期以场馆公告为准。",
            link: "https://www.ncmtr.com/zdts_1/6.html"
        },
        "民园路西": {
            category: "工业文创",
            title: "江纺 1953 拾光小镇",
            summary: "在江纺老厂房基础上改造的工业风文创街区，适合拍照与城市漫步。",
            exit: "4 号线民园路西站 4 号口步行约 900 米",
            hours: "全天免费开放，商铺营业时间以现场为准",
            tip: "老厂区建筑有历史感，注意文明参观。",
            link: "https://www.ncmtr.com/zdts_1/6.html"
        },
        "谢家村": {
            category: "文创园区",
            title: "699 文化创意园",
            summary: "由老厂房改造的文创园，涂鸦、雕塑、市集与独立咖啡店集中。",
            exit: "1 号线谢家村站，骑行约 5 分钟",
            hours: "全天免费开放，店铺营业时间以现场为准",
            tip: "周末常有市集与展览，建议关注园区公告。",
            link: "https://www.ncmtr.com/zdts_1/2.html"
        },
        "珠江路": {
            category: "延伸目的地",
            title: "海昏侯国遗址公园（需换乘公交）",
            summary: "汉代列侯墓葬遗址与博物馆，是南昌重量级历史 IP；不在任何地铁线上，需换乘 666 路公交。",
            exit: "1 号线珠江路站 2 号口公交站台换乘 666 路（长江路站 1 号口亦可）",
            hours: "9:00–17:00（16:00 后停止检票入园）；以“海昏侯”公众号当日公告为准",
            tip: "666 路约 10 元/人，班次较少，建议提前核对返程时间；可作“地铁+公交”一日游延伸。",
            link: "https://www.ncmtr.com/news_5/3.html"
        },
        "人民公园": {
            category: "城市园林",
            title: "南昌人民公园",
            summary: "始建于 1952 年的老牌城市公园，湖面、绿荫与市民生活气息浓厚。",
            exit: "4 号线人民公园站",
            hours: "以公园现场公告为准",
            tip: "紧邻福州路与八一广场商圈，适合 Citywalk。",
            link: "https://www.ncmtr.com/zdts_1/6.html"
        },
        "青山湖西": {
            category: "湖景绿道",
            title: "青山湖风景区",
            summary: "环湖绿道与相思林公园，晴天下午至日落时分景色最佳；3 号线青山湖西与 4 号线七里均可到达。",
            exit: "3 号线青山湖西站 2 号口或 4 号线七里站 1 号口，骑行约 5 分钟/步行约 20 分钟",
            hours: "全天免费开放",
            tip: "湖岸线长，建议骑行；日落后注意返程。",
            link: "https://www.ncmtr.com/zdts_1/4.html"
        }
    };

    function esc(text) {
        return String(text == null ? "" : text).replace(/[&<>"']/g, (c) => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
        }[c]));
    }

    function findSpot(station) {
        if (!station) return null;
        const name = (station.cn || station.name || "").replace(/站$/, "");
        return CULTURAL_SPOTS[name] || CULTURAL_SPOTS[(station.cn || "").replace(/站$/, "")] || null;
    }

    function register(attempt = 0) {
        if (!window.StationBoard || typeof window.StationBoard.registerModule !== "function") {
            if (attempt < 100) setTimeout(() => register(attempt + 1), 50);
            return;
        }

        window.StationBoard.registerModule({
            id: "nanchang-cultural-guide",
            name: "跟着地铁游南昌",
            targetTab: "station-info",
            order: 15,
            enabled: true,

            shouldRender(context) {
                return Boolean(findSpot(context.station));
            },

            render(context) {
                const spot = findSpot(context.station);
                if (!spot) return "";
                const icon = (name, color) => `<cgo-icon name="${name}" size="14" style="color:${color};flex:none;"></cgo-icon>`;
                const accent = "var(--primary-color, #D71832)";
                const muted = "var(--text-light, #6b7280)";
                const main = "var(--text-main, #1f2937)";
                const border = "var(--border-color, rgba(0,0,0,.12))";
                return `
                    <div class="nanchang-cultural-card" style="
                        margin: 0 0 14px 0;
                        padding: 10px 12px;
                        background: var(--card-sub-bg, rgba(0,0,0,.03));
                        border: 1px solid ${border};
                        border-left: 3px solid ${accent};
                        border-radius: 6px;
                        display: flex;
                        flex-direction: column;
                        gap: 6px;
                        box-sizing: border-box;
                    ">
                        <div style="display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:${main};line-height:1.4;">
                            ${icon("tourist", accent)}
                            <span>跟着地铁游南昌</span>
                            <span style="margin-left:auto;font-size:11px;font-weight:500;color:${muted};white-space:nowrap;">${esc(spot.category)}</span>
                        </div>
                        <div style="font-size:13px;font-weight:600;color:${main};line-height:1.5;">${esc(spot.title)}</div>
                        <div style="font-size:12px;color:${main};line-height:1.65;word-break:break-word;">${esc(spot.summary)}</div>
                        <div style="display:flex;flex-direction:column;gap:4px;font-size:11.5px;line-height:1.6;color:${muted};">
                            <div style="display:flex;gap:6px;align-items:flex-start;">${icon("gate", accent)}<span><b style="color:${main};font-weight:600;">出口</b>　${esc(spot.exit)}</span></div>
                            <div style="display:flex;gap:6px;align-items:flex-start;">${icon("time", accent)}<span><b style="color:${main};font-weight:600;">开放</b>　${esc(spot.hours)}</span></div>
                        </div>
                        <div style="display:flex;gap:6px;align-items:flex-start;font-size:11.5px;line-height:1.6;color:${muted};border-top:1px dashed ${border};padding-top:6px;">
                            ${icon("info", accent)}<span>${esc(spot.tip)}</span>
                        </div>
                        <a href="${esc(spot.link || OFFICIAL_TOUR)}" target="_blank" rel="noopener noreferrer"
                           style="display:inline-flex;align-items:center;gap:4px;align-self:flex-start;font-size:11.5px;color:${accent};text-decoration:none;">
                            ${icon("external", accent)}<span>南昌地铁文旅 · 官方页面</span>
                        </a>
                    </div>
                `;
            }
        });

        console.log("[nanchang_cultural] 跟着地铁游南昌 文旅导览模块已装载。");
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => register(), { once: true });
    } else {
        register();
    }
})();
