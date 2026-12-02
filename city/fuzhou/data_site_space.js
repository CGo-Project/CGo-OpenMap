/**
 * CGo OpenMap - 福州车站空间示意图与出入口 (city/fuzhou/data_site_space.js)
 *
 * 数据源：福州地铁官网「站点查询」，2026-09-23 抓取，各站更新日期见 updatedAt。
 * 换乘站各线登记的是同一张图，只留体积最小的一份，来源线路记在 sourceLine。
 * 图片为官网 CDN 外链（需联网）；两种 URL 形态按官网原样保留，改写即 404。
 * 出入口：官网旧数据（仅 1 号线 21 站）已从页面下线，不再登记；本文件只保留站厅示意图。
 */

const FUZHOU_SITE_SPACE_DATA = {
    "M101": {
        cn: "象峰",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873541866127429.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M102": {
        cn: "秀山",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873541938008133.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M103": {
        cn: "罗汉山",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873541992857669.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M104": {
        cn: "福州火车站",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873542511861829.jpg",
        sourceLine: "M1",
        lines: ["M1", "BE"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M105": {
        cn: "斗门",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873542650961989.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M106": {
        cn: "树兜",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873542816485445.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M107": {
        cn: "屏山",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873542930333765.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M108": {
        cn: "东街口",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874313130229829.jpg",
        sourceLine: "M1",
        lines: ["M1", "M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M109": {
        cn: "南门兜",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873543426707525.jpg",
        sourceLine: "M1",
        lines: ["M1", "M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M110": {
        cn: "茶亭",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873543574483013.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M111": {
        cn: "达道",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873543647293509.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M112": {
        cn: "上藤",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873543720501317.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M113": {
        cn: "三叉街",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873543788146757.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M114": {
        cn: "白湖亭",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873543855484997.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M115": {
        cn: "葫芦阵",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873543930585157.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M116": {
        cn: "黄山",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873543996313669.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M117": {
        cn: "排下",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873544071323717.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M118": {
        cn: "城门",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874313300049989.jpg",
        sourceLine: "M1",
        lines: ["M1", "M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M119": {
        cn: "三角埕",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873544490532933.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M120": {
        cn: "胪雷",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873544562430021.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M121": {
        cn: "福州火车南站",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873544656957509.jpg",
        sourceLine: "M1",
        lines: ["M1", "M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M122": {
        cn: "安平",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873544730062917.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M123": {
        cn: "梁厝",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873544934387781.jpg",
        sourceLine: "M1",
        lines: ["M1", "M6"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M124": {
        cn: "下洋",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873545082417221.jpg",
        sourceLine: "M1",
        lines: ["M1", "M6"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M125": {
        cn: "三江口",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873545224675397.jpg",
        sourceLine: "M1",
        lines: ["M1"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M201": {
        cn: "苏洋",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871469887909957.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M202": {
        cn: "沙堤",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871470030491717.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M203": {
        cn: "上街",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871470145265733.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M204": {
        cn: "金屿",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871470257147973.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M205": {
        cn: "福州大学",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871470411624517.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M206": {
        cn: "董屿·福建师大",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871470523940933.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M207": {
        cn: "厚庭",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871470639972421.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M208": {
        cn: "桔园洲",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871470757048389.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M209": {
        cn: "洪湾",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871470806716485.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M210": {
        cn: "金山",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873548093927493.jpg",
        sourceLine: "M2",
        lines: ["M2", "M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M211": {
        cn: "金祥",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871471029133381.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M212": {
        cn: "祥坂",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871471228039237.jpeg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M213": {
        cn: "宁化",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871471373213765.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M214": {
        cn: "西洋",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871471533121605.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M216": {
        cn: "水部",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871472113045573.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M217": {
        cn: "紫阳",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871473541640261.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M218": {
        cn: "五里亭",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871473683157061.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M219": {
        cn: "前屿",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874313558229061.jpg",
        sourceLine: "M2",
        lines: ["M2", "M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M220": {
        cn: "上洋",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871473853878341.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M221": {
        cn: "鼓山",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871473967542341.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M222": {
        cn: "洋里",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871474088222789.jpg",
        sourceLine: "M2",
        lines: ["M2"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M401": {
        cn: "半洲",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874299662929989.jpg",
        sourceLine: "M4",
        lines: ["M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M402": {
        cn: "建新",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874299791544389.jpg",
        sourceLine: "M4",
        lines: ["M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M403": {
        cn: "洪塘",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874300090359877.jpg",
        sourceLine: "M4",
        lines: ["M4", "M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M404": {
        cn: "金牛山",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874300251156549.jpg",
        sourceLine: "M4",
        lines: ["M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M405": {
        cn: "凤凰池",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874300401979461.jpg",
        sourceLine: "M4",
        lines: ["M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M406": {
        cn: "陆庄",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874300553310277.jpg",
        sourceLine: "M4",
        lines: ["M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M407": {
        cn: "西门",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874300884107333.jpg",
        sourceLine: "M4",
        lines: ["M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M409": {
        cn: "省立医院",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874301479604293.jpg",
        sourceLine: "M4",
        lines: ["M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M410": {
        cn: "东门",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/30/876204619337797.jpg",
        sourceLine: "M4",
        lines: ["M4", "BE"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M411": {
        cn: "三角池",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874301773967429.jpg",
        sourceLine: "M4",
        lines: ["M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M412": {
        cn: "竹屿",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874302186197061.jpg",
        sourceLine: "M4",
        lines: ["M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M413": {
        cn: "横屿",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874308021289029.jpg",
        sourceLine: "M4",
        lines: ["M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M414": {
        cn: "后屿",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874308266221637.jpg",
        sourceLine: "M4",
        lines: ["M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M416": {
        cn: "光明港",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874309132214341.jpg",
        sourceLine: "M4",
        lines: ["M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M417": {
        cn: "鳌峰洲",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874309291900997.jpg",
        sourceLine: "M4",
        lines: ["M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M418": {
        cn: "花海公园",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874309461336133.jpg",
        sourceLine: "M4",
        lines: ["M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M419": {
        cn: "会展中心",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874309685907525.jpg",
        sourceLine: "M4",
        lines: ["M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M420": {
        cn: "林浦",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874309835087941.jpg",
        sourceLine: "M4",
        lines: ["M4", "M6"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M422": {
        cn: "螺洲温泉",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874310193340485.jpg",
        sourceLine: "M4",
        lines: ["M4"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M423": {
        cn: "帝封江",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/20/872568137744453.jpg",
        sourceLine: "M4",
        lines: ["M4", "M5", "BE"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M501": {
        cn: "荆溪厚屿",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873545378922565.jpg",
        sourceLine: "M5",
        lines: ["M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M502": {
        cn: "农林大学",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873545434660933.jpg",
        sourceLine: "M5",
        lines: ["M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M504": {
        cn: "阵坂",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873545811537989.jpg",
        sourceLine: "M5",
        lines: ["M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M505": {
        cn: "马榕",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873545868890181.jpg",
        sourceLine: "M5",
        lines: ["M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M507": {
        cn: "凤岗里",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873545985052741.jpg",
        sourceLine: "M5",
        lines: ["M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M508": {
        cn: "浦上大道",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873546045632581.jpg",
        sourceLine: "M5",
        lines: ["M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M509": {
        cn: "霞镜",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873546157621317.jpg",
        sourceLine: "M5",
        lines: ["M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M510": {
        cn: "东岭",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873546228228165.jpg",
        sourceLine: "M5",
        lines: ["M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M511": {
        cn: "台屿",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873546290196549.jpg",
        sourceLine: "M5",
        lines: ["M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M512": {
        cn: "盘屿",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873546349105221.jpg",
        sourceLine: "M5",
        lines: ["M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M513": {
        cn: "吴山",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873546412421189.jpg",
        sourceLine: "M5",
        lines: ["M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M514": {
        cn: "盖山竹榄",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873546475520069.jpg",
        sourceLine: "M5",
        lines: ["M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M515": {
        cn: "义序",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873546521358405.jpg",
        sourceLine: "M5",
        lines: ["M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M517": {
        cn: "螺洲古镇",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873546725474373.jpg",
        sourceLine: "M5",
        lines: ["M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M518": {
        cn: "前锦",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873546830827589.jpg",
        sourceLine: "M5",
        lines: ["M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M519": {
        cn: "龙江",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/23/873546942140485.jpg",
        sourceLine: "M5",
        lines: ["M5"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M601": {
        cn: "万寿",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871477868580933.jpg",
        sourceLine: "M6",
        lines: ["M6"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M603": {
        cn: "下吴",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871477738573893.jpg",
        sourceLine: "M6",
        lines: ["M6"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M605": {
        cn: "沙京",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871477609570373.jpg",
        sourceLine: "M6",
        lines: ["M6"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M606": {
        cn: "鹤上",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871477475749957.jpg",
        sourceLine: "M6",
        lines: ["M6"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M607": {
        cn: "吴航",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871477347676229.jpg",
        sourceLine: "M6",
        lines: ["M6"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M608": {
        cn: "十洋",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871477173895237.jpg",
        sourceLine: "M6",
        lines: ["M6"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M609": {
        cn: "郑和",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871477042606149.jpg",
        sourceLine: "M6",
        lines: ["M6"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M610": {
        cn: "航城",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871476910473285.jpg",
        sourceLine: "M6",
        lines: ["M6"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M611": {
        cn: "营前",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871476644958277.jpg",
        sourceLine: "M6",
        lines: ["M6"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M614": {
        cn: "樟岚",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871476193452101.jpg",
        sourceLine: "M6",
        lines: ["M6"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M616": {
        cn: "潘墩",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871475953938501.jpg",
        sourceLine: "M6",
        lines: ["M6"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "BE01": {
        cn: "文岭",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871416739344453.jpg",
        sourceLine: "BE",
        lines: ["BE"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "BE02": {
        cn: "机场",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/25/874299423072325.jpg",
        sourceLine: "BE",
        lines: ["BE"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "BE03": {
        cn: "滨海中央商务区",
        /* 2026-12-01 起为滨海快线 ⇄ 6 号线换乘站；官网尚未更新，示意图仍是旧版（仅滨海快线） */
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871478051123269.jpg",
        sourceLine: "BE",
        lines: ["BE", "M6"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "BE04": {
        cn: "大数据",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871416004042821.jpg",
        sourceLine: "BE",
        lines: ["BE"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "BE06": {
        cn: "首占",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871415879323717.jpg",
        sourceLine: "BE",
        lines: ["BE"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "BE07": {
        cn: "祥谦",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871415623413829.jpg",
        sourceLine: "BE",
        lines: ["BE"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "BE09": {
        cn: "三叉街(滨海快线)",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871415157727301.jpg",
        sourceLine: "BE",
        lines: ["BE"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "BE10": {
        cn: "南公园",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871415004631109.jpg",
        sourceLine: "BE",
        lines: ["BE"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "BE11": {
        cn: "闽都",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871414867247173.jpg",
        sourceLine: "BE",
        lines: ["BE"],
        updatedAt: "2026-11-23 00:00:00"
    },
    "M617": {
        cn: "万沙·三中滨海",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871477997817925.jpg",
        sourceLine: "M6",
        lines: ["M6"],
        /* updatedAt 记的是本次核对日期：官网 payload 不含逐站更新时间字段 */
        updatedAt: "2026-11-23 00:00:00"
    },
    "M618": {
        cn: "沙尾",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871478184435781.jpg",
        sourceLine: "M6",
        lines: ["M6"],
        /* updatedAt 记的是本次核对日期：官网 payload 不含逐站更新时间字段 */
        updatedAt: "2026-11-23 00:00:00"
    },
    "M619": {
        cn: "文武砂·国际学校",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871478280171589.jpg",
        sourceLine: "M6",
        lines: ["M6"],
        /* updatedAt 记的是本次核对日期：官网 payload 不含逐站更新时间字段 */
        updatedAt: "2026-11-23 00:00:00"
    },
    "M620": {
        cn: "十八孔闸",
        map: "https://www.fzmtr.com/fzmtrstorage/resources/image/2026/11/17/871478233829445.jpg",
        sourceLine: "M6",
        lines: ["M6"],
        /* updatedAt 记的是本次核对日期：官网 payload 不含逐站更新时间字段 */
        updatedAt: "2026-11-23 00:00:00"
    },
};
