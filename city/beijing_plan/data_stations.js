/* CGo OpenMap - 北京规划（SM74 试验版）车站数据 */
const stationsData = {
 "M316": {
  "type": "dot",
  "x": 984,
  "y": 1778,
  "cn": "八角游乐园",
  "en": "Bajiao Amusement Park",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M1": 2
  }
 },
 "M334": {
  "type": "tsf",
  "x": 1174,
  "y": 1789,
  "cn": "玉泉路",
  "en": "Yuquan Rd",
  "align": "bottom-right",
  "offset": {
   "x": 0.01,
   "y": -11.16
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": 11.09,
    "dy": -11.01
   },
   {
    "lineId": "M30",
    "dx": 0.02,
    "dy": -22.07
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M30": 4
  }
 },
 "M364": {
  "type": "dot",
  "x": 1174,
  "y": 1855,
  "cn": "玉泉路南",
  "en": "Yuquan Rd South",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M30": 5
  }
 },
 "M372": {
  "type": "tsf",
  "x": 844,
  "y": 1911,
  "cn": "衙门口西",
  "en": "Yamenkou West",
  "align": "top-left",
  "sameNameGroup": "D50",
  "offset": {
   "x": 9.34,
   "y": -1.51
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": 11.31,
    "dy": -12.59
   },
   {
    "lineId": "M11",
    "dx": 23.17,
    "dy": 0.34
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M1": 2,
   "M11": 3
  }
 },
 "M371": {
  "type": "dot",
  "x": 747,
  "y": 1911,
  "cn": "古城南",
  "en": "Gucheng South",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M11": 3
  }
 },
 "M387": {
  "type": "dot",
  "x": 1047,
  "y": 1911,
  "cn": "鲁谷南",
  "en": "Lugu South",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M11": 3
  }
 },
 "M388": {
  "type": "dot",
  "x": 1117,
  "y": 1911,
  "cn": "小瓦窑西",
  "en": "Xiaowayao West",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M11": 3
  }
 },
 "M383": {
  "type": "dot",
  "x": 1275,
  "y": 1911,
  "cn": "青塔",
  "en": "Qingta",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M11": 3
  }
 },
 "M384": {
  "type": "dot",
  "x": 1361,
  "y": 1911,
  "cn": "金家村",
  "en": "Jinjiacun",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M11": 3
  }
 },
 "M382": {
  "type": "tsf",
  "x": 1174,
  "y": 1922,
  "cn": "小瓦窑",
  "en": "Xiaowayao",
  "align": "right",
  "offset": {
   "x": 1.67,
   "y": 6.33
  },
  "transferNodes": [
   {
    "lineId": "M11",
    "dx": 11.08,
    "dy": -11.07
   },
   {
    "lineId": "M30",
    "dx": 0.02,
    "dy": -22
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M11": 3,
   "M30": 4
  }
 },
 "M373": {
  "type": "dot",
  "x": 971,
  "y": 1911,
  "cn": "衙门口东",
  "en": "Yamenkou East",
  "align": "top",
  "sameNameGroup": "D49",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M11": 3
  }
 },
 "M425": {
  "type": "dot",
  "x": 855,
  "y": 2083,
  "cn": "园博园西",
  "en": "Garden Expo Park West",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M1": 2
  }
 },
 "M481": {
  "type": "dot",
  "x": 855,
  "y": 2260,
  "cn": "北宫",
  "en": "Beigong",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M1": 2
  }
 },
 "M508": {
  "type": "dot",
  "x": 855,
  "y": 2400,
  "cn": "云岗",
  "en": "Yungang",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M1": 2
  }
 },
 "M520": {
  "type": "dot",
  "x": 766,
  "y": 2466,
  "cn": "王佐",
  "en": "Wangzuo",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M1": 2
  }
 },
 "M519": {
  "type": "dot",
  "x": 610,
  "y": 2466,
  "cn": "青龙湖东",
  "en": "Qinglonghu East",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M1": 2
  }
 },
 "M533": {
  "type": "dot",
  "x": 688,
  "y": 2466,
  "cn": "魏各庄",
  "en": "Weigezhuang",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M1": 2
  }
 },
 "M492": {
  "type": "dot",
  "x": 855,
  "y": 2330,
  "cn": "后吕村",
  "en": "Houlyucun",
  "align": "right",
  "sameNameGroup": "D17",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M1": 2
  }
 },
 "M367": {
  "type": "dot",
  "x": 681,
  "y": 1866,
  "cn": "白庙",
  "en": "Baimiao",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M11": 3
  }
 },
 "M352": {
  "type": "dot",
  "x": 681,
  "y": 1823,
  "cn": "养马场",
  "en": "Yangmachang",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M11": 3
  }
 },
 "M327": {
  "type": "tsf",
  "x": 681,
  "y": 1768,
  "cn": "新首钢",
  "en": "Shougang Park",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M11",
    "dx": 0,
    "dy": 0
   },
   {
    "lineId": "R1",
    "dx": 11.56,
    "dy": -11.56
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M11": 1,
   "R1": 5
  }
 },
 "M308": {
  "type": "dot",
  "x": 681,
  "y": 1718,
  "cn": "北辛安",
  "en": "Beixin’an",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M11": 1
  }
 },
 "M293": {
  "type": "dot",
  "x": 531,
  "y": 1656,
  "cn": "桥户营",
  "en": "Qiaohuying",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M26": 1
  }
 },
 "M294": {
  "type": "dot",
  "x": 588,
  "y": 1656,
  "cn": "四道桥",
  "en": "Sidaoqiao",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M26": 1
  }
 },
 "M311": {
  "type": "dot",
  "x": 427,
  "y": 1757,
  "cn": "冯村",
  "en": "Fengcun",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "R1": 5
  }
 },
 "M328": {
  "type": "dot",
  "x": 616,
  "y": 1757,
  "cn": "新首钢西",
  "en": "Shougang Park West",
  "align": "bottom-left",
  "offset": {
   "x": 9.05,
   "y": 0.49
  },
  "lineTiers": {
   "R1": 5
  }
 },
 "M313": {
  "type": "tsf",
  "x": 489,
  "y": 1768,
  "cn": "上岸",
  "en": "Shang’an",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M26",
    "dx": -0.01,
    "dy": 0
   },
   {
    "lineId": "R1",
    "dx": 11.55,
    "dy": -11.56
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M26": 1,
   "R1": 5
  }
 },
 "M353": {
  "type": "dot",
  "x": 489,
  "y": 1823,
  "cn": "栗园庄",
  "en": "Liyuanzhuang",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M26": 1
  }
 },
 "M374": {
  "type": "dot",
  "x": 450,
  "y": 1871,
  "cn": "小园",
  "en": "Xiaoyuan",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M26": 1
  }
 },
 "M362": {
  "type": "dot",
  "x": 395,
  "y": 1871,
  "cn": "石厂",
  "en": "Shichang",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M26": 1
  }
 },
 "M264": {
  "type": "tsf",
  "x": 766,
  "y": 1656,
  "cn": "苹果园",
  "en": "Pingguoyuan",
  "align": "right",
  "offset": {
   "x": 0.68,
   "y": -7.29
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": 0,
    "dy": -10.5
   },
   {
    "lineId": "M6",
    "dx": -11,
    "dy": -23
   },
   {
    "lineId": "M26",
    "dx": -11,
    "dy": 0.5
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M6": 1,
   "M26": 1
  }
 },
 "M265": {
  "type": "dot",
  "x": 907,
  "y": 1590,
  "cn": "杨庄",
  "en": "Yangzhuang",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "M6": 1
  }
 },
 "M251": {
  "type": "dot",
  "x": 991,
  "y": 1544,
  "cn": "西黄村",
  "en": "Xihuangcun",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M6": 1
  }
 },
 "M231": {
  "type": "dot",
  "x": 991,
  "y": 1477,
  "cn": "西下庄",
  "en": "Xixiazhuang",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M30": 5
  }
 },
 "M212": {
  "type": "dot",
  "x": 1070,
  "y": 1477,
  "cn": "巨山村",
  "en": "Jushancun",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M30": 5
  }
 },
 "M213": {
  "type": "dot",
  "x": 1136,
  "y": 1477,
  "cn": "田村北",
  "en": "Tiancun North",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M30": 5
  }
 },
 "M233": {
  "type": "dot",
  "x": 1070,
  "y": 1544,
  "cn": "廖公庄",
  "en": "Liaogongzhuang",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M6": 1
  }
 },
 "M250": {
  "type": "tsf",
  "x": 1295,
  "y": 1533,
  "cn": "海淀五路居",
  "en": "Haidian Wuluju",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 13
  },
  "transferNodes": [
   {
    "lineId": "M6",
    "dx": 0.2,
    "dy": 12.78
   },
   {
    "lineId": "M12",
    "dx": 0.2,
    "dy": -2.99
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M6": 1,
   "M12": 4
  }
 },
 "M240": {
  "type": "dot",
  "x": 766,
  "y": 1523,
  "cn": "福寿岭",
  "en": "Fushouling",
  "align": "top",
  "offset": {
   "x": 0,
   "y": 0
  },
  "lineTiers": {
   "M1": 2
  }
 },
 "M332": {
  "type": "dot",
  "x": 833,
  "y": 1778,
  "cn": "古城",
  "en": "Gucheng",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M1": 1
  }
 },
 "M317": {
  "type": "dot",
  "x": 1097,
  "y": 1778,
  "cn": "八宝山",
  "en": "Babaoshan",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M1": 1
  }
 },
 "M354": {
  "type": "dot",
  "x": 1040,
  "y": 1800,
  "cn": "鲁谷",
  "en": "Lugu",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "R1": 5
  }
 },
 "M252": {
  "type": "tsf",
  "x": 1185,
  "y": 1555,
  "cn": "田村",
  "en": "Tiancun",
  "align": "top-right",
  "offset": {
   "x": -11.42,
   "y": -11.03
  },
  "transferNodes": [
   {
    "lineId": "M3",
    "dx": 10.56,
    "dy": -0.4
   },
   {
    "lineId": "M6",
    "dx": 0,
    "dy": -10.96
   },
   {
    "lineId": "M30",
    "dx": -11.25,
    "dy": 0.29
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M3": 0,
   "M6": 1,
   "M30": 4
  }
 },
 "M290": {
  "type": "dot",
  "x": 1245,
  "y": 1640,
  "cn": "田村东",
  "en": "Tiancun East",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M3": 0
  }
 },
 "M269": {
  "type": "tsf",
  "x": 1393,
  "y": 1651,
  "cn": "西钓鱼台",
  "en": "Xidiaoyutai",
  "align": "top-right",
  "offset": {
   "x": 0.53,
   "y": -12.42
  },
  "transferNodes": [
   {
    "lineId": "M3",
    "dx": 10.92,
    "dy": -10.92
   },
   {
    "lineId": "M10",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M3": 0,
   "M10": 1
  }
 },
 "M301": {
  "type": "dot",
  "x": 1174,
  "y": 1694,
  "cn": "金沟河路",
  "en": "Jingouhe Rd",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M30": 5
  }
 },
 "M235": {
  "type": "tsf",
  "x": 1393,
  "y": 1555,
  "cn": "慈寿寺",
  "en": "Cishousi",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M6",
    "dx": 11.06,
    "dy": -11.06
   },
   {
    "lineId": "M10",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M6": 1,
   "M10": 1
  }
 },
 "M219": {
  "type": "dot",
  "x": 1295,
  "y": 1468,
  "cn": "四季青桥",
  "en": "Sijiqingqiao",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M12": 1
  }
 },
 "M286": {
  "type": "tsf",
  "x": 1485,
  "y": 1651,
  "cn": "航天桥",
  "en": "Hangtianqiao",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M3",
    "dx": 10.92,
    "dy": -10.92
   },
   {
    "lineId": "M7",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M3": 0,
   "M7": 3
  }
 },
 "M236": {
  "type": "tsf",
  "x": 1485,
  "y": 1555,
  "cn": "花园桥",
  "en": "Huayuanqiao",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M6",
    "dx": 11.06,
    "dy": -11.06
   },
   {
    "lineId": "M7",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M6": 1,
   "M7": 3
  }
 },
 "M199": {
  "type": "tsf",
  "x": 1496,
  "y": 1424,
  "cn": "万寿寺",
  "en": "Wanshousi",
  "align": "left",
  "offset": {
   "x": -12.96,
   "y": -0.17
  },
  "transferNodes": [
   {
    "lineId": "M7",
    "dx": -11.08,
    "dy": 0
   },
   {
    "lineId": "M16",
    "dx": 10.86,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M7": 3,
   "M16": 1
  }
 },
 "M154": {
  "type": "tsf",
  "x": 1393,
  "y": 1211,
  "cn": "巴沟",
  "en": "Bagou",
  "align": "left",
  "offset": {
   "x": -2.24,
   "y": 6.19
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": -1,
    "dy": -11.05
   },
   {
    "lineId": "M29",
    "dx": -15.1,
    "dy": -11.05
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M10": 1,
   "M29": 1
  }
 },
 "M149": {
  "type": "tsf",
  "x": 1506,
  "y": 1178,
  "cn": "苏州街",
  "en": "Suzhou St",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": 12.11,
    "dy": -11.04
   },
   {
    "lineId": "M16",
    "dx": 1.07,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M10": 1,
   "M16": 1
  }
 },
 "M161": {
  "type": "tsf",
  "x": 1506,
  "y": 1273,
  "cn": "苏州桥",
  "en": "Suzhouqiao",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M12",
    "dx": 11.96,
    "dy": -10.89
   },
   {
    "lineId": "M16",
    "dx": 1.07,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M12": 1,
   "M16": 1
  }
 },
 "M163": {
  "type": "dot",
  "x": 1392,
  "y": 1275,
  "cn": "火器营",
  "en": "Huoqiying",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M10": 1
  }
 },
 "M140": {
  "type": "dot",
  "x": 997,
  "y": 1135,
  "cn": "香山",
  "en": "Fragrant Hills",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M29": 1
  }
 },
 "M139": {
  "type": "dot",
  "x": 1150,
  "y": 1172,
  "cn": "万安",
  "en": "Wan’an",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M29": 1
  }
 },
 "M155": {
  "type": "dot",
  "x": 1215,
  "y": 1200,
  "cn": "茶棚",
  "en": "Chapeng",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M29": 1
  }
 },
 "M143": {
  "type": "dot",
  "x": 1282,
  "y": 1200,
  "cn": "颐和园西门",
  "en": "Summer Palace West Gate",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M29": 1
  }
 },
 "M135": {
  "type": "dot",
  "x": 1080,
  "y": 1135,
  "cn": "国家植物园",
  "en": "National Botanical Garden",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M29": 1
  }
 },
 "M179": {
  "type": "tsf",
  "x": 1393,
  "y": 1339,
  "cn": "长春桥",
  "en": "Changchunqiao",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0.38
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": -1,
    "dy": -2.88
   },
   {
    "lineId": "M12",
    "dx": 13.23,
    "dy": -2.88
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M10": 1,
   "M12": 1
  }
 },
 "M215": {
  "type": "dot",
  "x": 1392,
  "y": 1455,
  "cn": "车道沟",
  "en": "Chedaogou",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M10": 1
  }
 },
 "M192": {
  "type": "dot",
  "x": 1334,
  "y": 1408,
  "cn": "蓝靛厂",
  "en": "Landianchang",
  "align": "top-left",
  "offset": {
   "x": 2,
   "y": 2
  },
  "lineTiers": {
   "M12": 1
  }
 },
 "M237": {
  "type": "tsf",
  "x": 1588,
  "y": 1555,
  "cn": "白石桥南",
  "en": "Baishiqiao South",
  "align": "right",
  "offset": {
   "x": 12.36,
   "y": 6.18
  },
  "transferNodes": [
   {
    "lineId": "M6",
    "dx": 0,
    "dy": -11.12
   },
   {
    "lineId": "M9",
    "dx": -11.25,
    "dy": 0.13
   },
   {
    "lineId": "M21",
    "dx": 11.05,
    "dy": -0.07
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M6": 1,
   "M9": 1,
   "M21": 4
  }
 },
 "M270": {
  "type": "tsf",
  "x": 1576,
  "y": 1651,
  "cn": "白堆子",
  "en": "Baiduizi",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 7
  },
  "transferNodes": [
   {
    "lineId": "M3",
    "dx": 10.92,
    "dy": -10.92
   },
   {
    "lineId": "M9",
    "dx": -0.01,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M3": 0,
   "M9": 1
  }
 },
 "M271": {
  "type": "tsf",
  "x": 1717,
  "y": 1651,
  "cn": "甘家口",
  "en": "Ganjiakou",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M3",
    "dx": 10.92,
    "dy": -10.92
   },
   {
    "lineId": "M16",
    "dx": -0.01,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M3": 0,
   "M16": 1
  }
 },
 "M305": {
  "type": "dot",
  "x": 1717,
  "y": 1709,
  "cn": "玉渊潭东门",
  "en": "Yuyuantan Park East Gate",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M16": 1
  }
 },
 "M238": {
  "type": "tsf",
  "x": 1717,
  "y": 1555,
  "cn": "二里沟",
  "en": "Erligou",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M6",
    "dx": 11.06,
    "dy": -11.06
   },
   {
    "lineId": "M16",
    "dx": -0.01,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M6": 1,
   "M16": 1
  }
 },
 "M254": {
  "type": "dot",
  "x": 1808,
  "y": 1544,
  "cn": "车公庄西",
  "en": "Chegongzhuang West",
  "align": "bottom-right",
  "offset": {
   "x": -12.07,
   "y": 0.24
  },
  "lineTiers": {
   "M6": 1
  }
 },
 "M267": {
  "type": "dot",
  "x": 1320,
  "y": 1640,
  "cn": "定慧",
  "en": "Dinghui",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M3": 0
  }
 },
 "M335": {
  "type": "tsf",
  "x": 1276,
  "y": 1767,
  "cn": "五棵松",
  "en": "Wukesong",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 12.5
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": 0,
    "dy": 11.07
   },
   {
    "lineId": "R1",
    "dx": 0,
    "dy": -11.74
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "R1": 5
  }
 },
 "M336": {
  "type": "dot",
  "x": 1361,
  "y": 1778,
  "cn": "万寿路",
  "en": "Wanshou Rd",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M1": 1
  }
 },
 "M337": {
  "type": "tsf",
  "x": 1462,
  "y": 1789,
  "cn": "公主坟",
  "en": "Gongzhufen",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 7
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": 11.08,
    "dy": -11.09
   },
   {
    "lineId": "M10",
    "dx": -0.01,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M10": 1
  }
 },
 "M385": {
  "type": "tsf",
  "x": 1462,
  "y": 1922,
  "cn": "莲花桥",
  "en": "Lianhuaqiao",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 7
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": -0.01,
    "dy": 0
   },
   {
    "lineId": "M11",
    "dx": 11.06,
    "dy": -11.07
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M10": 1,
   "M11": 3
  }
 },
 "M340": {
  "type": "tsf",
  "x": 1834,
  "y": 1789,
  "cn": "南礼士路",
  "en": "Nanlishi Rd",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 7
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": 11,
    "dy": -11.1
   },
   {
    "lineId": "M25",
    "dx": -0.09,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M25": 3
  }
 },
 "M341": {
  "type": "tsf",
  "x": 2123,
  "y": 1778,
  "cn": "西单",
  "en": "Xidan",
  "align": "bottom-left",
  "offset": {
   "x": -0.07,
   "y": 0.55
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": -11,
    "dy": 0.47
   },
   {
    "lineId": "M4",
    "dx": 0,
    "dy": -10.5
   },
   {
    "lineId": "R1",
    "dx": -11,
    "dy": -22.82
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M4": 1,
   "R1": 5
  }
 },
 "M339": {
  "type": "tsf",
  "x": 1705,
  "y": 1778,
  "cn": "木樨地",
  "en": "Muxidi",
  "align": "top-left",
  "sameNameGroup": "D30",
  "offset": {
   "x": 12.07,
   "y": -22.96
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": 24.17,
    "dy": 0.18
   },
   {
    "lineId": "M16",
    "dx": 12.18,
    "dy": -10.74
   },
   {
    "lineId": "R1",
    "dx": 0.01,
    "dy": -22.91
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M16": 1,
   "R1": 5
  }
 },
 "M292": {
  "type": "tsf",
  "x": 681,
  "y": 1656,
  "cn": "金安桥",
  "en": "Jin’anqiao",
  "align": "top-right",
  "sameNameGroup": "D53",
  "offset": {
   "x": -0.2,
   "y": -24.61
  },
  "transferNodes": [
   {
    "lineId": "M6",
    "dx": 12.67,
    "dy": -23.24
   },
   {
    "lineId": "M11",
    "dx": -0.12,
    "dy": -12.42
   },
   {
    "lineId": "M26",
    "dx": 12.8,
    "dy": -0.5
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M6": 1,
   "M11": 1,
   "M26": 1
  }
 },
 "M239": {
  "type": "dot",
  "x": 681,
  "y": 1523,
  "cn": "模式口",
  "en": "Moshikou",
  "align": "top",
  "offset": {
   "x": 0,
   "y": 0
  },
  "lineTiers": {
   "M11": 1
  }
 },
 "M191": {
  "type": "dot",
  "x": 877,
  "y": 1402,
  "cn": "八大处",
  "en": "Badachu",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M30": 4
  }
 },
 "M218": {
  "type": "dot",
  "x": 925,
  "y": 1450,
  "cn": "银保园",
  "en": "Banking & Insurance Business Park",
  "align": "bottom-left",
  "offset": {
   "x": 2,
   "y": -2
  },
  "lineTiers": {
   "M30": 4
  }
 },
 "M525": {
  "type": "dot",
  "x": 1300,
  "y": 2448,
  "cn": "富丰桥",
  "en": "Fufengqiao",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "M16": 1
  }
 },
 "M512": {
  "type": "tsf",
  "x": 1374,
  "y": 2401,
  "cn": "丰台南路",
  "en": "Fengtai South Rd",
  "align": "right",
  "offset": {
   "x": 1.67,
   "y": 5.99
  },
  "transferNodes": [
   {
    "lineId": "M9",
    "dx": 0.04,
    "dy": -22
   },
   {
    "lineId": "M16",
    "dx": 11.11,
    "dy": -11.08
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M9": 1,
   "M16": 1
  }
 },
 "M546": {
  "type": "tsf",
  "x": 1374,
  "y": 2551,
  "cn": "丰台科技园",
  "en": "Fengtai Science Park",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M9",
    "dx": 0.04,
    "dy": 0
   },
   {
    "lineId": "M30",
    "dx": 11.86,
    "dy": -11.83
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M9": 1,
   "M30": 4
  }
 },
 "M566": {
  "type": "dot",
  "x": 1399,
  "y": 2732,
  "cn": "大葆台",
  "en": "Dabaotai",
  "align": "top-left",
  "offset": {
   "x": 2,
   "y": 2
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M596": {
  "type": "tsf",
  "x": 1256,
  "y": 2860,
  "cn": "稻田",
  "en": "Daotian",
  "align": "bottom-right",
  "offset": {
   "x": 6.84,
   "y": 5.55
  },
  "transferNodes": [
   {
    "lineId": "M21",
    "dx": -8.02,
    "dy": -8.02
   },
   {
    "lineId": "M25",
    "dx": 7.57,
    "dy": 7.56
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M21": 4,
   "M25": 1
  }
 },
 "M605": {
  "type": "dot",
  "x": 1225,
  "y": 2906,
  "cn": "长阳",
  "en": "Changyang",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M629": {
  "type": "dot",
  "x": 1103,
  "y": 3028,
  "cn": "良乡大学城北",
  "en": "Liangxiang Univ. Town North",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M633": {
  "type": "dot",
  "x": 1053,
  "y": 3060,
  "cn": "良乡大学城",
  "en": "Liangxiang Univ. Town",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M626": {
  "type": "tsf",
  "x": 955,
  "y": 3049,
  "cn": "良乡大学城西",
  "en": "Liangxiang Univ. Town West",
  "align": "right",
  "offset": {
   "x": -0.06,
   "y": -5.41
  },
  "transferNodes": [
   {
    "lineId": "M21",
    "dx": -0.02,
    "dy": 21.92
   },
   {
    "lineId": "M25",
    "dx": 11.08,
    "dy": 11.09
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M21": 6,
   "M25": 1
  }
 },
 "M644": {
  "type": "dot",
  "x": 955,
  "y": 3123,
  "cn": "良乡大学城南",
  "en": "Liangxiang Univ. Town South",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 0
  },
  "lineTiers": {
   "M21": 6
  }
 },
 "M601": {
  "type": "dot",
  "x": 1193,
  "y": 2937,
  "cn": "篱笆房",
  "en": "Libafang",
  "align": "top-left",
  "offset": {
   "x": 2,
   "y": 2
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M637": {
  "type": "dot",
  "x": 896,
  "y": 3060,
  "cn": "良乡南关",
  "en": "Liangxiang Nanguan",
  "align": "top-left",
  "sameNameGroup": "D43",
  "offset": {
   "x": 12.43,
   "y": -1.11
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M625": {
  "type": "dot",
  "x": 802,
  "y": 3060,
  "cn": "苏庄",
  "en": "Suzhuang",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M624": {
  "type": "dot",
  "x": 745,
  "y": 3060,
  "cn": "阎村东",
  "en": "Yancun East",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M622": {
  "type": "dot",
  "x": 631,
  "y": 3060,
  "cn": "阎村",
  "en": "Yancun",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M621": {
  "type": "dot",
  "x": 518,
  "y": 3060,
  "cn": "大石河东",
  "en": "Dashihe East",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M620": {
  "type": "dot",
  "x": 404,
  "y": 3060,
  "cn": "饶乐府",
  "en": "Raolefu",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M641": {
  "type": "dot",
  "x": 363,
  "y": 3087,
  "cn": "房山南",
  "en": "Fangshan South",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "M25": 0
  }
 },
 "M647": {
  "type": "dot",
  "x": 334,
  "y": 3116,
  "cn": "房琉路",
  "en": "Fangliu Rd",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "M25": 0
  }
 },
 "M615": {
  "type": "dot",
  "x": 345,
  "y": 3016,
  "cn": "房山城关",
  "en": "Fangshan Chengguan",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M608": {
  "type": "dot",
  "x": 304,
  "y": 2974,
  "cn": "燕山",
  "en": "Yanshan",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M650": {
  "type": "dot",
  "x": 304,
  "y": 3146,
  "cn": "顾册",
  "en": "Guce",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M25": 0
  }
 },
 "M636": {
  "type": "dot",
  "x": 688,
  "y": 3060,
  "cn": "紫草坞",
  "en": "Zicaowu",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M635": {
  "type": "dot",
  "x": 575,
  "y": 3060,
  "cn": "星城",
  "en": "Xingcheng",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M634": {
  "type": "dot",
  "x": 461,
  "y": 3060,
  "cn": "马各庄",
  "en": "Magezhuang",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M603": {
  "type": "dot",
  "x": 955,
  "y": 2926,
  "cn": "房山东站",
  "en": "Fangshandong Rwy. Sta.",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M21": 4
  }
 },
 "M613": {
  "type": "dot",
  "x": 955,
  "y": 2970,
  "cn": "良乡火车站",
  "en": "Liangxiang Rwy. Sta.",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M21": 4
  }
 },
 "M564": {
  "type": "tsf",
  "x": 1452,
  "y": 2695,
  "cn": "郭公庄",
  "en": "Guogongzhuang",
  "align": "right",
  "offset": {
   "x": 0.99,
   "y": -8.34
  },
  "transferNodes": [
   {
    "lineId": "M9",
    "dx": 0.99,
    "dy": 0
   },
   {
    "lineId": "M25",
    "dx": 0.99,
    "dy": -16.79
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M9": 1,
   "M25": 1
  }
 },
 "M559": {
  "type": "tsf",
  "x": 1670,
  "y": 2719,
  "cn": "高立庄",
  "en": "Gaolizhuang",
  "align": "top",
  "sameNameGroup": "D56",
  "offset": {
   "x": 0,
   "y": -11.94
  },
  "transferNodes": [
   {
    "lineId": "M9",
    "dx": -0.03,
    "dy": 11.02
   },
   {
    "lineId": "M31",
    "dx": -0.03,
    "dy": -11.07
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M9": 5,
   "M31": 4
  }
 },
 "M550": {
  "type": "tsf",
  "x": 1526,
  "y": 2605,
  "cn": "白盆窑",
  "en": "Baipenyao",
  "align": "right",
  "offset": {
   "x": 9,
   "y": -1.17
  },
  "transferNodes": [
   {
    "lineId": "M25",
    "dx": 0.07,
    "dy": 0.07
   },
   {
    "lineId": "M30",
    "dx": -16.8,
    "dy": -16.8
   },
   {
    "lineId": "M31",
    "dx": 15.47,
    "dy": 15.47
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M25": 1,
   "M30": 4,
   "M31": 4
  }
 },
 "M526": {
  "type": "dot",
  "x": 1576,
  "y": 2470,
  "cn": "花乡东桥",
  "en": "Huaxiang Dongqiao",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M529": {
  "type": "dot",
  "x": 1374,
  "y": 2476,
  "cn": "科怡路",
  "en": "Keyi Rd",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M9": 1
  }
 },
 "M501": {
  "type": "tsf",
  "x": 1454,
  "y": 2368,
  "cn": "丰台站",
  "en": "Fengtai Rwy. Sta.",
  "align": "right",
  "offset": {
   "x": 27.35,
   "y": -8.68
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": 7.63,
    "dy": -20.87
   },
   {
    "lineId": "M16",
    "dx": 29.3,
    "dy": -20.88
   },
   {
    "lineId": "M21",
    "dx": -13.91,
    "dy": -20.87
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    0,
    2
   ]
  ],
  "lineTiers": {
   "M10": 1,
   "M16": 1,
   "M21": 4
  }
 },
 "M475": {
  "type": "dot",
  "x": 1374,
  "y": 2245,
  "cn": "丰台东大街",
  "en": "Fengtai East St",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M9": 1
  }
 },
 "M457": {
  "type": "tsf",
  "x": 1375,
  "y": 2171,
  "cn": "七里庄",
  "en": "Qilizhuang",
  "align": "right",
  "offset": {
   "x": 1,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M9",
    "dx": -1.05,
    "dy": 0
   },
   {
    "lineId": "M14",
    "dx": 9.88,
    "dy": -10.92
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M9": 1,
   "M14": 1
  }
 },
 "M427": {
  "type": "tsf",
  "x": 1692,
  "y": 2138,
  "cn": "丽泽商务区",
  "en": "Lize Business District",
  "align": "top-left",
  "offset": {
   "x": 22.58,
   "y": -21.96
  },
  "transferNodes": [
   {
    "lineId": "M11",
    "dx": -22.33,
    "dy": -0.35
   },
   {
    "lineId": "M14",
    "dx": 0.06,
    "dy": 22.16
   },
   {
    "lineId": "M16",
    "dx": 0.06,
    "dy": -0.35
   },
   {
    "lineId": "M25",
    "dx": 0.06,
    "dy": -22.17
   },
   {
    "lineId": "M35",
    "dx": 22.28,
    "dy": -0.35
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    2,
    1
   ],
   [
    2,
    4
   ],
   [
    2,
    3
   ]
  ],
  "lineTiers": {
   "M11": 3,
   "M14": 1,
   "M16": 1,
   "M25": 3,
   "M35": 2
  }
 },
 "M347": {
  "type": "tsf",
  "x": 1939,
  "y": 1766,
  "cn": "复兴门",
  "en": "Fuxingmen",
  "align": "bottom-left",
  "offset": {
   "x": -13,
   "y": 12
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": -1,
    "dy": 11.54
   },
   {
    "lineId": "M2",
    "dx": -12.15,
    "dy": 22.69
   },
   {
    "lineId": "M19",
    "dx": 10.97,
    "dy": -23.53
   },
   {
    "lineId": "R1",
    "dx": -1,
    "dy": -11.55
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    2,
    3
   ],
   [
    0,
    3
   ]
  ],
  "siblings": [
   {
    "lineId": "",
    "cn": "太平桥",
    "en": "Taipingqiao",
    "align": "bottom-right",
    "offset": {
     "x": 12.52,
     "y": -42.72
    }
   }
  ],
  "lineTiers": {
   "M1": 1,
   "M2": 1,
   "M19": 1,
   "R1": 5
  }
 },
 "M462": {
     "type": "dot",
     "x": 1801,
     "y": 2160,
     "cn": "菜户营",
     "en": "Caihuying",
     "align": "bottom-right",
     "sameNameGroup": "D48",
     "offset": { "x": -2, "y": -2 },
     "hideLabel": true,
  "lineTiers": {
   "M14": 1
  }
 },
 "M456": {
  "type": "tsf",
  "x": 1950,
  "y": 2171,
  "cn": "景风门",
  "en": "Jingfengmen",
  "align": "right",
  "offset": {
   "x": 1.17,
   "y": 6.5
  },
  "transferNodes": [
   {
    "lineId": "M14",
    "dx": 10.87,
    "dy": -10.88
   },
   {
    "lineId": "M19",
    "dx": -0.02,
    "dy": -21
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M14": 1,
   "M19": 1
  }
 },
 "M419": {
  "type": "dot",
  "x": 1717,
  "y": 2057,
  "cn": "红莲南路",
  "en": "Honglian South Rd",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M16": 1
  }
 },
 "M539": {
  "type": "dot",
  "x": 1442,
  "y": 2539,
  "cn": "四合庄",
  "en": "Sihezhuang",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M30": 4
  }
 },
 "M538": {
  "type": "tsf",
  "x": 1263,
  "y": 2551,
  "cn": "总部基地",
  "en": "Advanced Business Park",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M21",
    "dx": 0,
    "dy": 0
   },
   {
    "lineId": "M30",
    "dx": 11.83,
    "dy": -11.83
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M21": 4,
   "M30": 4
  }
 },
 "M537": {
  "type": "dot",
  "x": 1208,
  "y": 2539,
  "cn": "南信号",
  "en": "Nanxinhao",
  "align": "top-right",
  "sameNameGroup": "D12",
  "offset": {
   "x": -11.8,
   "y": 0.16
  },
  "lineTiers": {
   "M30": 4
  }
 },
 "M534": {
  "type": "dot",
  "x": 1118,
  "y": 2467,
  "cn": "榆树庄",
  "en": "Yushuzhuang",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M16": 1
  }
 },
 "M518": {
  "type": "dot",
  "x": 1063,
  "y": 2467,
  "cn": "洪泰庄",
  "en": "Hongtaizhuang",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M16": 1
  }
 },
 "M535": {
  "type": "dot",
  "x": 988,
  "y": 2467,
  "cn": "宛平城",
  "en": "Wanpingcheng",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M16": 1
  }
 },
 "M522": {
  "type": "tsf",
  "x": 1174,
  "y": 2478,
  "cn": "看丹",
  "en": "Kandan",
  "align": "bottom-left",
  "offset": {
   "x": -0.23,
   "y": -9.52
  },
  "transferNodes": [
   {
    "lineId": "M16",
    "dx": 11.16,
    "dy": -11.16
   },
   {
    "lineId": "M30",
    "dx": -0.01,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M16": 1,
   "M30": 4
  }
 },
 "M507": {
  "type": "dot",
  "x": 1174,
  "y": 2388,
  "cn": "看丹北",
  "en": "Kandan North",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M30": 4
  }
 },
 "M489": {
  "type": "dot",
  "x": 1174,
  "y": 2283,
  "cn": "程庄子",
  "en": "Chengzhuangzi",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M30": 4
  }
 },
 "M477": {
  "type": "dot",
  "x": 1174,
  "y": 2230,
  "cn": "五里店",
  "en": "Wulidian",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M30": 4
  }
 },
 "M411": {
  "type": "dot",
  "x": 1174,
  "y": 2038,
  "cn": "梅市口",
  "en": "Meishikou",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M30": 4
  }
 },
 "M455": {
  "type": "tsf",
  "x": 1174,
  "y": 2171,
  "cn": "郭庄子",
  "en": "Guozhuangzi",
  "align": "top-right",
  "offset": {
   "x": 0.38,
   "y": -11.56
  },
  "transferNodes": [
   {
    "lineId": "M14",
    "dx": 10.92,
    "dy": -10.92
   },
   {
    "lineId": "M30",
    "dx": -0.01,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M14": 1,
   "M30": 4
  }
 },
 "M459": {
  "type": "tsf",
  "x": 855,
  "y": 2172,
  "cn": "张郭庄",
  "en": "Zhangguozhuang",
  "align": "right",
  "offset": {
   "x": 1.52,
   "y": 5.72
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": 0.06,
    "dy": -12.18
   },
   {
    "lineId": "M14",
    "dx": 15.92,
    "dy": -12.18
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M1": 2,
   "M14": 1
  }
 },
 "M476": {
  "type": "dot",
  "x": 1462,
  "y": 2245,
  "cn": "泥洼",
  "en": "Niwa",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M10": 1
  }
 },
 "M502": {
  "type": "tsf",
  "x": 1576,
  "y": 2384,
  "cn": "首经贸",
  "en": "Capital Univ. of Economics and Business",
  "align": "bottom-right",
  "offset": {
   "x": -0.17,
   "y": 11.67
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": 11.5,
    "dy": 11.34
   },
   {
    "lineId": "M25",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M10": 1,
   "M25": 1
  }
 },
 "M484": {
  "type": "tsf",
  "x": 1576,
  "y": 2265,
  "cn": "东管头南",
  "en": "Dongguantou South",
  "align": "right",
  "offset": {
   "x": 0.5,
   "y": 2.5
  },
  "transferNodes": [
   {
    "lineId": "M16",
    "dx": -14.28,
    "dy": 3.86
   },
   {
    "lineId": "M25",
    "dx": -0.33,
    "dy": 3.87
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M16": 1,
   "M25": 1
  }
 },
 "M515": {
  "type": "dot",
  "x": 1733,
  "y": 2395,
  "cn": "纪家庙",
  "en": "Jijiamiao",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M10": 1
  }
 },
 "M516": {
     "type": "tsf",
     "x": 1939,
     "y": 2406,
     "cn": "草桥",
     "en": "Caoqiao",
     "align": "left",
     "sameNameGroup": "D47",
     "offset": { "x": -2, "y": 0 },
     "transferNodes": [{ "lineId": "M10", "dx": 0, "dy": -11.14 }, { "lineId": "M19", "dx": 11.06, "dy": -23.2 }, { "lineId": "M35", "dx": -11.51, "dy": 0.37 }],
     "transferEdges": [[0, 1], [0, 2]],
     "hideLabel": true,
  "lineTiers": {
   "M10": 1,
   "M19": 1,
   "M35": 1
  }
 },
 "M234": {
  "type": "tsf",
  "x": 1927,
  "y": 1544,
  "cn": "车公庄",
  "en": "Chegongzhuang",
  "align": "top-right",
  "offset": {
   "x": 0.7,
   "y": 0.34
  },
  "transferNodes": [
   {
    "lineId": "M2",
    "dx": 0.01,
    "dy": -11.5
   },
   {
    "lineId": "M6",
    "dx": -11,
    "dy": 0.52
   },
   {
    "lineId": "M18",
    "dx": -22.16,
    "dy": -12
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M2": 1,
   "M6": 1,
   "M18": 2
  }
 },
 "M296": {
  "type": "dot",
  "x": 1938,
  "y": 1711,
  "cn": "金融街",
  "en": "Jinrong St",
  "align": "top-right",
  "offset": {
   "x": -10,
   "y": 0
  },
  "lineTiers": {
   "M25": 3
  }
 },
 "M357": {
  "type": "dot",
  "x": 1961,
  "y": 1866,
  "cn": "长椿街",
  "en": "Changchun St",
  "align": "top-right",
  "offset": {
   "x": -11.08,
   "y": -0.56
  },
  "lineTiers": {
   "M2": 1
  }
 },
 "M380": {
  "type": "dot",
  "x": 1950,
  "y": 1930,
  "cn": "牛街",
  "en": "Niujie St",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M19": 1
  }
 },
 "M358": {
  "type": "dot",
  "x": 2215,
  "y": 1866,
  "cn": "和平门",
  "en": "Hepingmen",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M2": 1
  }
 },
 "M361": {
  "type": "tsf",
  "x": 2123,
  "y": 1855,
  "cn": "宣武门",
  "en": "Xuanwumen",
  "align": "top-left",
  "offset": {
   "x": 0.39,
   "y": 11.47
  },
  "transferNodes": [
   {
    "lineId": "M2",
    "dx": 11.04,
    "dy": 11.05
   },
   {
    "lineId": "M4",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M2": 1,
   "M4": 1
  }
 },
 "M399": {
  "type": "tsf",
  "x": 2123,
  "y": 1992,
  "cn": "菜市口",
  "en": "Caishikou",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M4",
    "dx": 0,
    "dy": 0
   },
   {
    "lineId": "M7",
    "dx": 11.44,
    "dy": -11.45
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M4": 1,
   "M7": 1
  }
 },
 "M406": {
  "type": "tsf",
  "x": 1717,
  "y": 1968,
  "cn": "达官营",
  "en": "Daguanying",
  "align": "left",
  "offset": {
   "x": -2,
   "y": -7
  },
  "transferNodes": [
   {
    "lineId": "M7",
    "dx": 11.71,
    "dy": 11.71
   },
   {
    "lineId": "M16",
    "dx": -0.01,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M7": 1,
   "M16": 1
  }
 },
 "M422": {
  "type": "dot",
  "x": 2123,
  "y": 2066,
  "cn": "陶然亭",
  "en": "Taoranting",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M487": {
  "type": "dot",
  "x": 2123,
  "y": 2285,
  "cn": "马家堡",
  "en": "Majiapu",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M503": {
  "type": "tsf",
  "x": 2123,
  "y": 2384,
  "cn": "角门西",
  "en": "Jiaomen West",
  "align": "top-left",
  "offset": {
   "x": -1.16,
   "y": 10.91
  },
  "transferNodes": [
   {
    "lineId": "M4",
    "dx": 0,
    "dy": 0
   },
   {
    "lineId": "M10",
    "dx": 11.5,
    "dy": 11.51
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M4": 1,
   "M10": 1
  }
 },
 "M500": {
  "type": "tsf",
  "x": 2232,
  "y": 2395,
  "cn": "角门东",
  "en": "Jiaomen East",
  "align": "top-right",
  "offset": {
   "x": -16.36,
   "y": -1.47
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": 3.17,
    "dy": 0
   },
   {
    "lineId": "M20",
    "dx": 3.18,
    "dy": 13.64
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M10": 1,
   "M20": 4
  }
 },
 "M530": {
  "type": "dot",
  "x": 2057,
  "y": 2475,
  "cn": "公益西桥",
  "en": "Gongyi Xiqiao",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M544": {
  "type": "tsf",
  "x": 1987,
  "y": 2562,
  "cn": "新宫",
  "en": "Xingong",
  "align": "right",
  "offset": {
   "x": 2.41,
   "y": -9.33
  },
  "transferNodes": [
   {
    "lineId": "M4",
    "dx": 0.98,
    "dy": -17.94
   },
   {
    "lineId": "M19",
    "dx": 0.97,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M4": 1,
   "M19": 1
  }
 },
 "M549": {
  "type": "dot",
  "x": 2052,
  "y": 2627,
  "cn": "新宫南",
  "en": "Xingong South",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M19": 3
  }
 },
 "M524": {
     "type": "dot",
     "x": 1950,
     "y": 2517,
     "cn": "新发地",
     "en": "Xinfadi",
     "align": "right",
     "sameNameGroup": "D28",
     "offset": { "x": 2, "y": 0 },
     "hideLabel": true,
  "lineTiers": {
   "M19": 1
  }
 },
 "M561": {
  "type": "tsf",
  "x": 2145,
  "y": 2708,
  "cn": "南苑西",
  "en": "Nanyuan West",
  "align": "top-right",
  "offset": {
   "x": -15.5,
   "y": -1.83
  },
  "transferNodes": [
   {
    "lineId": "M19",
    "dx": 3.13,
    "dy": 13.75
   },
   {
    "lineId": "M31",
    "dx": 3.13,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M19": 5,
   "M31": 4
  }
 },
 "M577": {
  "type": "dot",
  "x": 2095,
  "y": 2770,
  "cn": "西红门东",
  "en": "Xihongmen East",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M19": 3
  }
 },
 "M598": {
  "type": "dot",
  "x": 2096,
  "y": 2896,
  "cn": "团河西",
  "en": "Tuanhe West",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M19": 3
  }
 },
 "M610": {
  "type": "dot",
  "x": 2096,
  "y": 2955,
  "cn": "观音寺",
  "en": "Guanyinsi",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M19": 3
  }
 },
 "M616": {
  "type": "dot",
  "x": 2096,
  "y": 3025,
  "cn": "海子角",
  "en": "Haizijiao",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 0
  },
  "lineTiers": {
   "M19": 3
  }
 },
 "M592": {
  "type": "tsf",
  "x": 2096,
  "y": 2850,
  "cn": "高米店东",
  "en": "Gaomidian East",
  "align": "left",
  "offset": {
   "x": -2,
   "y": -6
  },
  "transferNodes": [
   {
    "lineId": "M19",
    "dx": -0.01,
    "dy": 0
   },
   {
    "lineId": "M20",
    "dx": 11.18,
    "dy": 11.19
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M19": 3,
   "M20": 3
  }
 },
 "M560": {
  "type": "tsf",
  "x": 2286,
  "y": 2719,
  "cn": "南苑",
  "en": "Nanyuan",
  "align": "right",
  "sameNameGroup": "D14",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M20",
    "dx": -0.06,
    "dy": -0.22
   },
   {
    "lineId": "M31",
    "dx": 11.05,
    "dy": -11.33
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M20": 4,
   "M31": 4
  }
 },
 "M584": {
 "type": "tsf",
 "x": 2297,
 "y": 2872,
 "cn": "南苑南",
 "en": "Nanyuan South",
 "align": "top-right",
 "sameNameGroup": "D15",
 "offset": {
  "x": -10.31,
  "y": -13.7
 },
 "transferNodes": [
  {
   "lineId": "M19",
   "dx": -1.11,
   "dy": -0.75
  },
  {
   "lineId": "M20",
   "dx": -11.1,
   "dy": 9.24
  },
  {
   "lineId": "M23",
   "dx": 8,
   "dy": -10.79,
   "pending": true
  }
 ],
 "transferEdges": [
  [
   0,
   1
  ],
  [
   0,
   2
  ]
 ],
  "lineTiers": {
   "M19": 5,
   "M20": 4,
   "M23": 7
  }
 },
 "M587": {
  "type": "dot",
  "x": 2198,
  "y": 2861,
  "cn": "团河",
  "en": "Tuanhe",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M20": 5
  }
 },
 "M588": {
  "type": "no",
  "x": 2438,
  "y": 2861,
  "cn": "医药创新公园",
  "en": "Medical Innovation Park",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M23": 7
  }
 },
 "M589": {
  "type": "no",
  "x": 2721,
  "y": 2861,
  "cn": "黄亦路",
  "en": "Huangyi Rd",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M23": 7
  }
 },
 "M590": {
  "type": "no",
  "x": 2819,
  "y": 2861,
  "cn": "博兴",
  "en": "Boxing",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M23": 7
  }
 },
 "M579": {
  "type": "dot",
  "x": 1841,
  "y": 2789,
  "cn": "高米店北",
  "en": "Gaomidian North",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M562": {
  "type": "dot",
  "x": 1910,
  "y": 2708,
  "cn": "欣旺大街",
  "en": "Xinwang St",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M31": 5
  }
 },
 "M571": {
  "type": "dot",
  "x": 1978,
  "y": 2708,
  "cn": "同华大街",
  "en": "Tonghua St",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M31": 5
  }
 },
 "M563": {
  "type": "dot",
  "x": 2048,
  "y": 2708,
  "cn": "西营房",
  "en": "Xiyingfang",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M31": 4
  }
 },
 "M591": {
  "type": "tsf",
  "x": 1841,
  "y": 2850,
  "cn": "高米店南",
  "en": "Gaomidian South",
  "align": "left",
  "offset": {
   "x": -1.17,
   "y": -6
  },
  "transferNodes": [
   {
    "lineId": "M4",
    "dx": 0.06,
    "dy": 0
   },
   {
    "lineId": "M20",
    "dx": 11.24,
    "dy": 11.19
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M4": 1,
   "M20": 3
  }
 },
 "M597": {
  "type": "dot",
  "x": 1841,
  "y": 2893,
  "cn": "枣园",
  "en": "Zaoyuan",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M595": {
  "type": "dot",
  "x": 1586,
  "y": 2861,
  "cn": "郝庄子",
  "en": "Haozhuangzi",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M20": 3
  }
 },
 "M580": {
  "type": "dot",
  "x": 1464,
  "y": 2804,
  "cn": "狼垡",
  "en": "Langfa",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M21": 5
  }
 },
 "M619": {
  "type": "dot",
  "x": 1486,
  "y": 3002,
  "cn": "芦求路",
  "en": "Luqiu Rd",
  "align": "right",
  "sameNameGroup": "D44",
  "offset": {
   "x": 1.26,
   "y": -29
  },
  "lineTiers": {
   "M20": 3
  }
 },
 "M631": {
  "type": "dot",
  "x": 1486,
  "y": 3074,
  "cn": "太福庄",
  "en": "Taifuzhuang",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M20": 3
  }
 },
 "M645": {
  "type": "dot",
  "x": 1486,
  "y": 3133,
  "cn": "北臧村",
  "en": "Beizangcun",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 0
  },
  "lineTiers": {
   "M20": 3
  }
 },
 "M604": {
  "type": "tsf",
  "x": 1474,
  "y": 2927,
  "cn": "清源西路",
  "en": "Qingyuan West Rd",
  "align": "right",
  "offset": {
   "x": 13,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "M21",
    "dx": -10.74,
    "dy": -0.1
   },
   {
    "lineId": "M20",
    "dx": 11.09,
    "dy": -0.11
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M20": 3,
   "M21": 5
  }
 },
 "M609": {
  "type": "dot",
  "x": 1155,
  "y": 2976,
  "cn": "广阳城",
  "en": "Guangyangcheng",
  "align": "top-left",
  "sameNameGroup": "D27",
  "offset": {
   "x": 2,
   "y": 2
  },
  "lineTiers": {
   "M25": 1
  }
 },
 "M602": {
  "type": "dot",
  "x": 1841,
  "y": 2925,
  "cn": "清源路",
  "en": "Qingyuan Rd",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M623": {
  "type": "dot",
  "x": 2286,
  "y": 3032,
  "cn": "孙村",
  "en": "Suncun",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M20": 4
  }
 },
 "M638": {
  "type": "dot",
  "x": 2244,
  "y": 3110,
  "cn": "礼贤东",
  "en": "Lixian East",
  "align": "top-left",
  "offset": {
   "x": 2,
   "y": 2
  },
  "lineTiers": {
   "M20": 5
  }
 },
 "M643": {
     "type": "dot",
     "x": 2214,
     "y": 3140,
     "cn": "礼贤",
     "en": "Lixian",
     "align": "top-left",
     "sameNameGroup": "D40",
     "offset": { "x": 2, "y": 2 },
     "hideLabel": true,
  "lineTiers": {
   "M20": 4
  }
 },
 "M649": {
  "type": "dot",
  "x": 2964,
  "y": 3169,
  "cn": "青云店",
  "en": "Qingyundian",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "YZ_T1": 5
  }
 },
 "M639": {
  "type": "dot",
  "x": 2275,
  "y": 3079,
  "cn": "魏善庄",
  "en": "Weishanzhuang",
  "align": "bottom-right",
  "sameNameGroup": "D57",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "M20": 5
  }
 },
 "M617": {
  "type": "dot",
  "x": 2165,
  "y": 3002,
  "cn": "大兴新城",
  "en": "Daxing Xincheng",
  "align": "left",
  "sameNameGroup": "D21",
  "offset": {
   "x": -2,
   "y": 6
  },
  "lineTiers": {
   "M35": 1
  }
 },
 "M612": {
  "type": "dot",
  "x": 2286,
  "y": 2978,
  "cn": "大兴新城东",
  "en": "Daxing Xincheng East",
  "align": "left",
  "sameNameGroup": "D22",
  "offset": {
   "x": -2,
   "y": -6
  },
  "lineTiers": {
   "M20": 4
  }
 },
 "M651": {
     "type": "tsf",
     "x": 2176,
     "y": 3207,
     "cn": "大兴机场",
     "en": "Daxing Airport",
     "align": "left",
     "sameNameGroup": "D23",
     "offset": { "x": -13, "y": 0 },
     "transferNodes": [{ "lineId": "M20", "dx": 11.87, "dy": 0.06 }, { "lineId": "M35", "dx": -10.91, "dy": 0.06 }],
     "transferEdges": [[0, 1]],
     "hideLabel": true,
  "lineTiers": {
   "M20": 4,
   "M35": 1
  }
 },
 "M652": {
     "type": "tsf",
     "x": 2176,
     "y": 3247,
     "cn": "大兴机场南",
     "en": "Daxing Airport South",
     "align": "left",
     "sameNameGroup": "D24",
     "offset": { "x": -13, "y": 0 },
     "transferNodes": [{ "lineId": "M20", "dx": 12.04, "dy": 0.11 }, { "lineId": "M35", "dx": -10.91, "dy": 0.11 }, { "lineId": "X", "dx": -10.91, "dy": 0.09 }],
     "transferEdges": [[0, 1], [1, 2]],
     "hideLabel": true,
  "lineTiers": {
   "M20": 4,
   "M35": 4,
   "X": 4
  }
 },
 "M665": {
  "type": "dot",
  "x": 2015,
  "y": 3311,
  "cn": "霸州开发区",
  "en": "Bazhou Economic<br>Development Zone",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "X",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "X": 2
  }
 },
 "M664": {
  "type": "dot",
  "x": 1583,
  "y": 3341,
  "cn": "雄安站",
  "en": "Xiongan Rwy. Sta.",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "X",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "X": 2
  }
 },
 "M667": {
  "type": "dot",
  "x": 1683,
  "y": 3341,
  "cn": "昝岗",
  "en": "Zangang",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "X",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "X": 2
  }
 },
 "M662": {
  "type": "dot",
  "x": 1383,
  "y": 3341,
  "cn": "大学",
  "en": "University",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "X",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "X": 2
  }
 },
 "M660": {
  "type": "dot",
  "x": 1183,
  "y": 3341,
  "cn": "雄安城际",
  "en": "Xiongan Intercity",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "X",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "X": 2
  }
 },
 "M658": {
  "type": "dot",
  "x": 983,
  "y": 3341,
  "cn": "政务中心",
  "en": "Government Center",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "X",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "X": 4
  }
 },
 "M656": {
  "type": "dot",
  "x": 783,
  "y": 3341,
  "cn": "小里西",
  "en": "Xiaoli West",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "X",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "X": 4
  }
 },
 "M655": {
  "type": "dot",
  "x": 683,
  "y": 3341,
  "cn": "寨里",
  "en": "Zhaili",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "X",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "X": 4
  }
 },
 "M653": {
  "type": "dot",
  "x": 270,
  "y": 3341,
  "cn": "保定东站",
  "en": "Baodingdong Rwy. Sta.",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "X",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "X": 4
  }
 },
 "M663": {
  "type": "dot",
  "x": 1483,
  "y": 3341,
  "cn": "雄州",
  "en": "Xiongzhou",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -4.35
  },
  "transferNodes": [
   {
    "lineId": "X",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "X": 2
  }
 },
 "M661": {
  "type": "dot",
  "x": 1283,
  "y": 3341,
  "cn": "金融岛",
  "en": "Financial Island",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "X",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "X": 2
  }
 },
 "M659": {
  "type": "dot",
  "x": 1083,
  "y": 3341,
  "cn": "中央方城",
  "en": "Central Square City",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "X",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "X": 4
  }
 },
 "M657": {
  "type": "dot",
  "x": 883,
  "y": 3341,
  "cn": "小里北",
  "en": "Xiaoli North",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "X",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "X": 4
  }
 },
 "M654": {
  "type": "dot",
  "x": 583,
  "y": 3341,
  "cn": "大因",
  "en": "Dayin",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "X",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "X": 4
  }
 },
 "M666": {
  "type": "dot",
  "x": 2109,
  "y": 3311,
  "cn": "永清临空",
  "en": "Yongqingxi Airport<br>Economic Zone",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "X",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "X": 2
  }
 },
 "M611": {
  "type": "dot",
  "x": 1841,
  "y": 2957,
  "cn": "黄村西大街",
  "en": "Huangcun West St",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M628": {
  "type": "dot",
  "x": 1841,
  "y": 3032,
  "cn": "黄村火车站",
  "en": "Huangcun Rwy. Sta.",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M632": {
  "type": "dot",
  "x": 1841,
  "y": 3073,
  "cn": "义和庄",
  "en": "Yihezhuang",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M642": {
  "type": "dot",
  "x": 1841,
  "y": 3111,
  "cn": "生物医药基地",
  "en": "Biomedical Base",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M648": {
  "type": "dot",
  "x": 1841,
  "y": 3151,
  "cn": "天宫院",
  "en": "Tiangongyuan",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 0
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M574": {
  "type": "tsf",
  "x": 1830,
  "y": 2719,
  "cn": "西红门",
  "en": "Xihongmen",
  "align": "right",
  "offset": {
   "x": 12.79,
   "y": 5.57
  },
  "transferNodes": [
   {
    "lineId": "M4",
    "dx": 11.35,
    "dy": 0.2
   },
   {
    "lineId": "M9",
    "dx": 0.25,
    "dy": 10.91
   },
   {
    "lineId": "M31",
    "dx": 0,
    "dy": -11.15
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M4": 1,
   "M9": 4,
   "M31": 4
  }
 },
 "M586": {
  "type": "dot",
  "x": 1736,
  "y": 2861,
  "cn": "高米店西",
  "en": "Gaomidian West",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M20": 3
  }
 },
 "M437": {
  "type": "tsf",
  "x": 2134,
  "y": 2149,
  "cn": "北京南站",
  "en": "Beijingnan Rwy. Sta.",
  "align": "top-left",
  "offset": {
   "x": -26.82,
   "y": -10.73
  },
  "transferNodes": [
   {
    "lineId": "M4",
    "dx": -11.14,
    "dy": -10.4
   },
   {
    "lineId": "M11",
    "dx": -11.15,
    "dy": 10.94
   },
   {
    "lineId": "M14",
    "dx": -32.69,
    "dy": 10.94
   },
   {
    "lineId": "M20",
    "dx": 11.45,
    "dy": 10.94
   }
  ],
  "transferEdges": [
   [
    1,
    2
   ],
   [
    2,
    3
   ],
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M4": 1,
   "M11": 4,
   "M14": 1,
   "M20": 4
  }
 },
 "M359": {
  "type": "tsf",
  "x": 2522,
  "y": 1855,
  "cn": "崇文门",
  "en": "Chongwenmen",
  "align": "top-left",
  "offset": {
   "x": -1,
   "y": 10
  },
  "transferNodes": [
   {
    "lineId": "M2",
    "dx": 11.05,
    "dy": 11.05
   },
   {
    "lineId": "M5",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M2": 1,
   "M5": 1
  }
 },
 "M407": {
  "type": "tsf",
  "x": 2533,
  "y": 1969,
  "cn": "磁器口",
  "en": "Ciqikou",
  "align": "bottom-right",
  "offset": {
   "x": -9,
   "y": 12
  },
  "transferNodes": [
   {
    "lineId": "M7",
    "dx": 7.97,
    "dy": 10.94
   },
   {
    "lineId": "M20",
    "dx": -1.25,
    "dy": 0.85
   },
   {
    "lineId": "M5",
    "dx": -11.25,
    "dy": -9.15
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M5": 1,
   "M7": 1,
   "M20": 4
  }
 },
 "M395": {
  "type": "tsf",
  "x": 2308,
  "y": 1992,
  "cn": "珠市口",
  "en": "Zhushikou",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M7",
    "dx": 11.42,
    "dy": -11.45
   },
   {
    "lineId": "M8",
    "dx": -0.02,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M7": 1,
   "M8": 1
  }
 },
 "M414": {
  "type": "tsf",
  "x": 2308,
  "y": 2060,
  "cn": "天桥",
  "en": "Tianqiao",
  "align": "right",
  "offset": {
   "x": 1.45,
   "y": -7.12
  },
  "transferNodes": [
   {
    "lineId": "M8",
    "dx": -0.02,
    "dy": 23
   },
   {
    "lineId": "M20",
    "dx": 11.17,
    "dy": 11.2
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M8": 1,
   "M20": 4
  }
 },
 "M443": {
  "type": "tsf",
  "x": 2308,
  "y": 2171,
  "cn": "永定门外",
  "en": "Outer Yongdingmen",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M8",
    "dx": -0.02,
    "dy": 0
   },
   {
    "lineId": "M14",
    "dx": 10.85,
    "dy": -10.88
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M8": 1,
   "M14": 1
  }
 },
 "M478": {
  "type": "tsf",
  "x": 2308,
  "y": 2282,
  "cn": "木樨园",
  "en": "Muxiyuan",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M8",
    "dx": -0.02,
    "dy": 0
   },
   {
    "lineId": "M11",
    "dx": 11.01,
    "dy": -11.04
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M8": 1,
   "M11": 4
  }
 },
 "M485": {
  "type": "dot",
  "x": 2215,
  "y": 2254,
  "cn": "洋桥",
  "en": "Yangqiao",
  "align": "bottom-left",
  "offset": {
   "x": 2,
   "y": -2
  },
  "lineTiers": {
   "M11": 4
  }
 },
 "M493": {
  "type": "dot",
  "x": 2308,
  "y": 2333,
  "cn": "海户屯",
  "en": "Haihutun",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M8": 1
  }
 },
 "M504": {
  "type": "tsf",
  "x": 2308,
  "y": 2406,
  "cn": "大红门",
  "en": "Dahongmen",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M8",
    "dx": -0.02,
    "dy": 0
   },
   {
    "lineId": "M10",
    "dx": 11.06,
    "dy": -11.09
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M8": 1,
   "M10": 1
  }
 },
 "M528": {
  "type": "dot",
  "x": 2308,
  "y": 2475,
  "cn": "大红门南",
  "en": "Dahongmen South",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M8": 1
  }
 },
 "M545": {
  "type": "tsf",
  "x": 2297,
  "y": 2560,
  "cn": "和义",
  "en": "Heyi",
  "align": "right",
  "offset": {
   "x": 13,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "M8",
    "dx": 11.23,
    "dy": 0
   },
   {
    "lineId": "M20",
    "dx": -11.12,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M8": 1,
   "M20": 4
  }
 },
 "M553": {
  "type": "dot",
  "x": 2381,
  "y": 2652,
  "cn": "东高地",
  "en": "Donggaodi",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M8": 1
  }
 },
 "M569": {
  "type": "tsf",
  "x": 2448,
  "y": 2708,
  "cn": "火箭万源",
  "en": "Huojian Wanyuan",
  "align": "bottom-left",
  "offset": {
   "x": 3.37,
   "y": 11.13
  },
  "transferNodes": [
   {
    "lineId": "M8",
    "dx": 0.28,
    "dy": 11.59
   },
   {
    "lineId": "M31",
    "dx": 11.29,
    "dy": -0.28
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M8": 1,
   "M31": 4
  }
 },
 "M576": {
  "type": "dot",
  "x": 2523,
  "y": 2794,
  "cn": "五福堂",
  "en": "Wufutang",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M8": 1
  }
 },
 "M557": {
  "type": "dot",
  "x": 2544,
  "y": 2708,
  "cn": "吉庆庄",
  "en": "Jiqingzhuang",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M31": 5
  }
 },
 "M558": {
  "type": "dot",
  "x": 2713,
  "y": 2708,
  "cn": "南海子",
  "en": "Nanhaizi",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M31": 4
  }
 },
 "M578": {
  "type": "dot",
  "x": 2839,
  "y": 2753,
  "cn": "荣京西街",
  "en": "Rongjing West St",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M31": 4
  }
 },
 "M570": {
  "type": "dot",
  "x": 2628,
  "y": 2708,
  "cn": "旧宫南",
  "en": "Jiugong South",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M31": 4
  }
 },
 "M573": {
  "type": "dot",
  "x": 2768,
  "y": 2730,
  "cn": "鹿圈",
  "en": "Lujuan",
  "align": "bottom-left",
  "offset": {
   "x": 2,
   "y": -2
  },
  "lineTiers": {
   "M31": 4
  }
 },
 "M585": {
 "type": "tsf",
 "x": 2600,
 "y": 2861,
 "cn": "德茂",
 "en": "Demao",
 "align": "bottom-left",
 "offset": {
  "x": 2.95,
  "y": 10.76
 },
 "transferNodes": [
  {
   "lineId": "M8",
   "dx": 3.35,
   "dy": 13.48
  },
  {
   "lineId": "M23",
   "dx": 3.34,
   "dy": 0.1,
   "pending": true
  }
 ],
 "transferEdges": [
  [
   0,
   1
  ]
 ],
  "lineTiers": {
   "M8": 1,
   "M23": 7
  }
 },
 "M599": {
  "type": "dot",
  "x": 2657,
  "y": 2928,
  "cn": "瀛海",
  "en": "Yinghai",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M8": 1
  }
 },
 "M607": {
     "type": "dot",
     "x": 2802,
     "y": 2967,
     "cn": "海宴庄",
     "en": "Haiyanzhuang",
     "align": "top",
     "sameNameGroup": "D35",
     "offset": { "x": 0, "y": -2 },
     "hideLabel": true,
  "lineTiers": {
   "M8": 4
  }
 },
 "M460": {
  "type": "dot",
  "x": 2215,
  "y": 2160,
  "cn": "陶然桥",
  "en": "Taoranqiao",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M14": 4
  }
 },
 "M465": {
  "type": "tsf",
  "x": 2522,
  "y": 2171,
  "cn": "蒲黄榆",
  "en": "Puhuangyu",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M14",
    "dx": 10.88,
    "dy": -10.88
   },
   {
    "lineId": "M5",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M5": 1,
   "M14": 1
  }
 },
 "M498": {
  "type": "tsf",
  "x": 2608,
  "y": 2395,
  "cn": "宋家庄",
  "en": "Songjiazhuang",
  "align": "bottom-left",
  "offset": {
   "x": 7.11,
   "y": 15.1
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": 5.28,
    "dy": 0.22
   },
   {
    "lineId": "M5",
    "dx": 5.48,
    "dy": 16.16
   },
   {
    "lineId": "M24",
    "dx": 5.28,
    "dy": 16.35
   }
  ],
  "transferEdges": [
      [0, 2]
  ],
  "lineTiers": {
   "M5": 1,
   "M10": 1,
   "M24": 1
  }
 },
 "M499": {
  "type": "dot",
  "x": 2727,
  "y": 2395,
  "cn": "成寿寺",
  "en": "Chengshousi",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M10": 1
  }
 },
 "M521": {
  "type": "dot",
  "x": 2669,
  "y": 2468,
  "cn": "肖村",
  "en": "Xiaocun",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M24": 1
  }
 },
 "M541": {
  "type": "dot",
  "x": 2764,
  "y": 2563,
  "cn": "旧宫",
  "en": "Jiugong",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M24": 1
  }
 },
 "M547": {
  "type": "dot",
  "x": 2808,
  "y": 2606,
  "cn": "亦庄桥",
  "en": "Yizhuangqiao",
  "align": "bottom-left",
  "offset": {
   "x": 2,
   "y": -2
  },
  "lineTiers": {
   "M24": 1
  }
 },
 "M552": {
  "type": "dot",
  "x": 2851,
  "y": 2650,
  "cn": "亦庄文化园",
  "en": "Yizhuang Culture Park",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M24": 1
  }
 },
 "M556": {
  "type": "dot",
  "x": 2895,
  "y": 2693,
  "cn": "万源街",
  "en": "Wanyuan St",
  "align": "bottom-left",
  "offset": {
   "x": 2,
   "y": -2
  },
  "lineTiers": {
   "M24": 1
  }
 },
 "M551": {
  "type": "dot",
  "x": 3064,
  "y": 2641,
  "cn": "碱庄",
  "en": "Jianzhuang",
  "align": "top-left",
  "offset": {
   "x": 2,
   "y": 2
  },
  "lineTiers": {
   "M31": 4
  }
 },
 "M540": {
  "type": "dot",
  "x": 3151,
  "y": 2554,
  "cn": "北神树南",
  "en": "Beishenshu South",
  "align": "top-left",
  "offset": {
   "x": 2,
   "y": 2
  },
  "lineTiers": {
   "M31": 5
  }
 },
 "M548": {
  "type": "dot",
  "x": 3202,
  "y": 2584,
  "cn": "定海园",
  "en": "Dinghaiyuan",
  "align": "top",
  "offset": {
   "x": 0,
   "y": 0
  },
  "lineTiers": {
   "YZ_T1": 1
  }
 },
 "M555": {
  "type": "dot",
  "x": 3149,
  "y": 2636,
  "cn": "定海园西",
  "en": "Dinghaiyuan West",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "YZ_T1": 1
  }
 },
 "M593": {
  "type": "dot",
  "x": 2964,
  "y": 2841,
  "cn": "亦庄同仁",
  "en": "Yizhuang Tongren",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "YZ_T1": 1
  }
 },
 "M594": {
  "type": "dot",
  "x": 2964,
  "y": 2875,
  "cn": "鹿圈东",
  "en": "Lujuan East",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "YZ_T1": 1
  }
 },
 "M606": {
  "type": "dot",
  "x": 2964,
  "y": 2940,
  "cn": "泰河路",
  "en": "Taihe Rd",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "YZ_T1": 1
  }
 },
 "M600": {
  "type": "dot",
  "x": 2964,
  "y": 2908,
  "cn": "九号村·奔驰北",
  "en": "Jiuhaocun-Benz North",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "YZ_T1": 1
  }
 },
 "M614": {
  "type": "dot",
  "x": 2964,
  "y": 2973,
  "cn": "四海庄",
  "en": "Sihaizhuang",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "YZ_T1": 1
  }
 },
 "M618": {
  "type": "dot",
  "x": 2964,
  "y": 3006,
  "cn": "太和桥北",
  "en": "Taiheqiao North",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "YZ_T1": 1
  }
 },
 "M627": {
  "type": "dot",
  "x": 2964,
  "y": 3039,
  "cn": "瑞合庄",
  "en": "Ruihezhuang",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "YZ_T1": 1
  }
 },
 "M630": {
  "type": "dot",
  "x": 2964,
  "y": 3071,
  "cn": "融兴街",
  "en": "Rongxing St",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "YZ_T1": 1
  }
 },
 "M640": {
  "type": "dot",
  "x": 2964,
  "y": 3104,
  "cn": "屈庄·奔驰南",
  "en": "Quzhuang-Benz South",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "YZ_T1": 1
  }
 },
 "M646": {
  "type": "dot",
  "x": 2964,
  "y": 3137,
  "cn": "老观里",
  "en": "Laoguanli",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "YZ_T1": 0
  }
 },
 "M565": {
  "type": "dot",
  "x": 3104,
  "y": 2681,
  "cn": "经海一路·京东方",
  "en": "Jinghai No.1 Rd-BOE",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "YZ_T1": 1
  }
 },
 "M568": {
  "type": "tsf",
  "x": 2930,
  "y": 2751,
  "cn": "荣京东街",
  "en": "Rongjing East St",
  "align": "top-left",
  "offset": {
   "x": -1.52,
   "y": 1.68
  },
  "transferNodes": [
   {
    "lineId": "M23", "pending": true,
    "dx": 11.85,
    "dy": 11.85
   },
   {
    "lineId": "M31",
    "dx": 0.38,
    "dy": 0.75
   },
   {
    "lineId": "M24",
    "dx": 11.86,
    "dy": -11.86
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M23": 7,
   "M24": 1,
   "M31": 4
  }
 },
 "M581": {
  "type": "tsf",
  "x": 2994,
  "y": 2791,
  "cn": "荣昌东街",
  "en": "Rongchang East St",
  "align": "right",
  "offset": {
   "x": 2.69,
   "y": 9.71
  },
  "transferNodes": [
   {
    "lineId": "YZ_T1",
    "dx": 25.01,
    "dy": -24.97
   },
   {
    "lineId": "M24",
    "dx": 24.99,
    "dy": -7.95
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M24": 1,
   "YZ_T1": 1
  }
 },
 "M582": {
  "type": "dot",
  "x": 3120,
  "y": 2783,
  "cn": "同济南路",
  "en": "Tongji South Rd",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M24": 1
  }
 },
 "M583": {
  "type": "dot",
  "x": 3192,
  "y": 2783,
  "cn": "经海路",
  "en": "Jinghai Rd",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M24": 1
  }
 },
 "M575": {
  "type": "dot",
  "x": 3315,
  "y": 2739,
  "cn": "次渠南",
  "en": "Ciqu South",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "M24": 1
  }
 },
 "M572": {
  "type": "dot",
  "x": 3059,
  "y": 2726,
  "cn": "亦创会展中心",
  "en": "Etrong Exhibition & Convention Center",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "YZ_T1": 1
  }
 },
 "M543": {
  "type": "dot",
  "x": 2720,
  "y": 2519,
  "cn": "小红门",
  "en": "Xiaohongmen",
  "align": "bottom-left",
  "sameNameGroup": "D26",
  "offset": {
   "x": 2,
   "y": -2
  },
  "lineTiers": {
   "M24": 1
  }
 },
 "M513": {
  "type": "dot",
  "x": 2882,
  "y": 2395,
  "cn": "分钟寺",
  "en": "Fenzhongsi",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M10": 1
  }
 },
 "M466": {
  "type": "tsf",
  "x": 2951,
  "y": 2171,
  "cn": "十里河",
  "en": "Shilihe",
  "align": "left",
  "offset": {
   "x": -13.43,
   "y": 5.24
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": -11.24,
    "dy": 11.28
   },
   {
    "lineId": "M14",
    "dx": 10.91,
    "dy": -10.87
   },
   {
    "lineId": "M17",
    "dx": -0.09,
    "dy": 0.13
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    2,
    1
   ]
  ],
  "lineTiers": {
   "M10": 1,
   "M14": 1,
   "M17": 1
  }
 },
 "M434": {
  "type": "tsf",
  "x": 2940,
  "y": 2105,
  "cn": "潘家园",
  "en": "Panjiayuan",
  "align": "bottom-right",
  "offset": {
   "x": 2,
   "y": -23
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": 0,
    "dy": 23
   },
   {
    "lineId": "M11",
    "dx": 11.09,
    "dy": 11.09
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M10": 1,
   "M11": 4
  }
 },
 "M474": {
  "type": "dot",
  "x": 3039,
  "y": 2259,
  "cn": "周家庄",
  "en": "Zhoujiazhuang",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M17": 1
  }
 },
 "M497": {
  "type": "dot",
  "x": 3152,
  "y": 2372,
  "cn": "十八里店",
  "en": "Shibalidian",
  "align": "right",
  "sameNameGroup": "D11",
  "offset": {
   "x": -0.9,
   "y": -12.23
  },
  "lineTiers": {
   "M17": 1
  }
 },
 "M523": {
  "type": "tsf",
  "x": 3235,
  "y": 2455,
  "cn": "北神树",
  "en": "Beishenshu",
  "align": "left",
  "offset": {
   "x": -1.78,
   "y": 7.56
  },
  "transferNodes": [
   {
    "lineId": "M17",
    "dx": -0.02,
    "dy": 0
   },
   {
    "lineId": "M31",
    "dx": 0.17,
    "dy": 15.19
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M17": 1,
   "M31": 4
  }
 },
 "M554": {
  "type": "tsf",
  "x": 3410,
  "y": 2637,
  "cn": "次渠",
  "en": "Ciqu",
  "align": "left",
  "offset": {
   "x": 23.43,
   "y": -29.51
  },
  "transferNodes": [
   {
    "lineId": "M17",
    "dx": 22.18,
    "dy": 14.71
   },
   {
    "lineId": "M37",
    "dx": 22.18,
    "dy": -0.17
   },
   {
    "lineId": "M24",
    "dx": 22.18,
    "dy": -16.1
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M17": 1,
   "M24": 1,
   "M37": 4
  }
 },
 "M567": {
     "type": "dot",
     "x": 3491,
     "y": 2711,
     "cn": "嘉会湖",
     "en": "Jiahuihu",
     "align": "left",
     "sameNameGroup": "D18",
     "offset": { "x": -2, "y": 0 },
     "hideLabel": true,
  "lineTiers": {
   "M17": 1
  }
 },
 "M542": {
  "type": "tsf",
  "x": 3499,
  "y": 2571,
  "cn": "亦庄火车站",
  "en": "Yizhuang Rwy. Sta.",
  "align": "top-left",
  "offset": {
   "x": -7.3,
   "y": -6.34
  },
  "transferNodes": [
   {
    "lineId": "M37",
    "dx": 7.68,
    "dy": 7.68
   },
   {
    "lineId": "M24",
    "dx": -7.93,
    "dy": -7.93
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M24": 1,
   "M37": 4
  }
 },
 "M527": {
  "type": "dot",
  "x": 3503,
  "y": 2474,
  "cn": "台湖西",
  "en": "Taihu West",
  "align": "top",
  "offset": {
   "x": 0,
   "y": 0
  },
  "lineTiers": {
   "M24": 2
  }
 },
 "M531": {
  "type": "dot",
  "x": 3674,
  "y": 2464,
  "cn": "台湖演艺小镇",
  "en": "Taihu Performance Town",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M517": {
  "type": "dot",
  "x": 3747,
  "y": 2464,
  "cn": "台湖",
  "en": "Taihu",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M532": {
  "type": "dot",
  "x": 3820,
  "y": 2464,
  "cn": "台湖东",
  "en": "Taihu East",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M536": {
  "type": "dot",
  "x": 3315,
  "y": 2535,
  "cn": "次渠北",
  "en": "Ciqu North",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M17": 1
  }
 },
 "M435": {
  "type": "tsf",
  "x": 3114,
  "y": 2105,
  "cn": "北工大西门",
  "en": "Beijing Univ. of Technology West Gate",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 28
  },
  "transferNodes": [
   {
    "lineId": "M11",
    "dx": 11.1,
    "dy": 11.09
   },
   {
    "lineId": "M14",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M11": 4,
   "M14": 1
  }
 },
 "M413": {
  "type": "dot",
  "x": 2940,
  "y": 2048,
  "cn": "劲松",
  "en": "Jingsong",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M10": 1
  }
 },
 "M433": {
  "type": "tsf",
  "x": 2848,
  "y": 2127,
  "cn": "潘家园西",
  "en": "Panjiayuan West",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -13.92
  },
  "transferNodes": [
   {
    "lineId": "M11",
    "dx": 0,
    "dy": -11.07
   },
   {
    "lineId": "M17",
    "dx": 0,
    "dy": 11.11
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M11": 4,
   "M17": 1
  }
 },
 "M439": {
  "type": "dot",
  "x": 2703,
  "y": 2160,
  "cn": "方庄",
  "en": "Fangzhuang",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M14": 1
  }
 },
 "M464": {
  "type": "dot",
  "x": 2421,
  "y": 2160,
  "cn": "景泰",
  "en": "Jingtai",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M14": 1
  }
 },
 "M514": {
  "type": "dot",
  "x": 2447,
  "y": 2395,
  "cn": "石榴庄",
  "en": "Shiliuzhuang",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M10": 1
  }
 },
 "M479": {
  "type": "tsf",
  "x": 2522,
  "y": 2282,
  "cn": "刘家窑",
  "en": "Liujiayao",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M11",
    "dx": 11.6,
    "dy": -11.6
   },
   {
    "lineId": "M5",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M5": 1,
   "M11": 4
  }
 },
 "M480": {
  "type": "dot",
  "x": 2703,
  "y": 2223,
  "cn": "方庄南",
  "en": "Fangzhuang South",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "M11": 5
  }
 },
 "M423": {
  "type": "dot",
  "x": 2522,
  "y": 2066,
  "cn": "天坛东门",
  "en": "Temple of Heaven East Gate",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M5": 1
  }
 },
 "M365": {
  "type": "tsf",
  "x": 2629,
  "y": 1857,
  "cn": "北京站",
  "en": "Beijing Rwy. Sta.",
  "align": "top-left",
  "offset": {
   "x": -6.74,
   "y": -5.2
  },
  "transferNodes": [
   {
    "lineId": "M2",
    "dx": -8.08,
    "dy": -8.19
   },
   {
    "lineId": "M20",
    "dx": 8.77,
    "dy": 8.66
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M2": 1,
   "M20": 4
  }
 },
 "M360": {
  "type": "tsf",
  "x": 2299,
  "y": 1866,
  "cn": "前门",
  "en": "Qianmen",
  "align": "top-left",
  "offset": {
   "x": 9.67,
   "y": 0.17
  },
  "transferNodes": [
   {
    "lineId": "M2",
    "dx": 20,
    "dy": -0.02
   },
   {
    "lineId": "M8",
    "dx": 9.59,
    "dy": -9.6
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M2": 1,
   "M8": 1
  }
 },
 "M288": {
  "type": "tsf",
  "x": 1927,
  "y": 1651,
  "cn": "阜成门",
  "en": "Fuchengmen",
  "align": "left",
  "offset": {
   "x": -0.96,
   "y": 5.2
  },
  "transferNodes": [
   {
    "lineId": "M2",
    "dx": 0.01,
    "dy": 0
   },
   {
    "lineId": "M3",
    "dx": 10.92,
    "dy": -10.92
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M2": 1,
   "M3": 0
  }
 },
 "M229": {
  "type": "tsf",
  "x": 2112,
  "y": 1533,
  "cn": "平安里",
  "en": "Ping’anli",
  "align": "top-right",
  "offset": {
   "x": 10.97,
   "y": 43.18
  },
  "transferNodes": [
   {
    "lineId": "M3",
    "dx": 0,
    "dy": -11.66
   },
   {
    "lineId": "M4",
    "dx": 10.91,
    "dy": 0.14
   },
   {
    "lineId": "M6",
    "dx": 0,
    "dy": 11.05
   },
   {
    "lineId": "M19",
    "dx": -11.27,
    "dy": -0.22
   }
  ],
  "transferEdges": [
      [0, 1],
      [1, 2],
      [2, 3],
      [0, 3]
  ],
  "lineTiers": {
   "M3": 0,
   "M4": 1,
   "M6": 1,
   "M19": 1
  }
 },
 "M222": {
  "type": "tsf",
  "x": 1927,
  "y": 1446,
  "cn": "西直门",
  "en": "Xizhimen",
  "align": "bottom-right",
  "offset": {
   "x": 0.52,
   "y": -0.06
  },
  "transferNodes": [
   {
    "lineId": "M2",
    "dx": 0.17,
    "dy": -22.16
   },
   {
    "lineId": "M4",
    "dx": 0.16,
    "dy": 0.16
   },
   {
    "lineId": "M18",
    "dx": -21.83,
    "dy": -22.16
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M2": 1,
   "M4": 1,
   "M18": 1
  }
 },
 "M338": {
  "type": "tsf",
  "x": 1576,
  "y": 1767,
  "cn": "军事博物馆",
  "en": "Military Museum",
  "align": "bottom-left",
  "offset": {
   "x": -0.79,
   "y": 13.02
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": -22.39,
    "dy": 11.16
   },
   {
    "lineId": "M7",
    "dx": -0.1,
    "dy": 11.16
   },
   {
    "lineId": "M9",
    "dx": 0.08,
    "dy": -11.65
   },
   {
    "lineId": "M21",
    "dx": 22.22,
    "dy": 11.16
   },
   {
    "lineId": "R1",
    "dx": 22.21,
    "dy": -11.65
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    3
   ],
   [
    1,
    2
   ],
   [
    1,
    4
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M7": 3,
   "M9": 1,
   "M21": 4,
   "R1": 5
  }
 },
 "M279": {
  "type": "dot",
  "x": 2123,
  "y": 1640,
  "cn": "西四",
  "en": "Xisi",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M297": {
  "type": "tsf",
  "x": 2123,
  "y": 1700,
  "cn": "灵境胡同",
  "en": "Lingjing Hutong",
  "align": "right",
  "offset": {
   "x": 2.03,
   "y": 11.54
  },
  "transferNodes": [
   {
    "lineId": "M4",
    "dx": -0.01,
    "dy": 11.13
   },
   {
    "lineId": "M25",
    "dx": -14.28,
    "dy": 11.14
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M4": 1,
   "M25": 3
  }
 },
 "M249": {
  "type": "tsf",
  "x": 2356,
  "y": 1533,
  "cn": "南锣鼓巷",
  "en": "Nanluoguxiang Alley",
  "align": "bottom-left",
  "offset": {
   "x": -6.24,
   "y": 12.01
  },
  "transferNodes": [
   {
    "lineId": "M3",
    "dx": -12,
    "dy": -11.14
   },
   {
    "lineId": "M6",
    "dx": -32.83,
    "dy": 10.71
   },
   {
    "lineId": "M8",
    "dx": -22.4,
    "dy": -0.73
   }
  ],
  "transferEdges": [
   [
    1,
    2
   ],
   [
    0,
    2
   ]
  ],
  "lineTiers": {
   "M3": 0,
   "M6": 1,
   "M8": 1
  }
 },
 "M273": {
  "type": "dot",
  "x": 2398,
  "y": 1598,
  "cn": "中国美术馆",
  "en": "National Art Museum",
  "align": "bottom-left",
  "offset": {
   "x": 2,
   "y": -2
  },
  "lineTiers": {
   "M8": 1
  }
 },
 "M291": {
  "type": "dot",
  "x": 2446,
  "y": 1673,
  "cn": "金鱼胡同",
  "en": "Jinyu Hutong",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M8": 1
  }
 },
 "M228": {
  "type": "tsf",
  "x": 2522,
  "y": 1532,
  "cn": "张自忠路",
  "en": "Zhangzizhong Rd",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M3",
    "dx": 10.58,
    "dy": -10.58
   },
   {
    "lineId": "M5",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M3": 0,
   "M5": 1
  }
 },
 "M253": {
  "type": "dot",
  "x": 2214,
  "y": 1544,
  "cn": "北海北",
  "en": "Beihai North",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M6": 1
  }
 },
 "M314": {
  "type": "dot",
  "x": 1885,
  "y": 1711,
  "cn": "月坛",
  "en": "Temple of Moon",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M25": 3
  }
 },
 "M268": {
  "type": "dot",
  "x": 1808,
  "y": 1640,
  "cn": "展览路",
  "en": "Zhanlan Rd",
  "align": "top-right",
  "offset": {
   "x": -11.79,
   "y": -0.31
  },
  "lineTiers": {
   "M3": 0
  }
 },
 "M093": {
  "type": "dot",
  "x": 1963,
  "y": 796,
  "cn": "朱房北",
  "en": "Zhufang North",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M27": 1
  }
 },
 "M102": {
  "type": "dot",
  "x": 2023,
  "y": 894,
  "cn": "学知园",
  "en": "Xuezhiyuan",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M27": 1
  }
 },
 "M084": {
 "type": "tsf",
 "x": 1894,
 "y": 805,
 "cn": "清河站",
 "en": "Qinghe Rwy. Sta.",
 "align": "bottom-right",
 "offset": {
  "x": 12,
  "y": -4
 },
 "transferNodes": [
  {
   "lineId": "M18",
   "dx": 10.98,
   "dy": 12.04
  },
  {
   "lineId": "M27",
   "dx": 10.99,
   "dy": -8.7
  },
  {
   "lineId": "M19",
   "dx": -10.16,
   "dy": 12.04
  }
 ],
 "transferEdges": [
  [
   0,
   2
  ],
  [
   0,
   1
  ]
 ],
  "lineTiers": {
   "M18": 1,
   "M19": 2,
   "M27": 1
  }
 },
 "M073": {
  "type": "tsf",
  "x": 1894,
  "y": 711,
  "cn": "西二旗",
  "en": "Xi’erqi",
  "align": "right",
  "offset": {
   "x": 13,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "M18",
    "dx": 11.2,
    "dy": 0
   },
   {
    "lineId": "M27",
    "dx": -11.31,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M18": 1,
   "M27": 1
  }
 },
 "M078": {
  "type": "dot",
  "x": 2023,
  "y": 744,
  "cn": "西三旗",
  "en": "Xisanqi",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M19": 2
  }
 },
 "M095": {
  "type": "dot",
  "x": 2084,
  "y": 854,
  "cn": "上清桥南",
  "en": "Shangqingqiao South",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M19": 2
  }
 },
 "M086": {
  "type": "tsf",
  "x": 2023,
  "y": 809,
  "cn": "清河小营桥",
  "en": "Qinghe Xiaoyingqiao",
  "align": "top-right",
  "offset": {
   "x": 5.7,
   "y": -6.59
  },
  "transferNodes": [
   {
    "lineId": "M19",
    "dx": 7.59,
    "dy": -7.58
   },
   {
    "lineId": "M27",
    "dx": -8.2,
    "dy": 8.2
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M19": 2,
   "M27": 1
  }
 },
 "M035": {
  "type": "dot",
  "x": 2522,
  "y": 530,
  "cn": "天通苑北",
  "en": "Tiantongyuan North",
  "align": "top",
  "offset": {
   "x": 0,
   "y": 0
  },
  "lineTiers": {
   "M5": 1
  }
 },
 "M045": {
  "type": "tsf",
  "x": 2522,
  "y": 575,
  "cn": "天通苑",
  "en": "Tiantongyuan",
  "align": "top-left",
  "offset": {
   "x": -1.57,
   "y": 9.86
  },
  "transferNodes": [
   {
    "lineId": "M18",
    "dx": 11.08,
    "dy": 11.08
   },
   {
    "lineId": "M5",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M5": 1,
   "M18": 1
  }
 },
 "M061": {
  "type": "tsf",
  "x": 2629,
  "y": 661,
  "cn": "北苑",
  "en": "Beiyuan",
  "align": "top-left",
  "sameNameGroup": "D10",
  "offset": {
   "x": 11.33,
   "y": 5.67
  },
  "transferNodes": [
   {
    "lineId": "M13",
    "dx": 1,
    "dy": 11.09
   },
   {
    "lineId": "M21",
    "dx": 11.36,
    "dy": 0.76
   },
   {
    "lineId": "M32",
    "dx": 22.36,
    "dy": -10.25
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M13": 1,
   "M21": 4,
   "M32": 4
  }
 },
 "M057": {
  "type": "dot",
  "x": 2522,
  "y": 631,
  "cn": "天通苑南",
  "en": "Tiantongyuan South",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M5": 1
  }
 },
 "M051": {
  "type": "dot",
  "x": 2662,
  "y": 616,
  "cn": "清河营",
  "en": "Qingheying",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M17": 1
  }
 },
 "M016": {
  "type": "dot",
  "x": 2641,
  "y": 424,
  "cn": "定泗路",
  "en": "Dingsi Rd",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M21": 3
  }
 },
 "M026": {
  "type": "dot",
  "x": 2641,
  "y": 490,
  "cn": "海䴖落",
  "en": "Haijingluo",
  "align": "top-right",
  "sameNameGroup": "D34",
  "offset": {
   "x": 0.5,
   "y": -12.83
  },
  "lineTiers": {
   "M21": 3
  }
 },
 "M011": {
  "type": "dot",
  "x": 2641,
  "y": 363,
  "cn": "北七家",
  "en": "Beiqijia",
  "align": "top",
  "offset": {
   "x": 0,
   "y": 0
  },
  "lineTiers": {
   "M21": 3
  }
 },
 "M091": {
  "type": "dot",
  "x": 2662,
  "y": 815,
  "cn": "红军营",
  "en": "Hongjunying",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M17": 1
  }
 },
 "M083": {
  "type": "dot",
  "x": 2522,
  "y": 769,
  "cn": "立水桥南",
  "en": "Lishuiqiao South",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M5": 1
  }
 },
 "M130": {
 "type": "tsf",
 "x": 2522,
 "y": 1077,
 "cn": "惠新西街北口",
 "en": "Huixin West St North Crossing",
 "align": "right",
 "offset": {
  "x": 2,
  "y": -28
 },
 "transferNodes": [
  {
   "lineId": "M33",
   "dx": 11.14,
   "dy": -11.14,
   "pending": true
  },
  {
   "lineId": "M5",
   "dx": 0,
   "dy": 0
  }
 ],
 "transferEdges": [
  [
   0,
   1
  ]
 ],
  "lineTiers": {
   "M5": 1,
   "M33": 7
  }
 },
 "M145": {
  "type": "tsf",
  "x": 2522,
  "y": 1178,
  "cn": "惠新西街南口",
  "en": "Huixin West St South Crossing",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": 11.72,
    "dy": -11.72
   },
   {
    "lineId": "M5",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M5": 1,
   "M10": 1
  }
 },
 "M167": {
  "type": "tsf",
  "x": 2522,
  "y": 1273,
  "cn": "和平西桥",
  "en": "Heping Xiqiao",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M12",
    "dx": 11.49,
    "dy": -11.49
   },
   {
    "lineId": "M5",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M5": 1,
   "M12": 1
  }
 },
 "M178": {
  "type": "dot",
  "x": 2522,
  "y": 1328,
  "cn": "和平里北街",
  "en": "Hepingli North St",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M5": 1
  }
 },
 "M096": {
  "type": "tsf",
  "x": 2522,
  "y": 855,
  "cn": "北苑路北",
  "en": "Beiyuan Rd North",
  "align": "left",
  "offset": {
   "x": -2,
   "y": -5
  },
  "transferNodes": [
   {
    "lineId": "M21",
    "dx": 15.62,
    "dy": -4.93
   },
   {
    "lineId": "M5",
    "dx": 0,
    "dy": -4.94
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M5": 1,
   "M21": 4
  }
 },
 "M117": {
  "type": "tsf",
  "x": 2522,
  "y": 959,
  "cn": "大屯路东",
  "en": "Datun Rd East",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M15",
    "dx": 11.44,
    "dy": -11.44
   },
   {
    "lineId": "M5",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M5": 1,
   "M15": 1
  }
 },
 "M046": {
  "type": "tsf",
  "x": 2652,
  "y": 574,
  "cn": "天通苑东",
  "en": "Tiantongyuan East",
  "align": "right",
  "offset": {
   "x": 12,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "M17",
    "dx": 10.57,
    "dy": 1
   },
   {
    "lineId": "M18",
    "dx": -0.28,
    "dy": 12.08
   },
   {
    "lineId": "M21",
    "dx": -11.28,
    "dy": 1
   }
  ],
  "transferEdges": [
   [
    2,
    1
   ],
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M17": 1,
   "M18": 1,
   "M21": 3
  }
 },
 "M012": {
  "type": "dot",
  "x": 2766,
  "y": 363,
  "cn": "未来科学城北",
  "en": "Future Science City North",
  "align": "top",
  "offset": {
   "x": 0,
   "y": 0
  },
  "lineTiers": {
   "M17": 1
  }
 },
 "M025": {
  "type": "dot",
  "x": 2747,
  "y": 462,
  "cn": "未来科学城",
  "en": "Future Science City",
  "align": "bottom-right",
  "sameNameGroup": "D31",
  "offset": {
   "x": -21.35,
   "y": 16.33
  },
  "lineTiers": {
   "M17": 1
  }
 },
 "M109": {
  "type": "tsf",
  "x": 2696,
  "y": 960,
  "cn": "望京西",
  "en": "Wangjing West",
  "align": "top-right",
  "offset": {
   "x": -10.92,
   "y": -13.63
  },
  "transferNodes": [
   {
    "lineId": "M13",
    "dx": -12.21,
    "dy": 9.01
   },
   {
    "lineId": "M15",
    "dx": 7.99,
    "dy": -11.79
   },
   {
    "lineId": "M17",
    "dx": -2.01,
    "dy": -1.8
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    2,
    1
   ]
  ],
  "lineTiers": {
   "M13": 1,
   "M15": 1,
   "M17": 1
  }
 },
 "M094": {
  "type": "dot",
  "x": 2861,
  "y": 830,
  "cn": "来广营",
  "en": "Laiguangying",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M14": 1
  }
 },
 "M097": {
  "type": "dot",
  "x": 2886,
  "y": 893,
  "cn": "东湖渠",
  "en": "Donghuqu",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M14": 1
  }
 },
 "M106": {
  "type": "tsf",
  "x": 2933,
  "y": 948,
  "cn": "望京",
  "en": "Wangjing",
  "align": "top",
  "offset": {
   "x": 22.83,
   "y": -2.32
  },
  "transferNodes": [
   {
    "lineId": "M14",
    "dx": 23.11,
    "dy": 14.83
   },
   {
    "lineId": "M15",
    "dx": 23.12,
    "dy": 0.06
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M14": 1,
   "M15": 1
  }
 },
 "M104": {
  "type": "dot",
  "x": 3082,
  "y": 894,
  "cn": "望京东",
  "en": "Wangjing East",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "M15": 1
  }
 },
 "M092": {
  "type": "tsf",
  "x": 3170,
  "y": 821,
  "cn": "崔各庄",
  "en": "Cuigezhuang",
  "align": "right",
  "offset": {
   "x": 2.83,
   "y": -7.46
  },
  "transferNodes": [
   {
    "lineId": "M15",
    "dx": 1.12,
    "dy": -16.76
   },
   {
    "lineId": "M32",
    "dx": 1.12,
    "dy": 1
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M15": 1,
   "M32": 4
  }
 },
 "M039": {
     "type": "dot",
     "x": 3442,
     "y": 534,
     "cn": "花梨坎",
     "en": "Hualikan",
     "align": "right",
     "sameNameGroup": "D46",
     "offset": { "x": 2, "y": 0 },
     "hideLabel": true,
  "lineTiers": {
   "M15": 1
  }
 },
 "M074": {
  "type": "dot",
  "x": 3233,
  "y": 743,
  "cn": "马泉营",
  "en": "Maquanying",
  "align": "top-left",
  "offset": {
   "x": 2,
   "y": 2
  },
  "lineTiers": {
   "M15": 1
  }
 },
 "M072": {
  "type": "dot",
  "x": 3290,
  "y": 686,
  "cn": "孙河",
  "en": "Sunhe",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "M15": 1
  }
 },
 "M021": {
  "type": "dot",
  "x": 3551,
  "y": 461,
  "cn": "后沙峪",
  "en": "Houshayu",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M15": 1
  }
 },
 "M022": {
  "type": "dot",
  "x": 3678,
  "y": 461,
  "cn": "南法信",
  "en": "Nanfaxin",
  "align": "top",
  "sameNameGroup": "D13",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M15": 1
  }
 },
 "M076": {
  "type": "dot",
  "x": 3861,
  "y": 719,
  "cn": "中德产业园",
  "en": "China-Germany Industrial Park",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "M20": 2
  }
 },
 "M027": {
  "type": "tsf",
  "x": 3927,
  "y": 472,
  "cn": "顺义",
  "en": "Shunyi",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M15",
    "dx": 11.05,
    "dy": -11.06
   },
   {
    "lineId": "M20",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M15": 1,
   "M20": 4
  }
 },
 "M037": {
  "type": "dot",
  "x": 3927,
  "y": 543,
  "cn": "燕京桥",
  "en": "Yanjingqiao",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M20": 2
  }
 },
 "M015": {
  "type": "dot",
  "x": 3927,
  "y": 407,
  "cn": "马坡",
  "en": "Mapo",
  "align": "top",
  "offset": {
   "x": 0,
   "y": 0
  },
  "lineTiers": {
   "M20": 5
  }
 },
 "M019": {
  "type": "dot",
  "x": 4059,
  "y": 461,
  "cn": "俸伯",
  "en": "Fengbo",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M15": 1
  }
 },
 "M020": {
  "type": "dot",
  "x": 4200,
  "y": 461,
  "cn": "南彩",
  "en": "Nancai",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M15": 3
  }
 },
 "M029": {
  "type": "dot",
  "x": 3775,
  "y": 461,
  "cn": "石门",
  "en": "Shimen",
  "align": "top-left",
  "offset": {
   "x": 13.02,
   "y": -1.41
  },
  "lineTiers": {
   "M15": 1
  }
 },
 "M120": {
  "type": "dot",
  "x": 3025,
  "y": 1031,
  "cn": "阜通",
  "en": "Futong",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M14": 1
  }
 },
 "M134": {
  "type": "tsf",
  "x": 3090,
  "y": 1112,
  "cn": "望京南",
  "en": "Wangjing South",
  "align": "left",
  "offset": {
   "x": -1.33,
   "y": -8
  },
  "transferNodes": [
   {
    "lineId": "M14",
    "dx": -0.01,
    "dy": -16.88
   },
   {
    "lineId": "M34",
    "dx": -0.01,
    "dy": -0.01
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M14": 1,
   "M34": 2
  }
 },
 "M116": {
  "type": "tsf",
  "x": 2427,
  "y": 948,
  "cn": "安立路",
  "en": "Anli Rd",
  "align": "top",
  "offset": {
   "x": -2,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "M15",
    "dx": -1.91,
    "dy": -0.36
   },
   {
    "lineId": "M21",
    "dx": -1.9,
    "dy": 14.19
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M15": 1,
   "M21": 4
  }
 },
 "M066": {
  "type": "tsf",
  "x": 2511,
  "y": 672,
  "cn": "立水桥",
  "en": "Lishuiqiao",
  "align": "top-left",
  "sameNameGroup": "D41",
  "offset": {
   "x": 9,
   "y": 54
  },
  "transferNodes": [
   {
    "lineId": "M13",
    "dx": 0,
    "dy": 0.01
   },
   {
    "lineId": "M5",
    "dx": 10.91,
    "dy": 11.09
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M5": 1,
   "M13": 1
  }
 },
 "M007": {
  "type": "dot",
  "x": 1910,
  "y": 244,
  "cn": "北邵洼",
  "en": "Beishaowa",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M27": 1
  }
 },
 "M006": {
  "type": "dot",
  "x": 1801,
  "y": 244,
  "cn": "昌平东关",
  "en": "Changping Dongguan",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M27": 1
  }
 },
 "M005": {
  "type": "dot",
  "x": 1675,
  "y": 244,
  "cn": "昌平",
  "en": "Changping",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M27": 1
  }
 },
 "M008": {
  "type": "dot",
  "x": 1533,
  "y": 217,
  "cn": "十三陵景区",
  "en": "Ming Tombs",
  "align": "bottom-left",
  "offset": {
   "x": 2,
   "y": -2
  },
  "lineTiers": {
   "M27": 1
  }
 },
 "M003": {
  "type": "dot",
  "x": 1409,
  "y": 187,
  "cn": "昌平西山口",
  "en": "Changping Xishankou",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M27": 1
  }
 },
 "M065": {
  "type": "dot",
  "x": 1528,
  "y": 636,
  "cn": "航天城",
  "en": "Aerospace Town",
  "align": "right",
  "sameNameGroup": "D42",
  "offset": {
   "x": 1.5,
   "y": -28.5
  },
  "lineTiers": {
   "M19": 5
  }
 },
 "M038": {
  "type": "dot",
  "x": 1528,
  "y": 547,
  "cn": "故宫北院",
  "en": "Palace Museum North Branch",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M19": 4
  }
 },
 "M030": {
  "type": "dot",
  "x": 1528,
  "y": 496,
  "cn": "上庄",
  "en": "Shangzhuang",
  "align": "top",
  "offset": {
   "x": 0,
   "y": 0
  },
  "lineTiers": {
   "M19": 4
  }
 },
 "M052": {
  "type": "dot",
  "x": 1097,
  "y": 643,
  "cn": "北安河",
  "en": "Beianhe",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M16": 1
  }
 },
 "M053": {
  "type": "dot",
  "x": 1190,
  "y": 643,
  "cn": "温阳路",
  "en": "Wenyang Rd",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M16": 1
  }
 },
 "M054": {
  "type": "dot",
  "x": 1276,
  "y": 643,
  "cn": "稻香湖路",
  "en": "Daoxianghu Rd",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M16": 1
  }
 },
 "M055": {
  "type": "dot",
  "x": 1362,
  "y": 643,
  "cn": "屯佃",
  "en": "Tundian",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M16": 1
  }
 },
 "M069": {
     "type": "dot",
     "x": 1431,
     "y": 643,
     "cn": "永丰",
     "en": "Yongfeng",
     "align": "bottom",
     "sameNameGroup": "D33",
     "offset": { "x": 0, "y": 2 },
     "hideLabel": true,
  "lineTiers": {
   "M16": 1
  }
 },
 "M070": {
  "type": "dot",
  "x": 1507,
  "y": 692,
  "cn": "永丰南",
  "en": "Yongfeng South",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M16": 1
  }
 },
 "M013": {
  "type": "dot",
  "x": 1823,
  "y": 376,
  "cn": "沙河大桥",
  "en": "Shahe Bridge",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M19": 5
  }
 },
 "M018": {
  "type": "dot",
  "x": 1831,
  "y": 515,
  "cn": "生命谷",
  "en": "Life Valley",
  "align": "right",
  "sameNameGroup": "D38",
  "offset": {
   "x": 0.36,
   "y": -7.6
  },
  "lineTiers": {
   "M19": 2
  }
 },
 "M048": {
  "type": "dot",
  "x": 1926,
  "y": 611,
  "cn": "生命科学园南",
  "en": "Life Science Park South",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M19": 2
  }
 },
 "M056": {
  "type": "tsf",
  "x": 1999,
  "y": 661,
  "cn": "龙泽西",
  "en": "Longze West",
  "align": "top",
  "sameNameGroup": "D60",
  "offset": {
   "x": 9.37,
   "y": -13.9
  },
  "transferNodes": [
   {
    "lineId": "M13",
    "dx": 9,
    "dy": 11.33
   },
   {
    "lineId": "M18",
    "dx": 9,
    "dy": -11.6
   },
   {
    "lineId": "M19",
    "dx": -11.76,
    "dy": 11.33
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M13": 2,
   "M18": 1,
   "M19": 2
  }
 },
 "M044": {
  "type": "dot",
  "x": 1926,
  "y": 548,
  "cn": "生命科学园",
  "en": "Life Science Park",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "M27": 1
  }
 },
 "M033": {
  "type": "tsf",
  "x": 1978,
  "y": 500,
  "cn": "朱辛庄",
  "en": "Zhuxinzhuang",
  "align": "left",
  "sameNameGroup": "D32",
  "offset": {
   "x": -13.26,
   "y": -4.68
  },
  "transferNodes": [
   {
    "lineId": "M8",
    "dx": 10.07,
    "dy": -0.01
   },
   {
    "lineId": "M27",
    "dx": -11.3,
    "dy": -0.01
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M8": 1,
   "M27": 1
  }
 },
 "M031": {
     "type": "dot",
     "x": 1880,
     "y": 490,
     "cn": "史各庄",
     "en": "Shigezhuang",
     "align": "right",
     "sameNameGroup": "D16",
     "offset": { "x": 2, "y": 0 },
     "hideLabel": true,
  "lineTiers": {
   "M19": 5
  }
 },
 "M017": {
  "type": "dot",
  "x": 1967,
  "y": 429,
  "cn": "巩华城",
  "en": "Gonghuacheng",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M27": 1
  }
 },
 "M014": {
  "type": "dot",
  "x": 1967,
  "y": 380,
  "cn": "沙河",
  "en": "Shahe",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M27": 1
  }
 },
 "M010": {
  "type": "tsf",
  "x": 1956,
  "y": 331,
  "cn": "沙河高教园",
  "en": "Shahe Univ. Park",
  "align": "right",
  "offset": {
   "x": 13.07,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "M19",
    "dx": -6.88,
    "dy": 0.03
   },
   {
    "lineId": "M27",
    "dx": 11.04,
    "dy": 0.03
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M19": 4,
   "M27": 1
  }
 },
 "M009": {
  "type": "dot",
  "x": 1967,
  "y": 283,
  "cn": "南邵",
  "en": "Nanshao",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M27": 1
  }
 },
 "M034": {
  "type": "dot",
  "x": 2110,
  "y": 500,
  "cn": "育知路",
  "en": "Yuzhi Rd",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M8": 1
  }
 },
 "M032": {
  "type": "dot",
  "x": 2214,
  "y": 500,
  "cn": "平西府",
  "en": "Pingxifu",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M8": 1
  }
 },
 "M042": {
  "type": "dot",
  "x": 2199,
  "y": 586,
  "cn": "文华路",
  "en": "Wenhua Rd",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M18": 1
  }
 },
 "M041": {
  "type": "dot",
  "x": 2116,
  "y": 586,
  "cn": "回龙观西大街",
  "en": "Huilongguan West St",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M18": 1
  }
 },
 "M043": {
  "type": "dot",
  "x": 2393,
  "y": 586,
  "cn": "霍营东",
  "en": "Huoying East",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M18": 1
  }
 },
 "M040": {
  "type": "dot",
  "x": 2581,
  "y": 586,
  "cn": "太平庄",
  "en": "Taipingzhuang",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M18": 1
  }
 },
 "M062": {
  "type": "dot",
  "x": 2393,
  "y": 672,
  "cn": "东小口",
  "en": "Dongxiaokou",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M13": 2
  }
 },
 "M050": {
  "type": "tsf",
  "x": 2275,
  "y": 597,
  "cn": "回龙观东大街",
  "en": "Huilongguan East St",
  "align": "right",
  "offset": {
   "x": -9.85,
   "y": -28.45
  },
  "transferNodes": [
   {
    "lineId": "M8",
    "dx": -11.31,
    "dy": 0.01
   },
   {
    "lineId": "M18",
    "dx": 0,
    "dy": -11.29
   },
   {
    "lineId": "M22",
    "dx": 11,
    "dy": 0.31
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M8": 1,
   "M18": 1,
   "M22": 5
  }
 },
 "M075": {
  "type": "dot",
  "x": 2264,
  "y": 726,
  "cn": "育新",
  "en": "Yuxin",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M8": 1
  }
 },
 "M059": {
  "type": "tsf",
  "x": 2264,
  "y": 672,
  "cn": "霍营",
  "en": "Huoying",
  "align": "top-left",
  "sameNameGroup": "D55",
  "offset": {
   "x": -0.77,
   "y": -0.77
  },
  "transferNodes": [
   {
    "lineId": "M8",
    "dx": -0.03,
    "dy": 9.83
   },
   {
    "lineId": "M13",
    "dx": 10.95,
    "dy": 0.01
   },
   {
    "lineId": "M22",
    "dx": 21.83,
    "dy": 10.13
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M8": 1,
   "M13": 1,
   "M22": 5
  }
 },
 "M082": {
  "type": "dot",
  "x": 2264,
  "y": 765,
  "cn": "西小口",
  "en": "Xixiaokou",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M8": 1
  }
 },
 "M088": {
  "type": "dot",
  "x": 2264,
  "y": 803,
  "cn": "永泰庄",
  "en": "Yongtaizhuang",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M8": 1
  }
 },
 "M098": {
  "type": "dot",
  "x": 2308,
  "y": 879,
  "cn": "林萃桥",
  "en": "Lincuiqiao",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M8": 1
  }
 },
 "M087": {
  "type": "dot",
  "x": 2286,
  "y": 785,
  "cn": "东升科技园",
  "en": "Dongsheng Science Park",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M22": 5
  }
 },
 "M103": {
  "type": "dot",
  "x": 2308,
  "y": 912,
  "cn": "森林公园南门",
  "en": "Forest Park South Gate",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M8": 1
  }
 },
 "M128": {
 "type": "tsf",
 "x": 2297,
 "y": 1055,
 "cn": "奥体中心",
 "en": "Olympic Sports Center",
 "align": "bottom-right",
 "offset": {
  "x": 11.53,
  "y": 11.53
 },
 "transferNodes": [
  {
   "lineId": "M8",
   "dx": 10.98,
   "dy": -0.07
  },
  {
   "lineId": "M21",
   "dx": 0,
   "dy": -11.05
  },
  {
   "lineId": "M22",
   "dx": -11.24,
   "dy": 0
  },
  {
   "lineId": "M33",
   "dx": 0,
   "dy": 10.91,
   "pending": true
  }
 ],
 "transferEdges": [
  [
   0,
   3
  ],
  [
   0,
   1
  ],
  [
   3,
   2
  ],
  [
   1,
   2
  ]
 ],
  "lineTiers": {
   "M8": 1,
   "M21": 4,
   "M22": 5,
   "M33": 7
  }
 },
 "M152": {
  "type": "tsf",
  "x": 2319,
  "y": 1156,
  "cn": "北土城",
  "en": "Beitucheng",
  "align": "bottom-right",
  "offset": {
   "x": -9,
   "y": 12.39
  },
  "transferNodes": [
   {
    "lineId": "M8",
    "dx": -10.9,
    "dy": 0.09
   },
   {
    "lineId": "M10",
    "dx": 0,
    "dy": 10.99
   },
   {
    "lineId": "M22",
    "dx": 0,
    "dy": -11.62
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    0,
    2
   ]
  ],
  "lineTiers": {
   "M8": 1,
   "M10": 1,
   "M22": 4
  }
 },
 "M136": {
  "type": "tsf",
  "x": 2112,
  "y": 1155,
  "cn": "牡丹园",
  "en": "Mudanyuan",
  "align": "top-right",
  "offset": {
   "x": -9.73,
   "y": -13.12
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": 0,
    "dy": 11.34
   },
   {
    "lineId": "M19",
    "dx": -11.31,
    "dy": 0.03
   },
   {
    "lineId": "M22",
    "dx": 0,
    "dy": -11.28
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M10": 1,
   "M19": 1,
   "M22": 4
  }
 },
 "M151": {
  "type": "tsf",
  "x": 2023,
  "y": 1178,
  "cn": "西土城",
  "en": "Xitucheng",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 6
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": 11.16,
    "dy": -11.16
   },
   {
    "lineId": "M27",
    "dx": -0.01,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M10": 1,
   "M27": 1
  }
 },
 "M114": {
  "type": "tsf",
  "x": 2023,
  "y": 959,
  "cn": "六道口",
  "en": "Liudaokou",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M15",
    "dx": 10.96,
    "dy": -10.96
   },
   {
    "lineId": "M27",
    "dx": -0.01,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M15": 1,
   "M27": 1
  }
 },
 "M105": {
 "type": "tsf",
 "x": 2112,
 "y": 959,
 "cn": "北沙滩",
 "en": "Beishatan",
 "align": "top-right",
 "offset": {
  "x": -10,
  "y": -12
 },
 "transferNodes": [
  {
   "lineId": "M15",
   "dx": 8.91,
   "dy": -10.94
  },
  {
   "lineId": "M19",
   "dx": -12.31,
   "dy": 10.09
  },
  {
   "lineId": "M33",
   "dx": -1.09,
   "dy": -0.93,
   "pending": true
  }
 ],
 "transferEdges": [
  [
   0,
   2
  ],
  [
   2,
   1
  ]
 ],
  "lineTiers": {
   "M15": 1,
   "M19": 2,
   "M33": 7
  }
 },
 "M129": {
  "type": "dot",
  "x": 2023,
  "y": 1085,
  "cn": "学院桥",
  "en": "Xueyuanqiao",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M27": 1
  }
 },
 "M111": {
  "type": "tsf",
  "x": 1894,
  "y": 937,
  "cn": "清华东路西口",
  "en": "Qinghua East Rd. West Crossing",
  "align": "right",
  "offset": {
   "x": 13,
   "y": -5.95
  },
  "transferNodes": [
   {
    "lineId": "M15",
    "dx": 0,
    "dy": 11.02
   },
   {
    "lineId": "M18",
    "dx": 11.24,
    "dy": -0.22
   },
   {
    "lineId": "M22",
    "dx": -10.9,
    "dy": 0.12
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M15": 1,
   "M18": 2,
   "M22": 4
  }
 },
 "M165": {
  "type": "tsf",
  "x": 2308,
  "y": 1273,
  "cn": "安华桥",
  "en": "Anhuaqiao",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M8",
    "dx": -0.01,
    "dy": 0
   },
   {
    "lineId": "M12",
    "dx": 11.48,
    "dy": -11.49
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M8": 1,
   "M12": 1
  }
 },
 "M166": {
  "type": "tsf",
  "x": 2413,
  "y": 1273,
  "cn": "安贞桥",
  "en": "Anzhenqiao",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M12",
    "dx": 11.52,
    "dy": -11.49
   },
   {
    "lineId": "M22",
    "dx": 0.02,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M12": 1,
   "M22": 4
  }
 },
 "M168": {
  "type": "tsf",
  "x": 2685,
  "y": 1273,
  "cn": "光熙门",
  "en": "Guangximen",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M12",
    "dx": 11.42,
    "dy": -11.49
   },
   {
    "lineId": "M13",
    "dx": -0.06,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M12": 1,
   "M13": 1
  }
 },
 "M184": {
  "type": "dot",
  "x": 2684,
  "y": 1356,
  "cn": "柳芳",
  "en": "Liufang",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M13": 1
  }
 },
 "M169": {
  "type": "tsf",
  "x": 2801,
  "y": 1273,
  "cn": "西坝河",
  "en": "Xibahe",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M12",
    "dx": 11.48,
    "dy": -11.49
   },
   {
    "lineId": "M17",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M12": 1,
   "M17": 1
  }
 },
 "M159": {
  "type": "dot",
  "x": 3044,
  "y": 1262,
  "cn": "将台西",
  "en": "Jiangtai West",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M12": 1
  }
 },
 "M180": {
  "type": "dot",
  "x": 2308,
  "y": 1339,
  "cn": "安德里北街",
  "en": "Andeli North St",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M8": 1
  }
 },
 "M216": {
  "type": "dot",
  "x": 2308,
  "y": 1458,
  "cn": "什刹海",
  "en": "Shichahai",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M8": 1
  }
 },
 "M127": {
 "type": "tsf",
 "x": 2185,
 "y": 1044,
 "cn": "健翔桥",
 "en": "Jianxiangqiao",
 "align": "bottom-left",
 "offset": {
  "x": 16.91,
  "y": 1.13
 },
 "transferNodes": [
  {
   "lineId": "M21",
   "dx": -3.84,
   "dy": 0.36
  },
  {
   "lineId": "M33",
   "dx": -3.84,
   "dy": -14.32,
   "pending": true
  }
 ],
 "transferEdges": [
  [
   0,
   1
  ]
 ],
  "lineTiers": {
   "M21": 5,
   "M33": 7
  }
 },
 "M115": {
  "type": "tsf",
  "x": 2297,
  "y": 959,
  "cn": "奥林匹克公园",
  "en": "Olympic Park",
  "align": "left",
  "offset": {
   "x": -13.12,
   "y": 7.62
  },
  "transferNodes": [
   {
    "lineId": "M8",
    "dx": 11.22,
    "dy": 0.16
   },
   {
    "lineId": "M15",
    "dx": 0,
    "dy": -11.06
   },
   {
    "lineId": "M22",
    "dx": -11,
    "dy": -0.06
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M8": 1,
   "M15": 1,
   "M22": 5
  }
 },
 "M099": {
  "type": "dot",
  "x": 1905,
  "y": 882,
  "cn": "上地",
  "en": "Shangdi",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M18": 1
  }
 },
 "M326": {
  "type": "tsf",
  "x": 4026,
  "y": 1755,
  "cn": "运河商务区",
  "en": "Canal Business District",
  "align": "left",
  "offset": {
   "x": -2.2,
   "y": 23.91
  },
  "transferNodes": [
   {
    "lineId": "M6",
    "dx": -2.62,
    "dy": 9.62
   },
   {
    "lineId": "M22",
    "dx": 7,
    "dy": -0.66
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M6": 1,
   "M22": 1
  }
 },
 "M325": {
  "type": "tsf",
  "x": 4157,
  "y": 1774,
  "cn": "芙蓉西路",
  "en": "Furong West Rd.",
  "align": "right",
  "offset": {
   "x": 0.41,
   "y": 7.71
  },
  "transferNodes": [
   {
    "lineId": "M22",
    "dx": -0.12,
    "dy": 16.34
   },
   {
    "lineId": "M38",
    "dx": -0.12,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M22": 1,
   "M38": 4
  }
 },
 "M304": {
  "type": "tsf",
  "x": 4224,
  "y": 1690,
  "cn": "武夷西",
  "en": "Wuyi West",
  "align": "left",
  "offset": {
   "x": -1.38,
   "y": 7.46
  },
  "transferNodes": [
   {
    "lineId": "M36",
    "dx": 0.18,
    "dy": 0
   },
   {
    "lineId": "M38",
    "dx": 0.18,
    "dy": 16.26
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M36": 2,
   "M38": 4
  }
 },
 "M363": {
  "type": "tsf",
  "x": 4083,
  "y": 1823,
  "cn": "通运门",
  "en": "Tongyunmen",
  "align": "top-right",
  "sameNameGroup": "D52",
  "offset": {
   "x": -17.83,
   "y": -13.5
  },
  "transferNodes": [
   {
    "lineId": "M6",
    "dx": -20.65,
    "dy": -22.39
   },
   {
    "lineId": "M38",
    "dx": -20.65,
    "dy": -8.47
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M6": 1,
   "M38": 4
  }
 },
 "M315": {
  "type": "dot",
  "x": 4271,
  "y": 1737,
  "cn": "三元村",
  "en": "Sanyuancun",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M36": 2
  }
 },
 "M368": {
  "type": "dot",
  "x": 4146,
  "y": 1844,
  "cn": "北运河西",
  "en": "North Canal West",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M6": 1
  }
 },
 "M287": {
  "type": "tsf",
  "x": 3898,
  "y": 1689,
  "cn": "北关桥",
  "en": "Beiguanqiao",
  "align": "top-left",
  "offset": {
   "x": 9.91,
   "y": 33.29
  },
  "transferNodes": [
   {
    "lineId": "M37",
    "dx": 11.05,
    "dy": -11.05
   },
   {
    "lineId": "R1",
    "dx": 0,
    "dy": -0.01
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M37": 4,
   "R1": 5
  }
 },
 "M312": {
  "type": "dot",
  "x": 3909,
  "y": 1735,
  "cn": "永顺东",
  "en": "Yongshun East",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M263": {
  "type": "dot",
  "x": 3974,
  "y": 1580,
  "cn": "西潞苑南",
  "en": "Xiluyuan South",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M36": 2
  }
 },
 "M226": {
  "type": "dot",
  "x": 3974,
  "y": 1449,
  "cn": "西潞苑",
  "en": "Xiluyuan",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M201": {
  "type": "dot",
  "x": 4047,
  "y": 1449,
  "cn": "东潞苑",
  "en": "Dongluyuan",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M223": {
  "type": "dot",
  "x": 4111,
  "y": 1449,
  "cn": "疃里西",
  "en": "Tuanli West",
  "align": "bottom-left",
  "sameNameGroup": "D39",
  "offset": {
   "x": 9,
   "y": 1.17
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M248": {
  "type": "dot",
  "x": 4047,
  "y": 1580,
  "cn": "通州会议中心",
  "en": "Tongzhou Meeting Center",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M36": 2
  }
 },
 "M272": {
  "type": "tsf",
  "x": 4158,
  "y": 1624,
  "cn": "龙旺庄",
  "en": "Longwangzhuang",
  "align": "right",
  "sameNameGroup": "D59",
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "M36",
    "dx": -25.47,
    "dy": -25.5
   },
   {
    "lineId": "R1",
    "dx": -25.48,
    "dy": -1.68
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "hideLabel": true,
  "lineTiers": {
   "M36": 2,
   "R1": 5
  }
 },
 "M255": {
  "type": "dot",
  "x": 4315,
  "y": 1548,
  "cn": "宋庄南",
  "en": "Songzhuang South",
  "align": "bottom-left",
  "sameNameGroup": "D25",
  "offset": {
   "x": 10.51,
   "y": 1.35
  },
  "lineTiers": {
   "R1": 5
  }
 },
 "M283": {
  "type": "dot",
  "x": 4298,
  "y": 1669,
  "cn": "武夷",
  "en": "Wuyi",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M38": 4
  }
 },
 "M284": {
  "type": "tsf",
  "x": 4367,
  "y": 1680,
  "cn": "三惠",
  "en": "Sanhui",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -13
  },
  "transferNodes": [
   {
    "lineId": "M38",
    "dx": -0.23,
    "dy": -11.09
   },
   {
    "lineId": "M39",
    "dx": -0.23,
    "dy": 4.44
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M38": 4,
   "M39": 4
  }
 },
 "M202": {
  "type": "dot",
  "x": 4194,
  "y": 1449,
  "cn": "疃里",
  "en": "Tuanli",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M203": {
  "type": "dot",
  "x": 4267,
  "y": 1449,
  "cn": "宋庄西",
  "en": "Songzhuang West",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M024": {
  "type": "dot",
  "x": 4843,
  "y": 461,
  "cn": "平谷东",
  "en": "Pinggu East",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M22": 4
  }
 },
 "M141": {
  "type": "dot",
  "x": 4688,
  "y": 1174,
  "cn": "潮白大街",
  "en": "Chaobai St",
  "align": "right",
  "sameNameGroup": "D36",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M22": 1
  }
 },
 "M121": {
     "type": "dot",
     "x": 4688,
     "y": 1012,
     "cn": "齐心庄",
     "en": "Qixinzhuang",
     "align": "right",
     "sameNameGroup": "D58",
     "offset": { "x": 2, "y": 0 },
     "hideLabel": true,
  "lineTiers": {
   "M22": 1
  }
 },
 "M085": {
  "type": "dot",
  "x": 4688,
  "y": 773,
  "cn": "马坊物流港",
  "en": "Mafang Logistics Hub",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M22": 1
  }
 },
 "M049": {
     "type": "dot",
     "x": 3927,
     "y": 602,
     "cn": "临河",
     "en": "Linhe",
     "align": "left",
     "sameNameGroup": "D06",
     "offset": { "x": -2, "y": 0 },
     "hideLabel": true,
  "lineTiers": {
   "M20": 2
  }
 },
 "M036": {
  "type": "dot",
  "x": 4688,
  "y": 537,
  "cn": "马昌营",
  "en": "Machangying",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M22": 1
  }
 },
 "M023": {
  "type": "dot",
  "x": 4719,
  "y": 461,
  "cn": "国农港",
  "en": "Agricultural Innovation Hub",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M22": 1
  }
 },
 "M028": {
  "type": "dot",
  "x": 4780,
  "y": 461,
  "cn": "平谷",
  "en": "Pinggu",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M22": 1
  }
 },
 "M131": {
  "type": "dot",
  "x": 4688,
  "y": 1093,
  "cn": "高楼",
  "en": "Gaolou",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M22": 1
  }
 },
 "M206": {
  "type": "dot",
  "x": 4598,
  "y": 1449,
  "cn": "燕顺路",
  "en": "Yanshun Rd",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M37": 5
  }
 },
 "M204": {
  "type": "dot",
  "x": 4355,
  "y": 1449,
  "cn": "小堡",
  "en": "Xiaopu",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M318": {
  "type": "dot",
  "x": 4405,
  "y": 1777,
  "cn": "潞源",
  "en": "Luyuan",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M22": 1
  }
 },
 "M349": {
  "type": "dot",
  "x": 4405,
  "y": 1844,
  "cn": "郝家府",
  "en": "Haojiafu",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M6": 1
  }
 },
 "M302": {
  "type": "dot",
  "x": 4628,
  "y": 1669,
  "cn": "师姑庄",
  "en": "Shiguzhuang",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M38": 4
  }
 },
 "M420": {
  "type": "dot",
  "x": 4662,
  "y": 2030,
  "cn": "银枫秋实",
  "en": "Yinfeng Qiushi",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M39": 4
  }
 },
 "M369": {
  "type": "tsf",
  "x": 4494,
  "y": 1855,
  "cn": "东夏园",
  "en": "Dongxiayuan",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M6",
    "dx": 11.13,
    "dy": -11.14
   },
   {
    "lineId": "M37",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M6": 1,
   "M37": 4
  }
 },
 "M351": {
  "type": "tsf",
  "x": 4578,
  "y": 1855,
  "cn": "潞城",
  "en": "Lucheng",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M6",
    "dx": 11.14,
    "dy": -11.14
   },
   {
    "lineId": "R1",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M6": 1,
   "R1": 5
  }
 },
 "M397": {
  "type": "dot",
  "x": 4578,
  "y": 1995,
  "cn": "黎辛庄",
  "en": "Lixinzhuang",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "R1": 5
  }
 },
 "M376": {
  "type": "dot",
  "x": 4361,
  "y": 1930,
  "cn": "郝家府南",
  "en": "Haojiafu South",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M36": 2
  }
 },
 "M391": {
  "type": "dot",
  "x": 4494,
  "y": 1948,
  "cn": "留庄",
  "en": "Liuzhuang",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M417": {
  "type": "tsf",
  "x": 4383,
  "y": 2042,
  "cn": "艺术中心",
  "en": "Performing Arts Center",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M36",
    "dx": -0.04,
    "dy": 0
   },
   {
    "lineId": "M39",
    "dx": 11.42,
    "dy": -11.45
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M36": 2,
   "M39": 4
  }
 },
 "M449": {
  "type": "dot",
  "x": 4383,
  "y": 2163,
  "cn": "体育中心",
  "en": "Sports Center",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M36": 2
  }
 },
 "M482": {
  "type": "dot",
  "x": 4383,
  "y": 2269,
  "cn": "张家湾西",
  "en": "Zhangjiawan West",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M36": 2
  }
 },
 "M505": {
  "type": "dot",
  "x": 4293,
  "y": 2353,
  "cn": "张湾镇",
  "en": "Zhangwanzhen",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M491": {
  "type": "dot",
  "x": 4190,
  "y": 2353,
  "cn": "施园",
  "en": "Shiyuan",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M506": {
  "type": "dot",
  "x": 3975,
  "y": 2353,
  "cn": "田家府南",
  "en": "Tianjiafu South",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M509": {
  "type": "tsf",
  "x": 4415,
  "y": 2365,
  "cn": "张家湾",
  "en": "Zhangjiawan",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 13
  },
  "transferNodes": [
   {
    "lineId": "M36",
    "dx": 0,
    "dy": 11.07
   },
   {
    "lineId": "M37",
    "dx": 0,
    "dy": -11.39
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M36": 2,
   "M37": 4
  }
 },
 "M494": {
  "type": "dot",
  "x": 4561,
  "y": 2376,
  "cn": "小甘棠",
  "en": "Xiaogantang",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M36": 4
  }
 },
 "M495": {
  "type": "dot",
  "x": 4707,
  "y": 2376,
  "cn": "潮白新城",
  "en": "Chaobai Newtown",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M36": 4
  }
 },
 "M510": {
  "type": "dot",
  "x": 4488,
  "y": 2376,
  "cn": "张家湾东",
  "en": "Zhangjiawan East",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M36": 4
  }
 },
 "M511": {
  "type": "dot",
  "x": 4634,
  "y": 2376,
  "cn": "东刘庄",
  "en": "Dongliuzhuang",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M36": 4
  }
 },
 "M375": {
  "type": "dot",
  "x": 4289,
  "y": 1907,
  "cn": "杨坨南",
  "en": "Yangtuo South",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M39": 4
  }
 },
 "M483": {
  "type": "tsf",
  "x": 4494,
  "y": 2259,
  "cn": "城市绿心",
  "en": "Central Green Park",
  "align": "right",
  "offset": {
   "x": 1.08,
   "y": 5.8
  },
  "transferNodes": [
   {
    "lineId": "M37",
    "dx": 0.16,
    "dy": -11.56
   },
   {
    "lineId": "R1",
    "dx": 13.2,
    "dy": -11.56
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M37": 4,
   "R1": 5
  }
 },
 "M404": {
  "type": "tsf",
  "x": 4494,
  "y": 2042,
  "cn": "会展中心",
  "en": "Exhibition Center",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M37",
    "dx": 0,
    "dy": 0
   },
   {
    "lineId": "M39",
    "dx": 11.44,
    "dy": -11.45
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M37": 4,
   "M39": 4
  }
 },
 "M386": {
  "type": "dot",
  "x": 4662,
  "y": 1937,
  "cn": "潞阳",
  "en": "Luyang",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 0
  },
  "lineTiers": {
   "M6": 1
  }
 },
 "M370": {
  "type": "tsf",
  "x": 4303,
  "y": 1844,
  "cn": "北运河东",
  "en": "North Canal East",
  "align": "bottom-right",
  "offset": {
   "x": 14.04,
   "y": 1.88
  },
  "transferNodes": [
   {
    "lineId": "M6",
    "dx": 35.37,
    "dy": 0.41
   },
   {
    "lineId": "M22",
    "dx": 35.38,
    "dy": -44.87
   },
   {
    "lineId": "M36",
    "dx": 12.74,
    "dy": -21.88
   },
   {
    "lineId": "M39",
    "dx": 35.44,
    "dy": -21.9
   }
  ],
  "transferEdges": [
   [
    1,
    3
   ],
   [
    2,
    3
   ],
   [
    0,
    3
   ]
  ],
  "lineTiers": {
   "M6": 1,
   "M22": 1,
   "M36": 2,
   "M39": 4
  }
 },
 "M322": {
  "type": "tsf",
  "x": 4494,
  "y": 1789,
  "cn": "潞源东",
  "en": "Luyuan East",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M22",
    "dx": 12.38,
    "dy": -12.39
   },
   {
    "lineId": "M37",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M22": 1,
   "M37": 4
  }
 },
 "M299": {
  "type": "tsf",
  "x": 4494,
  "y": 1680,
  "cn": "召里",
  "en": "Zhaoli",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 6
  },
  "transferNodes": [
   {
    "lineId": "M37",
    "dx": 0,
    "dy": 0
   },
   {
    "lineId": "M38",
    "dx": 11.08,
    "dy": -11.09
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M37": 4,
   "M38": 4
  }
 },
 "M285": {
  "type": "dot",
  "x": 4688,
  "y": 1654,
  "cn": "燕郊",
  "en": "Yanjiao",
  "align": "right",
  "sameNameGroup": "D37",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M22": 1
  }
 },
 "M225": {
  "type": "tsf",
  "x": 4688,
  "y": 1460,
  "cn": "神威大街",
  "en": "Shenwei St",
  "align": "right",
  "offset": {
   "x": 2.95,
   "y": -11.4
  },
  "transferNodes": [
   {
    "lineId": "M22",
    "dx": 0.01,
    "dy": -11.03
   },
   {
    "lineId": "M37",
    "dx": -16.05,
    "dy": -11.03
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M22": 1,
   "M37": 4
  }
 },
 "M242": {
  "type": "tsf",
  "x": 4494,
  "y": 1559,
  "cn": "邢各庄",
  "en": "Xinggezhuang",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M37",
    "dx": 0,
    "dy": 0
   },
   {
    "lineId": "R1",
    "dx": 11.07,
    "dy": -11.08
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M37": 4,
   "R1": 5
  }
 },
 "M227": {
  "type": "dot",
  "x": 4494,
  "y": 1496,
  "cn": "宋庄东",
  "en": "Songzhuang East",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M200": {
  "type": "dot",
  "x": 4434,
  "y": 1449,
  "cn": "宋庄",
  "en": "Songzhuang",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M266": {
  "type": "dot",
  "x": 4494,
  "y": 1626,
  "cn": "丁各庄",
  "en": "Dinggezhuang",
  "align": "left",
  "sameNameGroup": "D01",
  "offset": {
   "x": -2,
   "y": -6
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M300": {
  "type": "tsf",
  "x": 4578,
  "y": 1680,
  "cn": "邓各庄",
  "en": "Denggezhuang",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M38",
    "dx": 11.09,
    "dy": -11.09
   },
   {
    "lineId": "R1",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M38": 4,
   "R1": 5
  }
 },
 "M324": {
  "type": "dot",
  "x": 3036,
  "y": 1755,
  "cn": "景辉街",
  "en": "Jinghui St",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M28": 2
  }
 },
 "M307": {
  "type": "tsf",
  "x": 3025,
  "y": 1717,
  "cn": "光华路",
  "en": "Guanghua Rd",
  "align": "left",
  "sameNameGroup": "D09",
  "offset": {
   "x": -4.9,
   "y": -6.84
  },
  "transferNodes": [
   {
    "lineId": "M20",
    "dx": -5.98,
    "dy": 6.18
   },
   {
    "lineId": "M28",
    "dx": 10.94,
    "dy": 6.18
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M20": 4,
   "M28": 2
  }
 },
 "M331": {
  "type": "tsf",
  "x": 2951,
  "y": 1767,
  "cn": "国贸",
  "en": "China WTC",
  "align": "bottom-right",
  "offset": {
   "x": -11.91,
   "y": 11.05
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": 0,
    "dy": 10.97
   },
   {
    "lineId": "M10",
    "dx": -11.24,
    "dy": -0.27
   },
   {
    "lineId": "R1",
    "dx": 0,
    "dy": -11.51
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M10": 1,
   "R1": 5
  }
 },
 "M330": {
  "type": "tsf",
  "x": 2779,
  "y": 1767,
  "cn": "永安里",
  "en": "Yonganli",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 12.5
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": 0.11,
    "dy": 10.96
   },
   {
    "lineId": "M17",
    "dx": 22.23,
    "dy": -11.55
   },
   {
    "lineId": "M20",
    "dx": 0.11,
    "dy": -32.94
   },
   {
    "lineId": "R1",
    "dx": 0.11,
    "dy": -11.55
   }
  ],
  "transferEdges": [
   [
    1,
    3
   ],
   [
    3,
    2
   ],
   [
    0,
    3
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M17": 1,
   "M20": 4,
   "R1": 5
  }
 },
 "M346": {
  "type": "dot",
  "x": 2345,
  "y": 1778,
  "cn": "天安门东",
  "en": "Tian’anmen East",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M1": 1
  }
 },
 "M345": {
  "type": "dot",
  "x": 2244,
  "y": 1778,
  "cn": "天安门西",
  "en": "Tian’anmen West",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M1": 1
  }
 },
 "M309": {
  "type": "tsf",
  "x": 2446,
  "y": 1778,
  "cn": "王府井",
  "en": "Wangfujing",
  "align": "top-left",
  "offset": {
   "x": -0.1,
   "y": 32.87
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": -11.01,
    "dy": -0.62
   },
   {
    "lineId": "M8",
    "dx": -0.01,
    "dy": -11.62
   },
   {
    "lineId": "R1",
    "dx": -11.01,
    "dy": -22.62
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M8": 1,
   "R1": 5
  }
 },
 "M342": {
  "type": "tsf",
  "x": 2522,
  "y": 1789,
  "cn": "东单",
  "en": "Dongdan",
  "align": "left",
  "offset": {
   "x": -1,
   "y": 6
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": 11.13,
    "dy": -11.13
   },
   {
    "lineId": "M5",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M5": 1
  }
 },
 "M343": {
  "type": "tsf",
  "x": 2662,
  "y": 1789,
  "cn": "建国门",
  "en": "Jianguomen",
  "align": "left",
  "offset": {
   "x": -0.48,
   "y": 4.93
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": 11.14,
    "dy": -11.13
   },
   {
    "lineId": "M2",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M2": 1
  }
 },
 "M274": {
  "type": "tsf",
  "x": 2662,
  "y": 1625,
  "cn": "朝阳门",
  "en": "Chaoyangmen",
  "align": "left",
  "offset": {
   "x": -0.57,
   "y": 4.29
  },
  "transferNodes": [
   {
    "lineId": "M2",
    "dx": 0,
    "dy": 0
   },
   {
    "lineId": "M6",
    "dx": 12.02,
    "dy": -12.01
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M2": 1,
   "M6": 1
  }
 },
 "M230": {
  "type": "tsf",
  "x": 2662,
  "y": 1532,
  "cn": "东四十条",
  "en": "Dongsi Shitiao St",
  "align": "top-right",
  "offset": {
   "x": 0.92,
   "y": -11.02
  },
  "transferNodes": [
   {
    "lineId": "M2",
    "dx": 0,
    "dy": 0
   },
   {
    "lineId": "M3",
    "dx": 10.59,
    "dy": -10.58
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M2": 1,
   "M3": 1
  }
 },
 "M243": {
  "type": "dot",
  "x": 2779,
  "y": 1534,
  "cn": "工体西路",
  "en": "Gongti West Rd",
  "align": "left",
  "offset": {
   "x": -0.85,
   "y": 3.45
  },
  "lineTiers": {
   "M28": 4
  }
 },
 "M244": {
  "type": "tsf",
  "x": 2801,
  "y": 1532,
  "cn": "工人体育场",
  "en": "Workers’ Stadium",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 5.94
  },
  "transferNodes": [
   {
    "lineId": "M3",
    "dx": -10.81,
    "dy": -10.01
   },
   {
    "lineId": "M17",
    "dx": 0.01,
    "dy": 2
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M3": 1,
   "M17": 1
  }
 },
 "M210": {
  "type": "dot",
  "x": 2801,
  "y": 1436,
  "cn": "左家庄",
  "en": "Zuojiazhuang",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M17": 1
  }
 },
 "M245": {
  "type": "tsf",
  "x": 2940,
  "y": 1532,
  "cn": "团结湖",
  "en": "Tuanjiehu",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M3",
    "dx": 10.58,
    "dy": -10.58
   },
   {
    "lineId": "M10",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M3": 1,
   "M10": 1
  }
 },
 "M208": {
  "type": "dot",
  "x": 2940,
  "y": 1435,
  "cn": "农业展览馆",
  "en": "Agricultural Exhibition Center",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M10": 1
  }
 },
 "M182": {
  "type": "dot",
  "x": 2940,
  "y": 1348,
  "cn": "亮马桥",
  "en": "Liangmaqiao",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M10": 1
  }
 },
 "M171": {
  "type": "tsf",
  "x": 2951,
  "y": 1251,
  "cn": "三元桥",
  "en": "Sanyuanqiao",
  "align": "bottom-right",
  "offset": {
   "x": -10.08,
   "y": 11.27
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": -11.24,
    "dy": -11.27
   },
   {
    "lineId": "M12",
    "dx": 10.97,
    "dy": 10.94
   },
   {
    "lineId": "M34",
    "dx": -0.02,
    "dy": -0.05
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    2,
    1
   ]
  ],
  "lineTiers": {
   "M10": 1,
   "M12": 1,
   "M34": 1
  }
 },
 "M160": {
  "type": "tsf",
  "x": 3114,
  "y": 1273,
  "cn": "高家园",
  "en": "Gaojiayuan",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M12",
    "dx": 11.5,
    "dy": -11.49
   },
   {
    "lineId": "M14",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M12": 1,
   "M14": 4
  }
 },
 "M181": {
  "type": "dot",
  "x": 3114,
  "y": 1343,
  "cn": "将台",
  "en": "Jiangtai",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M14": 1
  }
 },
 "M172": {
  "type": "dot",
  "x": 3264,
  "y": 1262,
  "cn": "驼房营",
  "en": "Tuofangying",
  "align": "bottom-left",
  "offset": {
   "x": 11.96,
   "y": 1.26
  },
  "lineTiers": {
   "M12": 1
  }
 },
 "M137": {
 "type": "tsf",
 "x": 2790,
 "y": 1156,
 "cn": "太阳宫",
 "en": "Taiyanggong",
 "align": "right",
 "offset": {
  "x": 13,
  "y": -6.5
 },
 "transferNodes": [
  {
   "lineId": "M10",
   "dx": -9.89,
   "dy": 10.88
  },
  {
   "lineId": "M17",
   "dx": 11.27,
   "dy": -10.11
  },
  {
   "lineId": "M33",
   "dx": 0.1,
   "dy": -0.1,
   "pending": true
  }
 ],
 "transferEdges": [
  [
   0,
   2
  ],
  [
   2,
   1
  ]
 ],
  "lineTiers": {
   "M10": 1,
   "M17": 1,
   "M33": 7
  }
 },
 "M146": {
  "type": "tsf",
  "x": 2685,
  "y": 1178,
  "cn": "芍药居",
  "en": "Shaoyaoju",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": 11.65,
    "dy": -11.72
   },
   {
    "lineId": "M13",
    "dx": -0.06,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M10": 1,
   "M13": 1
  }
 },
 "M125": {
 "type": "tsf",
 "x": 2685,
 "y": 1077,
 "cn": "望和桥",
 "en": "Wangheqiao",
 "align": "right",
 "offset": {
  "x": 2,
  "y": -28
 },
 "transferNodes": [
  {
   "lineId": "M13",
   "dx": -0.06,
   "dy": 0,
   "pending": true
  },
  {
   "lineId": "M33",
   "dx": 11.07,
   "dy": -11.14,
   "pending": true
  }
 ],
 "transferEdges": [
  [
   0,
   1
  ]
 ],
  "lineTiers": {
   "M13": 6,
   "M33": 7
  }
 },
 "M144": {
  "type": "tsf",
  "x": 2413,
  "y": 1178,
  "cn": "安贞门",
  "en": "Anzhenmen",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": 11.75,
    "dy": -11.72
   },
   {
    "lineId": "M22",
    "dx": 0.02,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M10": 1,
   "M22": 4
  }
 },
 "M147": {
  "type": "dot",
  "x": 2204,
  "y": 1167,
  "cn": "健德门",
  "en": "Jiandemen",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M10": 1
  }
 },
 "M124": {
  "type": "no",
  "x": 2413,
  "y": 1066,
  "cn": "安慧桥",
  "en": "Anhuiqiao",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M33": 7
  }
 },
 "M170": {
  "type": "dot",
  "x": 2204,
  "y": 1262,
  "cn": "马甸桥",
  "en": "Madianqiao",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M12": 1
  }
 },
 "M150": {
  "type": "dot",
  "x": 1788,
  "y": 1167,
  "cn": "知春里",
  "en": "Zhichunli",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M10": 1
  }
 },
 "M148": {
  "type": "tsf",
  "x": 1894,
  "y": 1156,
  "cn": "知春路",
  "en": "Zhichun Rd",
  "align": "bottom-left",
  "offset": {
   "x": 9.42,
   "y": 11.78
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": 0,
    "dy": 10.26
   },
   {
    "lineId": "M18",
    "dx": 10.24,
    "dy": 0.02
   },
   {
    "lineId": "M22",
    "dx": 22,
    "dy": -11.74
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M10": 1,
   "M18": 1,
   "M22": 4
  }
 },
 "M110": {
  "type": "dot",
  "x": 1739,
  "y": 948,
  "cn": "清华大学",
  "en": "Tsinghua Univ.",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M15": 5
  }
 },
 "M080": {
 "type": "tsf",
 "x": 1778,
 "y": 789,
 "cn": "上地软件园东",
 "en": "Shangdi Software Park East",
 "align": "top",
 "offset": {
  "x": 0,
  "y": -13
 },
 "transferNodes": [
  {
   "lineId": "M22",
   "dx": 0.11,
   "dy": 3.36
  },
  {
   "lineId": "M19",
   "dx": 0.11,
   "dy": -12.42
  }
 ],
 "transferEdges": [
  [
   0,
   1
  ]
 ],
  "lineTiers": {
   "M19": 5,
   "M22": 4
  }
 },
 "M196": {
  "type": "tsf",
  "x": 2662,
  "y": 1436,
  "cn": "东直门",
  "en": "Dongzhimen",
  "align": "top-right",
  "offset": {
   "x": 23.78,
   "y": -4.81
  },
  "transferNodes": [
   {
    "lineId": "M2",
    "dx": -0.53,
    "dy": -20.67
   },
   {
    "lineId": "M13",
    "dx": 22.11,
    "dy": -20.67
   },
   {
    "lineId": "M22",
    "dx": -22.62,
    "dy": -20.67
   },
   {
    "lineId": "M28",
    "dx": 22.11,
    "dy": 22.18
   },
   {
    "lineId": "M34",
    "dx": 22.11,
    "dy": 0.7
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    0,
    1
   ],
   [
    4,
    3
   ],
   [
    1,
    4
   ]
  ],
  "lineTiers": {
   "M2": 1,
   "M13": 1,
   "M22": 4,
   "M28": 4,
   "M34": 1
  }
 },
 "M183": {
  "type": "tsf",
  "x": 2511,
  "y": 1383,
  "cn": "雍和宫",
  "en": "Lama Temple",
  "align": "top-left",
  "offset": {
   "x": 10.49,
   "y": 44.51
  },
  "transferNodes": [
   {
    "lineId": "M2",
    "dx": 0,
    "dy": 11.16
   },
   {
    "lineId": "M22",
    "dx": 0,
    "dy": -12.13
   },
   {
    "lineId": "M5",
    "dx": 11.28,
    "dy": -0.13
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    2,
    1
   ]
  ],
  "lineTiers": {
   "M2": 1,
   "M5": 1,
   "M22": 4
  }
 },
 "M209": {
  "type": "tsf",
  "x": 2533,
  "y": 1436,
  "cn": "北新桥",
  "en": "Beixinqiao",
  "align": "left",
  "offset": {
   "x": -11.83,
   "y": -0.21
  },
  "transferNodes": [
   {
    "lineId": "M34",
    "dx": 9.02,
    "dy": 1.03
   },
   {
    "lineId": "M5",
    "dx": -11.08,
    "dy": 1.03
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M5": 1,
   "M34": 1
  }
 },
 "M261": {
  "type": "tsf",
  "x": 2522,
  "y": 1625,
  "cn": "东四",
  "en": "Dongsi",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -29
  },
  "transferNodes": [
   {
    "lineId": "M6",
    "dx": 12.01,
    "dy": -12.01
   },
   {
    "lineId": "M5",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M5": 1,
   "M6": 1
  }
 },
 "M295": {
  "type": "dot",
  "x": 2522,
  "y": 1686,
  "cn": "灯市口",
  "en": "Dengshikou",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M5": 1
  }
 },
 "M188": {
  "type": "tsf",
  "x": 2308,
  "y": 1405,
  "cn": "鼓楼大街",
  "en": "Gulou St",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M2",
    "dx": 11.12,
    "dy": -11.09
   },
   {
    "lineId": "M8",
    "dx": 0.03,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M2": 1,
   "M8": 1
  }
 },
 "M198": {
  "type": "tsf",
  "x": 2100,
  "y": 1405,
  "cn": "积水潭",
  "en": "Jishuitan",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M2",
    "dx": 11.08,
    "dy": -11.09
   },
   {
    "lineId": "M19",
    "dx": -0.02,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M2": 1,
   "M19": 1
  }
 },
 "M101": {
  "type": "dot",
  "x": 1281,
  "y": 893,
  "cn": "安河桥北",
  "en": "Anheqiao North",
  "align": "top",
  "offset": {
   "x": 0,
   "y": 0
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M113": {
  "type": "tsf",
  "x": 1506,
  "y": 971,
  "cn": "西苑",
  "en": "Xiyuan",
  "align": "top-left",
  "offset": {
   "x": 0.02,
   "y": -1.47
  },
  "transferNodes": [
   {
    "lineId": "M4",
    "dx": 11.25,
    "dy": 0.51
   },
   {
    "lineId": "M15",
    "dx": 11.25,
    "dy": -23.06
   },
   {
    "lineId": "M16",
    "dx": 0.96,
    "dy": -11.26
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M4": 1,
   "M15": 4,
   "M16": 1
  }
 },
 "M090": {
  "type": "tsf",
  "x": 1506,
  "y": 819,
  "cn": "马连洼",
  "en": "Malianwa",
  "align": "top-left",
  "offset": {
   "x": -2.33,
   "y": 4.65
  },
  "transferNodes": [
   {
    "lineId": "M13",
    "dx": 16.33,
    "dy": -12.12
   },
   {
    "lineId": "M16",
    "dx": 1.08,
    "dy": -12.12
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M13": 1,
   "M16": 1
  }
 },
 "M060": {
  "type": "dot",
  "x": 1799,
  "y": 672,
  "cn": "东北旺",
  "en": "Dongbeiwang",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M13": 1
  }
 },
 "M063": {
  "type": "dot",
  "x": 2092,
  "y": 672,
  "cn": "龙泽",
  "en": "Longze",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M13": 1
  }
 },
 "M064": {
  "type": "dot",
  "x": 2164,
  "y": 672,
  "cn": "回龙观",
  "en": "Huilongguan",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M13": 1
  }
 },
 "M081": {
  "type": "dot",
  "x": 1604,
  "y": 777,
  "cn": "上地软件园西",
  "en": "Shangdi Software Park West",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M19": 5
  }
 },
 "M089": {
 "type": "tsf",
 "x": 1679,
 "y": 778,
 "cn": "上地软件园",
 "en": "Shangdi Software Park",
 "align": "bottom-right",
 "offset": {
  "x": -17.83,
  "y": 0.5
 },
 "transferNodes": [
  {
   "lineId": "M13",
   "dx": 3.87,
   "dy": -14.26
  },
  {
   "lineId": "M19",
   "dx": 3.87,
   "dy": -1.54
  }
 ],
 "transferEdges": [
  [
   0,
   1
  ]
 ],
  "lineTiers": {
   "M13": 1,
   "M19": 4
  }
 },
 "M079": {
 "type": "tsf",
 "x": 1517,
 "y": 748,
 "cn": "西北旺",
 "en": "Xibeiwang",
 "align": "left",
 "offset": {
  "x": -13,
  "y": 0
 },
 "transferNodes": [
  {
   "lineId": "M16",
   "dx": -9.94,
   "dy": 0
  },
  {
   "lineId": "M19",
   "dx": 10.99,
   "dy": 0
  }
 ],
 "transferEdges": [
  [
   0,
   1
  ]
 ],
  "lineTiers": {
   "M16": 1,
   "M19": 5
  }
 },
 "M100": {
  "type": "dot",
  "x": 1507,
  "y": 888,
  "cn": "农大南路",
  "en": "Nongda South Rd",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M16": 1
  }
 },
 "M132": {
  "type": "dot",
  "x": 1507,
  "y": 1093,
  "cn": "万泉河桥",
  "en": "Wanquanheqiao",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M16": 1
  }
 },
 "M112": {
  "type": "dot",
  "x": 1391,
  "y": 971,
  "cn": "北宫门",
  "en": "Beigongmen",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M122": {
  "type": "dot",
  "x": 1670,
  "y": 1031,
  "cn": "北京大学东门",
  "en": "Peking Univ. East Gate",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M133": {
  "type": "dot",
  "x": 1670,
  "y": 1093,
  "cn": "中关村",
  "en": "Zhongguancun",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M138": {
  "type": "tsf",
  "x": 1681,
  "y": 1178,
  "cn": "海淀黄庄",
  "en": "Haidian Huangzhuang",
  "align": "top-left",
  "offset": {
   "x": -12.93,
   "y": 21.35
  },
  "transferNodes": [
   {
    "lineId": "M4",
    "dx": -11.25,
    "dy": 0
   },
   {
    "lineId": "M10",
    "dx": 0,
    "dy": -11.25
   },
   {
    "lineId": "M21",
    "dx": 11.45,
    "dy": 0.2
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M4": 1,
   "M10": 1,
   "M21": 4
  }
 },
 "M164": {
  "type": "tsf",
  "x": 1670,
  "y": 1273,
  "cn": "人民大学",
  "en": "Renmin Univ. of China",
  "align": "left",
  "offset": {
   "x": -2.22,
   "y": 5.55
  },
  "transferNodes": [
   {
    "lineId": "M4",
    "dx": 0.02,
    "dy": 0
   },
   {
    "lineId": "M12",
    "dx": 10.9,
    "dy": -10.89
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M4": 1,
   "M12": 1
  }
 },
 "M185": {
  "type": "dot",
  "x": 1670,
  "y": 1358,
  "cn": "魏公村",
  "en": "Weigongcun",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M205": {
  "type": "tsf",
  "x": 1692,
  "y": 1446,
  "cn": "国家图书馆",
  "en": "National Library",
  "align": "bottom-left",
  "offset": {
   "x": 21.83,
   "y": 23.17
  },
  "transferNodes": [
   {
    "lineId": "M4",
    "dx": -0.05,
    "dy": 0.79
   },
   {
    "lineId": "M9",
    "dx": -0.05,
    "dy": -23
   },
   {
    "lineId": "M16",
    "dx": -0.05,
    "dy": 22.63
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    0,
    2
   ]
  ],
  "lineTiers": {
   "M4": 1,
   "M9": 1,
   "M16": 1
  }
 },
 "M156": {
  "type": "tsf",
  "x": 1905,
  "y": 1273,
  "cn": "大钟寺",
  "en": "Dazhongsi",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 6
  },
  "transferNodes": [
   {
    "lineId": "M12",
    "dx": 11.49,
    "dy": -11.49
   },
   {
    "lineId": "M18",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M12": 1,
   "M18": 1
  }
 },
 "M186": {
  "type": "tsf",
  "x": 1894,
  "y": 1344,
  "cn": "四道口",
  "en": "Sidaokou",
  "align": "bottom-left",
  "offset": {
   "x": 9,
   "y": -45
  },
  "transferNodes": [
   {
    "lineId": "M9",
    "dx": -0.68,
    "dy": -11.65
   },
   {
    "lineId": "M18",
    "dx": 11.24,
    "dy": 0.27
   },
   {
    "lineId": "M27",
    "dx": 23.57,
    "dy": -11.38
   }
  ],
  "transferEdges": [
   [
    2,
    1
   ],
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M9": 0,
   "M18": 1,
   "M27": 0
  }
 },
 "M126": {
  "type": "tsf",
  "x": 1894,
  "y": 1054,
  "cn": "保福寺",
  "en": "Baofusi",
  "align": "left",
  "offset": {
   "x": -13,
   "y": 6
  },
  "transferNodes": [
   {
    "lineId": "M18",
    "dx": 10.88,
    "dy": 0
   },
   {
    "lineId": "M21",
    "dx": 0,
    "dy": -10.16
   },
   {
    "lineId": "M22",
    "dx": -11.26,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M18": 2,
   "M21": 4,
   "M22": 4
  }
 },
 "M118": {
  "type": "dot",
  "x": 1905,
  "y": 992,
  "cn": "五道口",
  "en": "Wudaokou",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M18": 1
  }
 },
 "M157": {
  "type": "tsf",
  "x": 2023,
  "y": 1273,
  "cn": "蓟门桥",
  "en": "Jimenqiao",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M12",
    "dx": 11.49,
    "dy": -11.49
   },
   {
    "lineId": "M27",
    "dx": -0.01,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M12": 1,
   "M27": 1
  }
 },
 "M158": {
  "type": "tsf",
  "x": 2100,
  "y": 1273,
  "cn": "北太平庄",
  "en": "Beitaipingzhuang",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M12",
    "dx": 11.48,
    "dy": -11.49
   },
   {
    "lineId": "M19",
    "dx": -0.02,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M12": 1,
   "M19": 1
  }
 },
 "M220": {
  "type": "dot",
  "x": 1824,
  "y": 1446,
  "cn": "动物园",
  "en": "Beijing Zoo",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M176": {
  "type": "dot",
  "x": 1800,
  "y": 1332,
  "cn": "皂君庙",
  "en": "Zaojunmiao",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M9": 0
  }
 },
 "M221": {
  "type": "dot",
  "x": 2059,
  "y": 1446,
  "cn": "新街口",
  "en": "Xinjiekou",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M4": 1
  }
 },
 "M107": {
  "type": "tsf",
  "x": 1623,
  "y": 959,
  "cn": "圆明园",
  "en": "Yuanmingyuan Park",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -14
  },
  "transferNodes": [
   {
    "lineId": "M4",
    "dx": 0,
    "dy": 12.05
   },
   {
    "lineId": "M15",
    "dx": 0,
    "dy": -11.44
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M4": 1,
   "M15": 4
  }
 },
 "M197": {
  "type": "dot",
  "x": 2413,
  "y": 1394,
  "cn": "安定门",
  "en": "Andingmen",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M2": 1
  }
 },
 "M108": {
  "type": "dot",
  "x": 2605,
  "y": 948,
  "cn": "关庄",
  "en": "Guanzhuang",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M15": 1
  }
 },
 "M071": {
  "type": "tsf",
  "x": 2860.5,
  "y": 740,
  "cn": "善各庄",
  "en": "Shangezhuang",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -14
  },
  "transferNodes": [
   {
    "lineId": "M14",
    "dx": -0.27,
    "dy": 5.12
   },
   {
    "lineId": "M32",
    "dx": -0.27,
    "dy": -11.49
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M14": 1,
   "M32": 4
  }
 },
 "M067": {
  "type": "dot",
  "x": 2752,
  "y": 687,
  "cn": "望京北",
  "en": "Wangjing North",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M32": 5
  }
 },
 "M323": {
  "type": "tsf",
  "x": 3103,
  "y": 1800,
  "cn": "大望路",
  "en": "Dawang Rd",
  "align": "top-right",
  "offset": {
   "x": 11.01,
   "y": -22.91
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": 32.06,
    "dy": -22.23
   },
   {
    "lineId": "M14",
    "dx": 11.22,
    "dy": -0.42
   },
   {
    "lineId": "M28",
    "dx": 32.06,
    "dy": 20.74
   },
   {
    "lineId": "R1",
    "dx": 32.06,
    "dy": -0.41
   }
  ],
  "transferEdges": [
   [
    0,
    3
   ],
   [
    3,
    1
   ],
   [
    3,
    2
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M14": 1,
   "M28": 2,
   "R1": 5
  }
 },
 "M257": {
  "type": "tsf",
  "x": 2940,
  "y": 1602,
  "cn": "呼家楼",
  "en": "Hujialou",
  "align": "right",
  "offset": {
   "x": 2.7,
   "y": -7.66
  },
  "transferNodes": [
   {
    "lineId": "M6",
    "dx": 10.99,
    "dy": 10.99
   },
   {
    "lineId": "M10",
    "dx": -0.76,
    "dy": 21.49
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M6": 1,
   "M10": 1
  }
 },
 "M276": {
  "type": "tsf",
  "x": 2801,
  "y": 1602,
  "cn": "东大桥",
  "en": "Dongdaqiao",
  "align": "bottom-left",
  "offset": {
   "x": -6.44,
   "y": 25.26
  },
  "transferNodes": [
   {
    "lineId": "M6",
    "dx": 7.35,
    "dy": 11.49
   },
   {
    "lineId": "M17",
    "dx": -0.16,
    "dy": 19.33
   },
   {
    "lineId": "M22",
    "dx": 14.89,
    "dy": 3.46
   },
   {
    "lineId": "M28",
    "dx": -7.84,
    "dy": 27.33
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    0,
    1
   ],
   [
    1,
    3
   ]
  ],
  "lineTiers": {
   "M6": 1,
   "M17": 1,
   "M22": 2,
   "M28": 2
  }
 },
 "M047": {
  "type": "tsf",
  "x": 3385,
  "y": 606,
  "cn": "首国展",
  "en": "Capital Int’l Exhibition Center",
  "align": "top-left",
  "offset": {
   "x": -6.5,
   "y": -6.24
  },
  "transferNodes": [
   {
    "lineId": "M15",
    "dx": -7.74,
    "dy": -7.74
   },
   {
    "lineId": "M34",
    "dx": 7.71,
    "dy": 7.71
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M15": 2,
   "M34": 4
  }
 },
 "M068": {
  "type": "tsf",
  "x": 3352,
  "y": 639,
  "cn": "国展",
  "en": "China Int’l Exhibition Center",
  "align": "bottom-right",
  "offset": {
   "x": 6.77,
   "y": 5.97
  },
  "transferNodes": [
   {
    "lineId": "M15",
    "dx": -7.76,
    "dy": -7.76
   },
   {
    "lineId": "M34",
    "dx": 7.69,
    "dy": 7.69
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M15": 1,
   "M34": 4
  }
 },
 "M058": {
  "type": "dot",
  "x": 3568,
  "y": 609,
  "cn": "二号航站楼",
  "en": "Terminal 2",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M34": 1
  }
 },
 "M077": {
  "type": "tsf",
  "x": 3800,
  "y": 766,
  "cn": "三号航站楼",
  "en": "Terminal 3",
  "align": "top-left",
  "offset": {
   "x": -8.17,
   "y": -4.01
  },
  "transferNodes": [
   {
    "lineId": "M20",
    "dx": 11.85,
    "dy": 3.97
   },
   {
    "lineId": "M34",
    "dx": -5.16,
    "dy": -12.03
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M20": 2,
   "M34": 1
  }
 },
 "M258": {
  "type": "tsf",
  "x": 3114,
  "y": 1602,
  "cn": "金台路",
  "en": "Jintai Rd",
  "align": "top-left",
  "offset": {
   "x": -1.08,
   "y": 10.13
  },
  "transferNodes": [
   {
    "lineId": "M6",
    "dx": 11,
    "dy": 10.99
   },
   {
    "lineId": "M14",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M6": 1,
   "M14": 1
  }
 },
 "M246": {
  "type": "tsf",
  "x": 3114,
  "y": 1532,
  "cn": "朝阳公园",
  "en": "Sun Park",
  "align": "left",
  "offset": {
   "x": -0.67,
   "y": 5.5
  },
  "transferNodes": [
   {
    "lineId": "M3",
    "dx": 10.59,
    "dy": -10.58
   },
   {
    "lineId": "M14",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M3": 1,
   "M14": 1
  }
 },
 "M194": {
  "type": "dot",
  "x": 3114,
  "y": 1403,
  "cn": "东风北桥",
  "en": "Dongfeng Beiqiao",
  "align": "left",
  "sameNameGroup": "D04",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M14": 1
  }
 },
 "M217": {
  "type": "dot",
  "x": 3114,
  "y": 1462,
  "cn": "枣营",
  "en": "Zaoying",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M14": 1
  }
 },
 "M415": {
  "type": "dot",
  "x": 3114,
  "y": 2048,
  "cn": "平乐园",
  "en": "Pingleyuan",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M14": 1
  }
 },
 "M214": {
  "type": "dot",
  "x": 3371,
  "y": 1474,
  "cn": "姚家园",
  "en": "Yaojiayuan",
  "align": "top-left",
  "offset": {
   "x": 2,
   "y": 2
  },
  "lineTiers": {
   "M3": 1
  }
 },
 "M195": {
  "type": "dot",
  "x": 3412,
  "y": 1433,
  "cn": "东坝南",
  "en": "Dongba South",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "M3": 1
  }
 },
 "M187": {
  "type": "dot",
  "x": 3453,
  "y": 1392,
  "cn": "东坝",
  "en": "Dongba",
  "align": "top-left",
  "offset": {
   "x": 2,
   "y": 2
  },
  "lineTiers": {
   "M3": 1
  }
 },
 "M153": {
  "type": "dot",
  "x": 3612,
  "y": 1235,
  "cn": "金盏南",
  "en": "Jinzhan South",
  "align": "left",
  "sameNameGroup": "D54",
  "offset": {
   "x": -2,
   "y": 6
  },
  "lineTiers": {
   "M20": 5
  }
 },
 "M281": {
  "type": "tsf",
  "x": 3103,
  "y": 1678,
  "cn": "红庙",
  "en": "Hongmiao",
  "align": "top-left",
  "offset": {
   "x": 9.72,
   "y": -13.51
  },
  "transferNodes": [
   {
    "lineId": "M14",
    "dx": 11.25,
    "dy": -0.22
   },
   {
    "lineId": "M20",
    "dx": 0,
    "dy": 12.12
   },
   {
    "lineId": "M22",
    "dx": 0,
    "dy": -11.46
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M14": 1,
   "M20": 4,
   "M22": 1
  }
 },
 "M319": {
     "type": "dot",
     "x": 3226,
     "y": 1778,
     "cn": "四惠",
     "en": "Sihui",
     "align": "top",
     "sameNameGroup": "D19",
     "offset": { "x": 0, "y": -2 },
     "hideLabel": true,
  "lineTiers": {
   "M1": 1
  }
 },
 "M303": {
  "type": "dot",
  "x": 3423,
  "y": 1711,
  "cn": "大黄庄",
  "en": "Dahuangzhuang",
  "align": "top-left",
  "offset": {
   "x": 2,
   "y": 2
  },
  "lineTiers": {
   "M1": 4
  }
 },
 "M275": {
  "type": "dot",
  "x": 3240,
  "y": 1613,
  "cn": "十里堡",
  "en": "Shilipu",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M6": 1
  }
 },
 "M247": {
  "type": "dot",
  "x": 3200,
  "y": 1522,
  "cn": "石佛营",
  "en": "Shifoying",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M3": 1
  }
 },
 "M224": {
  "type": "tsf",
  "x": 3258,
  "y": 1510,
  "cn": "朝阳站",
  "en": "Chaoyang Rwy. Sta.",
  "align": "top-left",
  "offset": {
   "x": 19.33,
   "y": -11.11
  },
  "transferNodes": [
   {
    "lineId": "M3",
    "dx": 0,
    "dy": 11.54
   },
   {
    "lineId": "M20",
    "dx": 0,
    "dy": -10.4
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M3": 1,
   "M20": 4
  }
 },
 "M174": {
  "type": "tsf",
  "x": 3521,
  "y": 1348,
  "cn": "东坝北",
  "en": "Dongba North",
  "align": "top-left",
  "offset": {
   "x": -1.33,
   "y": -22.93
  },
  "transferNodes": [
   {
    "lineId": "M3",
    "dx": -11.65,
    "dy": -0.45
   },
   {
    "lineId": "M12",
    "dx": -11.84,
    "dy": -21.46
   },
   {
    "lineId": "M32",
    "dx": -0.02,
    "dy": -10.63
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M3": 1,
   "M12": 1,
   "M32": 4
  }
 },
 "M241": {
  "type": "tsf",
  "x": 3521,
  "y": 1508,
  "cn": "驹子房南",
  "en": "Juzifang South",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -26
  },
  "transferNodes": [
   {
    "lineId": "M20",
    "dx": 10.09,
    "dy": -8.12
   },
   {
    "lineId": "M32",
    "dx": -0.02,
    "dy": 2
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M20": 5,
   "M32": 4
  }
 },
 "M207": {
  "type": "dot",
  "x": 3521,
  "y": 1433,
  "cn": "驹子房",
  "en": "Juzifang",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M32": 5
  }
 },
 "M142": {
  "type": "dot",
  "x": 3497,
  "y": 1148,
  "cn": "金盏",
  "en": "Jinzhan",
  "align": "bottom-left",
  "offset": {
   "x": 2,
   "y": -2
  },
  "lineTiers": {
   "M32": 4
  }
 },
 "M123": {
  "type": "dot",
  "x": 3411,
  "y": 1062,
  "cn": "金盏北",
  "en": "Jinzhan North",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M32": 4
  }
 },
 "M119": {
  "type": "dot",
  "x": 3326,
  "y": 977,
  "cn": "北皋",
  "en": "Beigao",
  "align": "bottom-left",
  "offset": {
   "x": 2,
   "y": -2
  },
  "lineTiers": {
   "M32": 4
  }
 },
 "M190": {
  "type": "tsf",
  "x": 3612,
  "y": 1359,
  "cn": "东坝东",
  "en": "Dongba East",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M3",
    "dx": 11.08,
    "dy": -11.07
   },
   {
    "lineId": "M20",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M3": 2,
   "M20": 2
  }
 },
 "M211": {
  "type": "dot",
  "x": 3887,
  "y": 1449,
  "cn": "通州商务园",
  "en": "Tongzhou Commercial Park",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M36": 2
  }
 },
 "M232": {
  "type": "tsf",
  "x": 3898,
  "y": 1512,
  "cn": "通州西站",
  "en": "Tongzhouxi Rwy. Sta.",
  "align": "left",
  "offset": {
   "x": -13,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "M36",
    "dx": -11.06,
    "dy": 0
   },
   {
    "lineId": "M37",
    "dx": 11.05,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M36": 2,
   "M37": 4
  }
 },
 "M175": {
  "type": "dot",
  "x": 3367,
  "y": 1295,
  "cn": "东坝西",
  "en": "Dongba West",
  "align": "bottom-left",
  "sameNameGroup": "D03",
  "offset": {
   "x": -0.67,
   "y": -6.36
  },
  "lineTiers": {
   "M12": 1
  }
 },
 "M173": {
  "type": "dot",
  "x": 3567,
  "y": 1327,
  "cn": "北小河南",
  "en": "Beixiaohe South",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M12": 2
  }
 },
 "M189": {
  "type": "dot",
  "x": 3684,
  "y": 1348,
  "cn": "楼梓庄西",
  "en": "Louzizhuang West",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M3": 2
  }
 },
 "M177": {
  "type": "dot",
  "x": 3755,
  "y": 1348,
  "cn": "楼梓庄",
  "en": "Louzizhuang",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M3": 2
  }
 },
 "M193": {
  "type": "tsf",
  "x": 3826,
  "y": 1359,
  "cn": "曹各庄",
  "en": "Caogezhuang",
  "align": "bottom",
  "offset": {
   "x": 0.64,
   "y": 14.07
  },
  "transferNodes": [
   {
    "lineId": "M3",
    "dx": 0.04,
    "dy": -11.07
   },
   {
    "lineId": "M36",
    "dx": 0.04,
    "dy": 12.04
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M3": 2,
   "M36": 4
  }
 },
 "M162": {
     "type": "dot",
     "x": 3892,
     "y": 1241,
     "cn": "曹各庄北",
     "en": "Caogezhuang North",
     "align": "right",
     "sameNameGroup": "D29",
     "offset": { "x": 2, "y": 0 },
     "hideLabel": true,
  "lineTiers": {
   "M3": 3
  }
 },
 "M256": {
  "type": "dot",
  "x": 3351,
  "y": 1613,
  "cn": "青年路",
  "en": "Qingnian Rd",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M6": 1
  }
 },
 "M277": {
  "type": "dot",
  "x": 3612,
  "y": 1614,
  "cn": "黄渠",
  "en": "Huangqu",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M6": 1
  }
 },
 "M259": {
  "type": "dot",
  "x": 3684,
  "y": 1614,
  "cn": "常营",
  "en": "Changying",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M6": 1
  }
 },
 "M278": {
  "type": "dot",
  "x": 3755,
  "y": 1614,
  "cn": "草房",
  "en": "Caofang",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M6": 1
  }
 },
 "M260": {
  "type": "dot",
  "x": 3827,
  "y": 1614,
  "cn": "物资学院路",
  "en": "Wuzixueyuan Rd",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M6": 1
  }
 },
 "M262": {
  "type": "tsf",
  "x": 3510,
  "y": 1624,
  "cn": "褡裢坡",
  "en": "Dalianpo",
  "align": "left",
  "offset": {
   "x": 9.64,
   "y": -29.48
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": 0,
    "dy": -0.13
   },
   {
    "lineId": "M6",
    "dx": -11.01,
    "dy": -11.09
   },
   {
    "lineId": "M32",
    "dx": 11.23,
    "dy": 11.11
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    0,
    2
   ]
  ],
  "lineTiers": {
   "M1": 4,
   "M6": 1,
   "M32": 4
  }
 },
 "M289": {
  "type": "tsf",
  "x": 3533,
  "y": 1700,
  "cn": "定福庄",
  "en": "Dingfuzhuang",
  "align": "top-right",
  "offset": {
   "x": -11.19,
   "y": -12.78
  },
  "transferNodes": [
   {
    "lineId": "M22",
    "dx": -1.58,
    "dy": -1.54
   },
   {
    "lineId": "M32",
    "dx": -12.29,
    "dy": 9.17
   },
   {
    "lineId": "R1",
    "dx": 9,
    "dy": -10.94
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M22": 1,
   "M32": 4,
   "R1": 5
  }
 },
 "M298": {
  "type": "dot",
  "x": 3181,
  "y": 1667,
  "cn": "慈云寺",
  "en": "Ciyunsi",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M22": 1
  }
 },
 "M280": {
  "type": "dot",
  "x": 3392,
  "y": 1667,
  "cn": "甘露园",
  "en": "Ganluyuan",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M22": 1
  }
 },
 "M320": {
  "type": "dot",
  "x": 3310,
  "y": 1778,
  "cn": "四惠东",
  "en": "Sihui East",
  "align": "left",
  "sameNameGroup": "D20",
  "offset": {
   "x": 10.85,
   "y": -17.11
  },
  "lineTiers": {
   "M1": 1
  }
 },
 "M333": {
  "type": "dot",
  "x": 3415,
  "y": 1778,
  "cn": "高碑店",
  "en": "Gaobeidian",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M1": 1
  }
 },
 "M321": {
  "type": "dot",
  "x": 3468,
  "y": 1778,
  "cn": "传媒大学",
  "en": "Communication Univ. of China",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M1": 1
  }
 },
 "M348": {
  "type": "dot",
  "x": 3564,
  "y": 1778,
  "cn": "双桥",
  "en": "Shuangqiao",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M1": 1
  }
 },
 "M344": {
  "type": "tsf",
  "x": 3720,
  "y": 1781,
  "cn": "八里桥",
  "en": "Baliqiao",
  "align": "bottom-left",
  "offset": {
   "x": -8,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": -8.18,
    "dy": 8.09
   },
   {
    "lineId": "M38",
    "dx": 7.76,
    "dy": -7.86
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M38": 4
  }
 },
 "M356": {
  "type": "dot",
  "x": 3837,
  "y": 1815,
  "cn": "新华西",
  "en": "Xinhua West",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M38": 4
  }
 },
 "M310": {
  "type": "dot",
  "x": 3804,
  "y": 1754,
  "cn": "永顺",
  "en": "Yongshun",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M22": 1
  }
 },
 "M329": {
  "type": "tsf",
  "x": 3758,
  "y": 1819,
  "cn": "通州北苑",
  "en": "Tongzhou Beiyuan",
  "align": "top-right",
  "offset": {
   "x": 4,
   "y": -6
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": -7.99,
    "dy": 8.2
   },
   {
    "lineId": "M38",
    "dx": 7.76,
    "dy": -7.55
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M38": 4
  }
 },
 "M389": {
  "type": "dot",
  "x": 3837,
  "y": 1915,
  "cn": "果园",
  "en": "Guoyuan",
  "align": "bottom-left",
  "offset": {
   "x": 2,
   "y": -2
  },
  "lineTiers": {
   "M1": 1
  }
 },
 "M410": {
  "type": "dot",
  "x": 3978,
  "y": 2055,
  "cn": "梨园",
  "en": "Liyuan",
  "align": "top-right",
  "offset": {
   "x": -2,
   "y": 2
  },
  "lineTiers": {
   "M1": 1
  }
 },
 "M366": {
  "type": "dot",
  "x": 3909,
  "y": 1899,
  "cn": "中仓",
  "en": "Zhongcang",
  "align": "top-right",
  "sameNameGroup": "D05",
  "offset": {
   "x": 2.16,
   "y": -12.48
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M355": {
  "type": "tsf",
  "x": 3909,
  "y": 1826,
  "cn": "新华",
  "en": "Xinhua",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M37",
    "dx": 0,
    "dy": 0
   },
   {
    "lineId": "M38",
    "dx": 11.08,
    "dy": -11.07
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M37": 4,
   "M38": 4
  }
 },
 "M446": {
  "type": "tsf",
  "x": 4046,
  "y": 2123,
  "cn": "临河里",
  "en": "Linheli",
  "align": "bottom-left",
  "offset": {
   "x": 9.19,
   "y": 4.61
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": 7,
    "dy": 7
   },
   {
    "lineId": "M39",
    "dx": 7,
    "dy": -7.39
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M39": 4
  }
 },
 "M458": {
  "type": "dot",
  "x": 4088,
  "y": 2165,
  "cn": "土桥",
  "en": "Tuqiao",
  "align": "bottom-left",
  "offset": {
   "x": 2,
   "y": -2
  },
  "lineTiers": {
   "M1": 1
  }
 },
 "M486": {
     "type": "tsf",
     "x": 4101,
     "y": 2280,
     "cn": "花庄",
     "en": "Huazhuang",
     "align": "left",
     "sameNameGroup": "D45",
     "offset": { "x": -2, "y": 0 },
     "transferNodes": [{ "lineId": "M1", "dx": 11.06, "dy": 0 }, { "lineId": "M7", "dx": -11.24, "dy": 0 }],
     "transferEdges": [[0, 1]],
     "hideLabel": true,
  "lineTiers": {
   "M1": 1,
   "M7": 1
  }
 },
 "M490": {
  "type": "tsf",
  "x": 4090,
  "y": 2353,
  "cn": "环球度假区",
  "en": "Universal Resort",
  "align": "bottom",
  "offset": {
   "x": 10.78,
   "y": 0.96
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": 22.14,
    "dy": -12.61
   },
   {
    "lineId": "M7",
    "dx": -0.08,
    "dy": -13.04
   },
   {
    "lineId": "M37",
    "dx": 10.92,
    "dy": -0.49
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    2,
    1
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M7": 1,
   "M37": 4
  }
 },
 "M468": {
  "type": "tsf",
  "x": 3909,
  "y": 2218,
  "cn": "万盛东",
  "en": "Wansheng East",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M7",
    "dx": 11.3,
    "dy": -11.29
   },
   {
    "lineId": "M37",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M7": 1,
   "M37": 4
  }
 },
 "M421": {
  "type": "dot",
  "x": 3909,
  "y": 2055,
  "cn": "云景北",
  "en": "Yunjing North",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M444": {
  "type": "tsf",
  "x": 3909,
  "y": 2127,
  "cn": "云景南",
  "en": "Yunjing South",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M37",
    "dx": 0,
    "dy": 0
   },
   {
    "lineId": "M39",
    "dx": 11.08,
    "dy": -11.07
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M37": 4,
   "M39": 4
  }
 },
 "M471": {
  "type": "dot",
  "x": 3703.5,
  "y": 2206,
  "cn": "黑庄户",
  "en": "Heizhuanghu",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M7": 1
  }
 },
 "M428": {
  "type": "dot",
  "x": 3645,
  "y": 2116,
  "cn": "豆各庄",
  "en": "Dougezhuang",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M39": 4
  }
 },
 "M429": {
  "type": "dot",
  "x": 3777,
  "y": 2116,
  "cn": "怡乐中路",
  "en": "Yile Middle Rd",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M39": 4
  }
 },
 "M432": {
  "type": "dot",
  "x": 3830,
  "y": 2116,
  "cn": "京洲",
  "en": "Jingzhou",
  "align": "right",
  "sameNameGroup": "D08",
  "offset": {
   "x": -11,
   "y": -17
  },
  "lineTiers": {
   "M39": 4
  }
 },
 "M445": {
  "type": "dot",
  "x": 3711,
  "y": 2116,
  "cn": "双桥南",
  "en": "Shuangqiao South",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M39": 4
  }
 },
 "M350": {
  "type": "dot",
  "x": 3521,
  "y": 1822,
  "cn": "茶家坟",
  "en": "Chajiafen",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M32": 4
  }
 },
 "M470": {
  "type": "dot",
  "x": 3526,
  "y": 2207,
  "cn": "黄厂",
  "en": "Huangchang",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M7": 1
  }
 },
 "M496": {
  "type": "dot",
  "x": 3526,
  "y": 2333,
  "cn": "郎各庄",
  "en": "Langgezhuang",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M31": 5
  }
 },
 "M451": {
  "type": "dot",
  "x": 3471,
  "y": 2207,
  "cn": "焦化厂",
  "en": "Jiaohuachang",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M7": 1
  }
 },
 "M447": {
  "type": "dot",
  "x": 3447,
  "y": 2116,
  "cn": "王四营",
  "en": "Wangsiying",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M11": 5
  }
 },
 "M469": {
  "type": "dot",
  "x": 3413,
  "y": 2207,
  "cn": "双合",
  "en": "Shuanghe",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M7": 1
  }
 },
 "M452": {
  "type": "dot",
  "x": 3353,
  "y": 2207,
  "cn": "垡头",
  "en": "Fatou",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M7": 1
  }
 },
 "M442": {
  "type": "tsf",
  "x": 3304,
  "y": 2105,
  "cn": "南楼梓庄",
  "en": "Nanlouzizhuang",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 28
  },
  "transferNodes": [
   {
    "lineId": "M7",
    "dx": -0.12,
    "dy": 0
   },
   {
    "lineId": "M11",
    "dx": 10.77,
    "dy": 10.89
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M7": 1,
   "M11": 4
  }
 },
 "M412": {
  "type": "dot",
  "x": 3304,
  "y": 2042,
  "cn": "化工",
  "en": "Huagong",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M7": 1
  }
 },
 "M401": {
  "type": "tsf",
  "x": 3114,
  "y": 1992,
  "cn": "九龙山",
  "en": "Jiulongshan",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M7",
    "dx": 11.46,
    "dy": -11.45
   },
   {
    "lineId": "M14",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M7": 1,
   "M14": 1
  }
 },
 "M394": {
  "type": "tsf",
  "x": 2940,
  "y": 1992,
  "cn": "双井",
  "en": "Shuangjing",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M7",
    "dx": 11.45,
    "dy": -11.45
   },
   {
    "lineId": "M10",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M7": 1,
   "M10": 1
  }
 },
 "M393": {
  "type": "dot",
  "x": 2665,
  "y": 1979,
  "cn": "广渠门内",
  "en": "Inner Guangqumen",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M7": 1
  }
 },
 "M392": {
  "type": "dot",
  "x": 2421,
  "y": 1979,
  "cn": "桥湾",
  "en": "Qiaowan",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M7": 1
  }
 },
 "M405": {
  "type": "tsf",
  "x": 2801,
  "y": 1992,
  "cn": "广渠门外",
  "en": "Outer Guangqumen",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M7",
    "dx": 11.44,
    "dy": -11.45
   },
   {
    "lineId": "M17",
    "dx": 0,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M7": 1,
   "M17": 2
  }
 },
 "M403": {
  "type": "dot",
  "x": 3261,
  "y": 1980,
  "cn": "百子湾",
  "en": "Baiziwan",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M7": 1
  }
 },
 "M381": {
  "type": "dot",
  "x": 3304,
  "y": 1957,
  "cn": "广渠路",
  "en": "Guangqu Rd",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M28": 2
  }
 },
 "M424": {
  "type": "dot",
  "x": 3392,
  "y": 2042,
  "cn": "广渠东路",
  "en": "Guangqu East Rd",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M28": 2
  }
 },
 "M400": {
  "type": "dot",
  "x": 2215,
  "y": 1979,
  "cn": "虎坊桥",
  "en": "Hufangqiao",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M7": 1
  }
 },
 "M398": {
  "type": "dot",
  "x": 1892,
  "y": 1979,
  "cn": "广安门内",
  "en": "Inner Guang’anmen",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M7": 1
  }
 },
 "M436": {
  "type": "dot",
  "x": 1837,
  "y": 2138,
  "cn": "大观园",
  "en": "Grand View Garden",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M11": 4
  }
 },
 "M463": {
  "type": "dot",
  "x": 1881,
  "y": 2160,
  "cn": "西铁营",
  "en": "Xitieying",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M14": 1
  }
 },
 "M416": {
  "type": "dot",
  "x": 1809,
  "y": 2029,
  "cn": "白纸坊",
  "en": "Baizhifang",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "M25": 3
  }
 },
 "M379": {
  "type": "dot",
  "x": 1834,
  "y": 1930,
  "cn": "广安门",
  "en": "Guang’anmen",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M25": 3
  }
 },
 "M390": {
  "type": "dot",
  "x": 1621,
  "y": 1946,
  "cn": "湾子",
  "en": "Wanzi",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M7": 1
  }
 },
 "M377": {
  "type": "tsf",
  "x": 1588,
  "y": 1911,
  "cn": "北京西站",
  "en": "Beijingxi Rwy. Sta.",
  "align": "right",
  "offset": {
   "x": 35.36,
   "y": 0.29
  },
  "transferNodes": [
   {
    "lineId": "M7",
    "dx": 33.18,
    "dy": 0.19
   },
   {
    "lineId": "M9",
    "dx": -13.18,
    "dy": 0.19
   },
   {
    "lineId": "M11",
    "dx": -37.01,
    "dy": 0.19
   },
   {
    "lineId": "M21",
    "dx": 11.21,
    "dy": 0.19
   }
  ],
  "transferEdges": [
   [
    0,
    3
   ],
   [
    2,
    1
   ],
   [
    1,
    3
   ]
  ],
  "lineTiers": {
   "M7": 1,
   "M9": 1,
   "M11": 3,
   "M21": 4
  }
 },
 "M409": {
  "type": "dot",
  "x": 1526,
  "y": 1962,
  "cn": "六里桥东",
  "en": "Liuliqiao East",
  "align": "top-left",
  "offset": {
   "x": 2,
   "y": 2
  },
  "lineTiers": {
   "M9": 1
  }
 },
 "M408": {
  "type": "tsf",
  "x": 1462,
  "y": 2016,
  "cn": "六里桥",
  "en": "Liuliqiao",
  "align": "left",
  "offset": {
   "x": -2,
   "y": -4.28
  },
  "transferNodes": [
   {
    "lineId": "M9",
    "dx": 14.66,
    "dy": -5.17
   },
   {
    "lineId": "M10",
    "dx": -0.02,
    "dy": -5.17
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M9": 1,
   "M10": 1
  }
 },
 "M441": {
  "type": "tsf",
  "x": 1462,
  "y": 2171,
  "cn": "西局",
  "en": "Xiju",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": -0.01,
    "dy": 0
   },
   {
    "lineId": "M14",
    "dx": 10.91,
    "dy": -10.92
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M10": 1,
   "M14": 1
  }
 },
 "M438": {
  "type": "dot",
  "x": 1274,
  "y": 2160,
  "cn": "大井",
  "en": "Dajing",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M14": 1
  }
 },
 "M467": {
  "type": "dot",
  "x": 1082,
  "y": 2160,
  "cn": "大瓦窑",
  "en": "Dawayao",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M14": 1
  }
 },
 "M440": {
  "type": "dot",
  "x": 941,
  "y": 2160,
  "cn": "园博园",
  "en": "Garden Expo Park",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M14": 1
  }
 },
 "M418": {
  "type": "dot",
  "x": 1576,
  "y": 2057,
  "cn": "马连道",
  "en": "Maliandao",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M11": 3
  }
 },
 "M461": {
  "type": "tsf",
  "x": 1587,
  "y": 2171,
  "cn": "东管头",
  "en": "Dongguantou",
  "align": "left",
  "offset": {
   "x": -11.29,
   "y": 4.53
  },
  "transferNodes": [
   {
    "lineId": "M14",
    "dx": 0,
    "dy": -11.08
   },
   {
    "lineId": "M21",
    "dx": 11.81,
    "dy": 0
   },
   {
    "lineId": "M25",
    "dx": -11.24,
    "dy": 0.16
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M14": 1,
   "M21": 4,
   "M25": 3
  }
 },
 "M402": {
  "type": "tsf",
  "x": 3204,
  "y": 1968,
  "cn": "大郊亭",
  "en": "Dajiaoting",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 13.5
  },
  "transferNodes": [
   {
    "lineId": "M7",
    "dx": 0,
    "dy": 11.71
   },
   {
    "lineId": "M28",
    "dx": 0,
    "dy": -10.87
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M7": 1,
   "M28": 2
  }
 },
 "M378": {
  "type": "dot",
  "x": 3176,
  "y": 1911,
  "cn": "茂兴西路",
  "en": "Maoxing West Rd.",
  "align": "right",
  "offset": {
   "x": 2,
   "y": 0
  },
  "lineTiers": {
   "M28": 2
  }
 },
 "M450": {
  "type": "dot",
  "x": 3304,
  "y": 2168,
  "cn": "欢乐谷景区",
  "en": "Happy Valley",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M7": 1
  }
 },
 "M454": {
  "type": "dot",
  "x": 3830,
  "y": 2206,
  "cn": "万盛西",
  "en": "Wansheng West",
  "align": "right",
  "sameNameGroup": "D02",
  "offset": {
   "x": -11,
   "y": -17
  },
  "lineTiers": {
   "M7": 1
  }
 },
 "M453": {
  "type": "tsf",
  "x": 3579,
  "y": 2218,
  "cn": "郎辛庄",
  "en": "Langxinzhuang",
  "align": "right",
  "offset": {
   "x": 2,
   "y": -28
  },
  "transferNodes": [
   {
    "lineId": "M7",
    "dx": 11.26,
    "dy": -11.29
   },
   {
    "lineId": "M31",
    "dx": -0.03,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M7": 1,
   "M31": 4
  }
 },
 "M448": {
  "type": "tsf",
  "x": 3568,
  "y": 2116,
  "cn": "白鹿司",
  "en": "Bailusi",
  "align": "bottom-left",
  "offset": {
   "x": 8.65,
   "y": 1.33
  },
  "transferNodes": [
   {
    "lineId": "M11",
    "dx": -1.96,
    "dy": -0.19
   },
   {
    "lineId": "M31",
    "dx": 11.25,
    "dy": 12.33
   },
   {
    "lineId": "M32",
    "dx": 11.25,
    "dy": -13.35
   },
   {
    "lineId": "M39",
    "dx": 24.25,
    "dy": -0.19
   }
  ],
  "transferEdges": [
      [0, 2],
      [2, 3],
      [0, 1],
      [1, 3]
  ],
  "lineTiers": {
   "M11": 4,
   "M31": 4,
   "M32": 4,
   "M39": 4
  }
 },
 "M488": {
  "type": "dot",
  "x": 3909,
  "y": 2296,
  "cn": "田家府",
  "en": "Tianjiafu",
  "align": "left",
  "offset": {
   "x": -2,
   "y": 0
  },
  "lineTiers": {
   "M37": 4
  }
 },
 "M473": {
  "type": "dot",
  "x": 4052,
  "y": 2206,
  "cn": "高楼金",
  "en": "Gaoloujin",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M7": 1
  }
 },
 "M472": {
  "type": "dot",
  "x": 3983,
  "y": 2206,
  "cn": "群芳",
  "en": "Qunfang",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M7": 1
  }
 },
 "M430": {
  "type": "dot",
  "x": 3983,
  "y": 2116,
  "cn": "云景东",
  "en": "Yunjing East",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 2
  },
  "lineTiers": {
   "M39": 4
  }
 },
 "M431": {
  "type": "dot",
  "x": 4096,
  "y": 2116,
  "cn": "梨园东",
  "en": "Liyuan East",
  "align": "top",
  "offset": {
   "x": 0,
   "y": -2
  },
  "lineTiers": {
   "M39": 4
  }
 },
 "M426": {
  "type": "dot",
  "x": 4171,
  "y": 2063,
  "cn": "净水斜街",
  "en": "Jingshui Byway",
  "align": "bottom-right",
  "offset": {
   "x": -2,
   "y": -2
  },
  "lineTiers": {
   "M39": 4
  }
 },
 "M396": {
  "type": "tsf",
  "x": 3909,
  "y": 1975,
  "cn": "九棵树",
  "en": "Jiukeshu",
  "align": "right",
  "sameNameGroup": "D07",
  "offset": {
   "x": 1,
   "y": -3.67
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": -15.37,
    "dy": -3.88
   },
   {
    "lineId": "M37",
    "dx": 0.19,
    "dy": -3.88
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M37": 4
  }
 },
 "M306": {
  "type": "tsf",
  "x": 3635,
  "y": 1755,
  "cn": "管庄",
  "en": "Goanzhuang",
  "align": "bottom",
  "offset": {
   "x": 0,
   "y": 24
  },
  "transferNodes": [
   {
    "lineId": "M1",
    "dx": -0.09,
    "dy": 22.14
   },
   {
    "lineId": "M22",
    "dx": -0.09,
    "dy": -1.02
   },
   {
    "lineId": "M38",
    "dx": -0.09,
    "dy": -22.86
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "M1": 1,
   "M22": 1,
   "M38": 4
  }
 },
 "M282": {
  "type": "tsf",
  "x": 2940,
  "y": 1666,
  "cn": "金台夕照",
  "en": "Jintai Xizhao",
  "align": "top-right",
  "offset": {
   "x": -0.51,
   "y": -0.04
  },
  "transferNodes": [
   {
    "lineId": "M10",
    "dx": 0.19,
    "dy": 11.46
   },
   {
    "lineId": "M22",
    "dx": 12.73,
    "dy": -0.04
   },
   {
    "lineId": "M28",
    "dx": 12.73,
    "dy": 22.42
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    0,
    2
   ]
  ],
  "lineTiers": {
   "M10": 1,
   "M22": 2,
   "M28": 2
  }
 },
 "S086": {
     "type": "dot",
     "x": 4512,
     "y": 1637,
     "cn": "丁各庄",
     "en": "Dinggezhuang",
     "align": "top-right",
     "suburbanCodes": ["S"],
     "sameNameGroup": "D01",
     "metroTransferCandidate": "丁各庄",
     "metroTransferConfidence": "高",
     "offset": { "x": -2, "y": 2 },
     "transferNodes": [{ "lineId": "S_S", "dx": -7, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_S": 4
  }
 },
 "S071": {
  "type": "no",
  "x": 314,
  "y": 1415,
  "cn": "丁家滩",
  "en": "Dingjiatan",
  "align": "top-left",
  "suburbanCodes": [
   "D"
  ],
  "offset": {
   "x": 2,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_D",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_D": 6
  }
 },
 "S167": {
  "type": "dot",
  "x": 3154,
  "y": 3217,
  "cn": "万庄",
  "en": "Wanzhuang",
  "align": "bottom",
  "suburbanCodes": [
   "G"
  ],
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_G",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_G": 6
  }
 },
 "S111": {
     "type": "dot",
     "x": 3818,
     "y": 2188,
     "cn": "万盛西",
     "en": "Wanshengxi",
     "align": "right",
     "suburbanCodes": ["C"],
     "sameNameGroup": "D02",
     "metroTransferCandidate": "万盛西",
     "metroTransferConfidence": "高",
     "offset": { "x": 2, "y": 0 },
     "transferNodes": [{ "lineId": "S_C", "dx": 0.23, "dy": 29.67 }],
     "hideLabel": true,
  "lineTiers": {
   "S_C": 4
  }
 },
 "S077": {
  "type": "dot",
  "x": 524,
  "y": 1475,
  "cn": "三家店",
  "en": "Sanjiadian",
  "align": "top-right",
  "suburbanCodes": [
   "M"
  ],
  "offset": {
   "x": -2,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_M",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_M": 3
  }
 },
 "S059": {
  "type": "dot",
  "x": 4855,
  "y": 1041,
  "cn": "三河",
  "en": "Sanhe",
  "align": "top",
  "suburbanCodes": [
   "S"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_S",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_S": 4
  }
 },
 "S056": {
  "type": "dot",
  "x": 4833,
  "y": 954,
  "cn": "三河北",
  "en": "Sanhebei",
  "align": "top",
  "suburbanCodes": [
   "P"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_P",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_P": 5
  }
 },
 "S055": {
  "type": "dot",
  "x": 4751,
  "y": 954,
  "cn": "三河西",
  "en": "Sanhexi",
  "align": "top",
  "suburbanCodes": [
   "P"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_P",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_P": 5
  }
 },
 "S067": {
     "type": "dot",
     "x": 3391,
     "y": 1293,
     "cn": "东坝西",
     "en": "Dongbaxi",
     "align": "right",
     "suburbanCodes": ["P"],
     "sameNameGroup": "D03",
     "metroTransferCandidate": "东坝西",
     "metroTransferConfidence": "高",
     "offset": { "x": 2, "y": 0 },
     "transferNodes": [{ "lineId": "S_P", "dx": -2, "dy": 2 }],
     "hideLabel": true,
  "lineTiers": {
   "S_P": 5
  }
 },
 "S070": {
     "type": "dot",
     "x": 3136,
     "y": 1403,
     "cn": "东风北桥",
     "en": "Dongfeng Beiqiao",
     "align": "top-right",
     "suburbanCodes": ["P"],
     "sameNameGroup": "D04",
     "metroTransferCandidate": "东风北桥",
     "metroTransferConfidence": "高",
     "offset": { "x": -2, "y": 2 },
     "transferNodes": [{ "lineId": "S_P", "dx": -7, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_P": 5
  }
 },
 "S102": {
     "type": "dot",
     "x": 3896,
     "y": 1888,
     "cn": "中仓",
     "en": "Zhongcang",
     "align": "bottom-left",
     "suburbanCodes": ["S"],
     "sameNameGroup": "D05",
     "metroTransferCandidate": "中仓",
     "metroTransferConfidence": "高",
     "offset": { "x": 2, "y": -2 },
     "transferNodes": [{ "lineId": "S_S", "dx": 24, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_S": 1
  }
 },
 "S040": {
  "type": "dot",
  "x": 3319,
  "y": 517,
  "cn": "中粮小镇",
  "en": "Zhongliang Xiaozhen",
  "align": "top",
  "suburbanCodes": [
   "N"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_N",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_N": 5
  }
 },
 "S122": {
  "type": "dot",
  "x": 1028,
  "y": 2532,
  "cn": "丰台西",
  "en": "Fengtaixi",
  "align": "left",
  "suburbanCodes": [
   "R"
  ],
  "offset": {
   "x": -2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_R",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_R": 6
  }
 },
 "S042": {
  "type": "dot",
  "x": 3947,
  "y": 602,
  "cn": "临河",
  "en": "Linhe",
  "align": "right",
  "suburbanCodes": [
   "C"
  ],
  "sameNameGroup": "D06",
  "metroTransferCandidate": "临河",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_C",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_C": 4
  }
 },
 "S045": {
  "type": "dot",
  "x": 3905,
  "y": 637,
  "cn": "临河西",
  "en": "Linhexi",
  "align": "bottom-left",
  "suburbanCodes": [
   "T"
  ],
  "metroTransferCandidate": "临河",
  "metroTransferConfidence": "中",
  "offset": {
   "x": -5.63,
   "y": -7.26
  },
  "transferNodes": [
   {
    "lineId": "S_T",
    "dx": -6.42,
    "dy": -6.63
   }
  ],
  "lineTiers": {
   "S_T": 5
  }
 },
 "S104": {
     "type": "dot",
     "x": 3872,
     "y": 1976,
     "cn": "九棵树",
     "en": "Jiukeshu",
     "align": "top-left",
     "suburbanCodes": ["C"],
     "sameNameGroup": "D07",
     "metroTransferCandidate": "九棵树",
     "metroTransferConfidence": "高",
     "offset": { "x": 2, "y": 2 },
     "transferNodes": [{ "lineId": "S_C", "dx": 4.78, "dy": -4.86 }],
     "hideLabel": true,
  "lineTiers": {
   "S_C": 4
  }
 },
 "S151": {
  "type": "dot",
  "x": 241,
  "y": 3185,
  "cn": "云居寺",
  "en": "Yunjusi",
  "align": "right",
  "suburbanCodes": [
   "F"
  ],
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_F",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_F": 5
  }
 },
 "S018": {
  "type": "dot",
  "x": 4552,
  "y": 267,
  "cn": "云西",
  "en": "Yunxi",
  "align": "top",
  "suburbanCodes": [
   "T"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_T",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_T": 4
  }
 },
 "S124": {
  "type": "dot",
  "x": 3534,
  "y": 2588,
  "cn": "亦庄",
  "en": "Yizhuang",
  "align": "right",
  "suburbanCodes": [
   "C"
  ],
  "metroTransferCandidate": "亦庄火车站",
  "metroTransferConfidence": "高",
  "offset": {
   "x": -8.86,
   "y": 6.25
  },
  "transferNodes": [
   {
    "lineId": "S_C",
    "dx": -11,
    "dy": 7
   }
  ],
  "lineTiers": {
   "S_C": 4
  }
 },
 "S109": {
     "type": "dot",
     "x": 3818,
     "y": 2130,
     "cn": "京洲",
     "en": "Jingzhou",
     "align": "left",
     "suburbanCodes": ["C"],
     "sameNameGroup": "D08",
     "metroTransferCandidate": "京洲",
     "metroTransferConfidence": "高",
     "offset": { "x": -2, "y": 0 },
     "transferNodes": [{ "lineId": "S_C", "dx": 0, "dy": -2 }],
     "hideLabel": true,
  "lineTiers": {
   "S_C": 4
  }
 },
 "S089": {
     "type": "dot",
     "x": 3050,
     "y": 1711,
     "cn": "光华路",
     "en": "Guanghualu",
     "align": "bottom-right",
     "suburbanCodes": ["E"],
     "sameNameGroup": "D09",
     "metroTransferCandidate": "光华路",
     "metroTransferConfidence": "高",
     "offset": { "x": -2, "y": -2 },
     "transferNodes": [{ "lineId": "S_E", "dx": 3, "dy": 12.18 }],
     "hideLabel": true,
  "lineTiers": {
   "S_E": 2
  }
 },
 "S010": {
  "type": "dot",
  "x": 925,
  "y": 166,
  "cn": "八达岭",
  "en": "Badaling",
  "align": "top",
  "suburbanCodes": [
   "Y"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_Y",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_Y": 1
  }
 },
 "S005": {
  "type": "dot",
  "x": 2641,
  "y": 153,
  "cn": "兴寿",
  "en": "Xingshou",
  "align": "top",
  "suburbanCodes": [
   "H"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_H",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_H": 6
  }
 },
 "S032": {
  "type": "dot",
  "x": 2522,
  "y": 478,
  "cn": "北七家西",
  "en": "Beiqijiaxi",
  "align": "top",
  "suburbanCodes": [
   "N"
  ],
  "metroTransferCandidate": "北七家",
  "metroTransferConfidence": "低",
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_N",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_N": 5
  }
 },
 "S097": {
  "type": "dot",
  "x": 2649,
  "y": 1888,
  "cn": "北京",
  "en": "Beijing",
  "align": "bottom",
  "suburbanCodes": [
   "S"
  ],
  "metroTransferCandidate": "北京站",
  "metroTransferConfidence": "高",
  "offset": {
   "x": -11.52,
   "y": 1.26
  },
  "transferNodes": [
   {
    "lineId": "S_S",
    "dx": -11.22,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_S": 1
  }
 },
 "S103": {
  "type": "tsf",
  "x": 3145,
  "y": 1877,
  "cn": "北京东",
  "en": "Beijingdong",
  "align": "bottom",
  "suburbanCodes": [
   "E",
   "G",
   "S",
   "T"
  ],
  "metroTransferCandidate": "北京东站",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 0,
   "y": 35
  },
  "transferNodes": [
   {
    "lineId": "S_E",
    "dx": 0,
    "dy": -33.24
   },
   {
    "lineId": "S_T",
    "dx": 0,
    "dy": -11.08
   },
   {
    "lineId": "S_S",
    "dx": 0,
    "dy": 11.08
   },
   {
    "lineId": "S_G",
    "dx": 0,
    "dy": 34
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ],
   [
    2,
    3
   ]
  ],
  "lineTiers": {
   "S_E": 3,
   "S_G": 6,
   "S_S": 1,
   "S_T": 4
  }
 },
 "S113": {
 "type": "tsf",
 "x": 1413,
 "y": 2335,
 "cn": "北京丰台",
 "en": "Beijing Fengtai",
 "align": "top",
 "suburbanCodes": [
  "F",
  "G"
 ],
 "metroTransferCandidate": "丰台站",
 "metroTransferConfidence": "高",
 "offset": {
  "x": 7,
  "y": -38.35
 },
 "transferNodes": [
  {
   "lineId": "S_G",
   "dx": 6.94,
   "dy": -11.04
  },
  {
   "lineId": "S_F",
   "dx": 6.94,
   "dy": 12.01
  },
  {
   "lineId": "S_R",
   "dx": 7,
   "dy": -35
  }
 ],
 "transferEdges": [
  [
   0,
   1
  ],
  [
   0,
   2
  ]
 ],
  "lineTiers": {
   "S_F": 5,
   "S_G": 6,
   "S_R": 6
  }
 },
 "S072": {
  "type": "dot",
  "x": 1948,
  "y": 1422,
  "cn": "北京北",
  "en": "Beijingbei",
  "align": "right",
  "suburbanCodes": [
   "H"
  ],
  "metroTransferCandidate": "西直门",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 1.81,
   "y": 1.16
  },
  "transferNodes": [
   {
    "lineId": "S_H",
    "dx": 0,
    "dy": 1.84
   }
  ],
  "lineTiers": {
   "S_H": 1
  }
 },
 "S108": {
  "type": "dot",
  "x": 2107,
  "y": 2127,
  "cn": "北京南",
  "en": "Beijingnan",
  "align": "top-left",
  "suburbanCodes": [
   "G"
  ],
  "metroTransferCandidate": "北京南站",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 2,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_G",
    "dx": -6,
    "dy": 11.61
   }
  ],
  "hideLabel": true,
  "lineTiers": {
   "S_G": 6
  }
 },
 "S081": {
  "type": "tsf",
  "x": 3288,
  "y": 1539,
  "cn": "北京朝阳",
  "en": "Beijing Chaoyang",
  "align": "right",
  "suburbanCodes": [
   "E",
   "R"
  ],
  "metroTransferCandidate": "朝阳站",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 12.78,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_E",
    "dx": -11.12,
    "dy": 0
   },
   {
    "lineId": "S_R",
    "dx": 11.16,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "S_E": 2,
   "S_R": 6
  }
 },
 "S095": {
     "type": "dot",
     "x": 1550,
     "y": 1888,
     "cn": "北京西",
     "en": "Beijingxi",
     "align": "top",
     "suburbanCodes": ["S"],
     "metroTransferCandidate": "北京西站",
     "metroTransferConfidence": "高",
     "offset": { "x": 0, "y": -2 },
     "transferNodes": [{ "lineId": "S_S", "dx": 0.84, "dy": 0 }],
  "lineTiers": {
   "S_S": 1
  }
 },
 "S093": {
  "type": "tsf",
  "x": 4287,
  "y": 1792,
  "cn": "北京通州",
  "en": "Beijing Tongzhou",
  "align": "top-left",
  "suburbanCodes": [
   "A",
   "S"
  ],
  "metroTransferCandidate": "通州站",
  "metroTransferConfidence": "中",
  "offset": {
   "x": -5,
   "y": -5
  },
  "transferNodes": [
   {
    "lineId": "S_A",
    "dx": -7.32,
    "dy": -7.32
   },
   {
    "lineId": "S_S",
    "dx": 7.28,
    "dy": 7.28
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "S_A": 5,
   "S_S": 3
  }
 },
 "S020": {
  "type": "dot",
  "x": 4051,
  "y": 267,
  "cn": "北房西桥",
  "en": "Beifang Xiqiao",
  "align": "bottom",
  "suburbanCodes": [
   "T"
  ],
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_T",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_T": 4
  }
 },
 "S049": {
     "type": "dot",
     "x": 2612,
     "y": 693,
     "cn": "北苑",
     "en": "Beiyuan",
     "align": "bottom",
     "suburbanCodes": ["E"],
     "sameNameGroup": "D10",
     "metroTransferCandidate": "北苑",
     "metroTransferConfidence": "高",
     "offset": { "x": 0, "y": 2 },
     "transferNodes": [{ "lineId": "S_E", "dx": -3, "dy": 0.1 }],
     "hideLabel": true,
  "lineTiers": {
   "S_E": 2
  }
 },
 "S161": {
  "type": "dot",
  "x": 4735,
  "y": 3234,
  "cn": "北辰",
  "en": "Beichen",
  "align": "top",
  "suburbanCodes": [
   "NW"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_NW",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_NW": 5
  }
 },
 "S160": {
  "type": "dot",
  "x": 4574,
  "y": 3234,
  "cn": "北辰活力区",
  "en": "Beichen Huoliqu",
  "align": "top",
  "suburbanCodes": [
   "NW"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_NW",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_NW": 5
  }
 },
 "S159": {
  "type": "dot",
  "x": 4412,
  "y": 3234,
  "cn": "北辰科技园北",
  "en": "Beichen Kejiyuanbei",
  "align": "top",
  "suburbanCodes": [
   "JW"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_JW",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_JW": 5
  }
 },
 "S116": {
     "type": "dot",
     "x": 3130,
     "y": 2372,
     "cn": "十八里店",
     "en": "Shibalidian",
     "align": "top-left",
     "suburbanCodes": ["R"],
     "sameNameGroup": "D11",
     "metroTransferCandidate": "十八里店",
     "metroTransferConfidence": "高",
     "offset": { "x": 2, "y": 2 },
     "transferNodes": [{ "lineId": "S_R", "dx": 0, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_R": 6
  }
 },
 "S164": {
  "type": "dot",
  "x": 241,
  "y": 3225,
  "cn": "十渡",
  "en": "Shidu",
  "align": "right",
  "suburbanCodes": [
   "F"
  ],
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_F",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_F": 5
  }
 },
 "S123": {
  "type": "dot",
  "x": 1196,
  "y": 2556,
  "cn": "南信号",
  "en": "Nanxinhao",
  "align": "left",
  "suburbanCodes": [
   "G"
  ],
  "sameNameGroup": "D12",
  "metroTransferCandidate": "南信号",
  "metroTransferConfidence": "高",
  "offset": {
   "x": -2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_G",
    "dx": 0,
    "dy": -5
   }
  ],
  "hideLabel": true,
  "lineTiers": {
   "S_G": 6
  }
 },
 "S012": {
  "type": "tsf",
  "x": 1202,
  "y": 166,
  "cn": "南口",
  "en": "Nankou",
  "align": "top",
  "suburbanCodes": [
   "E",
   "Y"
  ],
  "metroTransferCandidate": "南口站",
  "metroTransferConfidence": "高",
  "offset": {
   "x": -7.35,
   "y": -1.75
  },
  "transferNodes": [
   {
    "lineId": "S_Y",
    "dx": -15,
    "dy": -0.1
   },
   {
    "lineId": "S_E",
    "dx": 0,
    "dy": -0.1
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "S_E": 2,
   "S_Y": 1
  }
 },
 "S038": {
     "type": "dot",
     "x": 3675,
     "y": 482,
     "cn": "南法信",
     "en": "Nanfaxin",
     "align": "bottom-right",
     "suburbanCodes": ["A"],
     "sameNameGroup": "D13",
     "metroTransferCandidate": "南法信",
     "metroTransferConfidence": "高",
     "offset": { "x": -2, "y": -2 },
     "transferNodes": [{ "lineId": "S_A", "dx": 3, "dy": -4 }],
     "hideLabel": true,
  "lineTiers": {
   "S_A": 5
  }
 },
 "S158": {
  "type": "dot",
  "x": 4251,
  "y": 3234,
  "cn": "南湖",
  "en": "Nanhu",
  "align": "top",
  "suburbanCodes": [
   "JW"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_JW",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_JW": 5
  }
 },
 "S126": {
  "type": "dot",
  "x": 2263,
  "y": 2729,
  "cn": "南苑",
  "en": "Nanyuan",
  "align": "left",
  "suburbanCodes": [
   "E"
  ],
  "sameNameGroup": "D14",
  "metroTransferCandidate": "南苑",
  "metroTransferConfidence": "高",
  "offset": {
   "x": -2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_E",
    "dx": 5,
    "dy": 7.6
   }
  ],
  "hideLabel": true,
  "lineTiers": {
   "S_E": 6
  }
 },
 "S131": {
  "type": "dot",
  "x": 2263,
  "y": 2883,
  "cn": "南苑南",
  "en": "Nanyuannan",
  "align": "left",
  "suburbanCodes": [
   "E"
  ],
  "sameNameGroup": "D15",
  "metroTransferCandidate": "南苑南",
  "metroTransferConfidence": "高",
  "offset": {
   "x": -2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_E",
    "dx": 4.35,
    "dy": -1.76
   }
  ],
  "hideLabel": true,
  "lineTiers": {
   "S_E": 6
  }
 },
 "S156": {
  "type": "dot",
  "x": 3928,
  "y": 3234,
  "cn": "南蔡村",
  "en": "Nancaicun",
  "align": "top",
  "suburbanCodes": [
   "JW"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_JW",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_JW": 5
  }
 },
 "S129": {
  "type": "dot",
  "x": 241,
  "y": 2811,
  "cn": "南观村",
  "en": "Nanguancun",
  "align": "right",
  "suburbanCodes": [
   "F"
  ],
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_F",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_F": 5
  }
 },
 "S007": {
  "type": "dot",
  "x": 4850,
  "y": 153,
  "cn": "古北口",
  "en": "Gubeikou",
  "align": "top",
  "suburbanCodes": [
   "H"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_H",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_H": 1
  }
 },
 "S034": {
  "type": "dot",
  "x": 1889,
  "y": 478,
  "cn": "史各庄",
  "en": "Shigezhuang",
  "align": "top-right",
  "suburbanCodes": [
   "N"
  ],
  "sameNameGroup": "D16",
  "metroTransferCandidate": "史各庄",
  "metroTransferConfidence": "高",
  "offset": {
   "x": -9.61,
   "y": -0.78
  },
  "transferNodes": [
   {
    "lineId": "S_N",
    "dx": 3,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_N": 5
  }
 },
 "S114": {
     "type": "dot",
     "x": 833,
     "y": 2330,
     "cn": "后吕村",
     "en": "Houlvcun",
     "align": "left",
     "suburbanCodes": ["S"],
     "sameNameGroup": "D17",
     "metroTransferCandidate": "后吕村",
     "metroTransferConfidence": "高",
     "offset": { "x": -2, "y": 0 },
     "transferNodes": [{ "lineId": "S_S", "dx": 0, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_S": 1
  }
 },
 "S127": {
  "type": "tsf",
  "x": 3512,
  "y": 2732,
  "cn": "嘉会湖",
  "en": "Jiahuihu",
  "align": "bottom-right",
  "suburbanCodes": [
   "A",
   "C",
   "JW"
  ],
  "sameNameGroup": "D18",
  "metroTransferCandidate": "嘉会湖",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 7.35,
   "y": 4.92
  },
  "transferNodes": [
   {
    "lineId": "S_C",
    "dx": -7.36,
    "dy": -7.34
   },
   {
    "lineId": "S_A",
    "dx": 7.28,
    "dy": 7.3
   },
   {
    "lineId": "S_JW",
    "dx": 7.28,
    "dy": 31.12
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "S_A": 5,
   "S_C": 4,
   "S_JW": 5
  }
 },
 "S090": {
  "type": "dot",
  "x": 3226,
  "y": 1711,
  "cn": "四惠",
  "en": "Sihui",
  "align": "top",
  "suburbanCodes": [
   "E"
  ],
  "sameNameGroup": "D19",
  "metroTransferCandidate": "四惠",
  "metroTransferConfidence": "中",
  "offset": {
   "x": 0,
   "y": 39
  },
  "transferNodes": [
   {
    "lineId": "S_E",
    "dx": 0,
    "dy": 41
   }
  ],
  "lineTiers": {
   "S_E": 2
  }
 },
 "S088": {
     "type": "tsf",
     "x": 3300,
     "y": 1736,
     "cn": "四惠东",
     "en": "Sihuidong",
     "align": "bottom-left",
     "suburbanCodes": ["E", "R"],
     "sameNameGroup": "D20",
     "metroTransferCandidate": "四惠东",
     "metroTransferConfidence": "中",
     "offset": { "x": -6.17, "y": 6 },
     "transferNodes": [{ "lineId": "S_R", "dx": 43.57, "dy": 52.23 }, { "lineId": "S_E", "dx": 22.81, "dy": 52.23 }],
     "transferEdges": [[0, 1]],
     "hideLabel": true,
  "lineTiers": {
   "S_E": 3,
   "S_R": 6
  }
 },
 "S169": {
  "type": "dot",
  "x": 2048,
  "y": 3240,
  "cn": "固安",
  "en": "Gu’an",
  "align": "left",
  "suburbanCodes": [
   "G"
  ],
  "offset": {
   "x": -2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_G",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_G": 6
  }
 },
 "S130": {
  "type": "dot",
  "x": 286,
  "y": 2865,
  "cn": "坨里",
  "en": "Tuoli",
  "align": "top",
  "suburbanCodes": [
   "L"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_L",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_L": 6
  }
 },
 "S155": {
  "type": "dot",
  "x": 3767,
  "y": 3234,
  "cn": "城关工业区",
  "en": "Chengguan Gongyequ",
  "align": "top",
  "suburbanCodes": [
   "JW"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_JW",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_JW": 5
  }
 },
 "S100": {
  "type": "dot",
  "x": 3658,
  "y": 1888,
  "cn": "塔营",
  "en": "Taying",
  "align": "bottom",
  "suburbanCodes": [
   "S"
  ],
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_S",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_S": 5
  }
 },
 "S137": {
     "type": "dot",
     "x": 2182,
     "y": 2990,
     "cn": "大兴新城",
     "en": "Daxing Xincheng",
     "align": "top-right",
     "suburbanCodes": ["C"],
     "sameNameGroup": "D21",
     "metroTransferCandidate": "大兴新城",
     "metroTransferConfidence": "高",
     "offset": { "x": -15.68, "y": -1.73 },
     "transferNodes": [{ "lineId": "S_C", "dx": -5, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_C": 4
  }
 },
 "S139": {
     "type": "dot",
     "x": 2305,
     "y": 2990,
     "cn": "大兴新城东",
     "en": "Daxing Xinchengdong",
     "align": "bottom-right",
     "suburbanCodes": ["C"],
     "sameNameGroup": "D22",
     "metroTransferCandidate": "大兴新城东",
     "metroTransferConfidence": "高",
     "offset": { "x": -2, "y": -2 },
     "transferNodes": [{ "lineId": "S_C", "dx": -7, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_C": 5
  }
 },
 "S153": {
  "type": "dot",
  "x": 2210,
  "y": 3207,
  "cn": "大兴机场",
  "en": "Daxing Airport",
  "align": "right",
  "suburbanCodes": [
   "A"
  ],
  "sameNameGroup": "D23",
  "metroTransferCandidate": "大兴机场",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_A",
    "dx": 0,
    "dy": 0.06
   }
  ],
  "lineTiers": {
   "S_A": 5
  }
 },
 "S170": {
  "type": "dot",
  "x": 2210,
  "y": 3247,
  "cn": "大兴机场南",
  "en": "Daxing Airport South",
  "align": "right",
  "suburbanCodes": [
   "A"
  ],
  "sameNameGroup": "D24",
  "metroTransferCandidate": "大兴机场南",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_A",
    "dx": 0,
    "dy": 0.11
   }
  ],
  "lineTiers": {
   "S_A": 5
  }
 },
 "S135": {
  "type": "dot",
  "x": 1327,
  "y": 2990,
  "cn": "大兴西",
  "en": "Daxingxi",
  "align": "top",
  "suburbanCodes": [
   "C"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_C",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_C": 5
  }
 },
 "S115": {
  "type": "tsf",
  "x": 4842,
  "y": 2337,
  "cn": "大厂",
  "en": "Dachang",
  "align": "left",
  "suburbanCodes": [
   "LF",
   "S"
  ],
  "offset": {
   "x": -13,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_LF",
    "dx": -12.12,
    "dy": 0
   },
   {
    "lineId": "S_S",
    "dx": 12.12,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "S_LF": 7,
   "S_S": 4
  }
 },
 "S075": {
  "type": "no",
  "x": 271,
  "y": 1458,
  "cn": "大台",
  "en": "Datai",
  "align": "top-left",
  "suburbanCodes": [
   "D"
  ],
  "offset": {
   "x": 2,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_D",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_D": 6
  }
 },
 "S107": {
  "type": "dot",
  "x": 730,
  "y": 2111,
  "cn": "大灰厂",
  "en": "Dahuichang",
  "align": "top-left",
  "suburbanCodes": [
   "F"
  ],
  "offset": {
   "x": 2,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_F",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_F": 5
  }
 },
 "S165": {
  "type": "dot",
  "x": 3664,
  "y": 3215,
  "cn": "大王古庄",
  "en": "Dawangguzhuang",
  "align": "bottom-left",
  "suburbanCodes": [
   "JW"
  ],
  "offset": {
   "x": 2,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_JW",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_JW": 5
  }
 },
 "S182": {
  "type": "dot",
  "x": 4655,
  "y": 3341,
  "cn": "天津西",
  "en": "Tianjinxi",
  "align": "right",
  "suburbanCodes": [
   "JL"
  ],
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_JL",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_JL": 7
  }
 },
 "S166": {
  "type": "dot",
  "x": 3011,
  "y": 3217,
  "cn": "安定",
  "en": "Anding",
  "align": "bottom",
  "suburbanCodes": [
   "G"
  ],
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_G",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_G": 6
  }
 },
 "S080": {
     "type": "dot",
     "x": 4327,
     "y": 1528,
     "cn": "宋庄南",
     "en": "Songzhuangnan",
     "align": "right",
     "suburbanCodes": ["A"],
     "sameNameGroup": "D25",
     "metroTransferCandidate": "宋庄南",
     "metroTransferConfidence": "高",
     "offset": { "x": 2, "y": 0 },
     "transferNodes": [{ "lineId": "S_A", "dx": 0, "dy": 9 }],
     "hideLabel": true,
  "lineTiers": {
   "S_A": 5
  }
 },
 "S031": {
  "type": "dot",
  "x": 2286,
  "y": 478,
  "cn": "宏福",
  "en": "Hongfu",
  "align": "top",
  "suburbanCodes": [
   "N"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_N",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_N": 5
  }
 },
 "S019": {
  "type": "dot",
  "x": 4697,
  "y": 267,
  "cn": "密云北",
  "en": "Miyunbei",
  "align": "top",
  "suburbanCodes": [
   "T"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_T",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_T": 1
  }
 },
 "S120": {
     "type": "dot",
     "x": 2739,
     "y": 2505,
     "cn": "小红门",
     "en": "Xiaohongmen",
     "align": "top",
     "suburbanCodes": ["R"],
     "sameNameGroup": "D26",
     "metroTransferCandidate": "小红门",
     "metroTransferConfidence": "高",
     "offset": { "x": 0, "y": -2 },
     "transferNodes": [{ "lineId": "S_R", "dx": -19, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_R": 6
  }
 },
 "S098": {
  "type": "dot",
  "x": 3485,
  "y": 1888,
  "cn": "小郊亭",
  "en": "Xiaojiaoting",
  "align": "bottom",
  "suburbanCodes": [
   "S"
  ],
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_S",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_S": 5
  }
 },
 "S011": {
  "type": "dot",
  "x": 1061,
  "y": 166,
  "cn": "居庸关",
  "en": "Juyongguan",
  "align": "top",
  "suburbanCodes": [
   "Y"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_Y",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_Y": 4
  }
 },
 "S099": {
  "type": "tsf",
  "x": 3572,
  "y": 1877,
  "cn": "市郊双桥",
  "en": "BJSR Shuangqiao",
  "align": "bottom",
  "suburbanCodes": [
   "S",
   "T"
  ],
  "metroTransferCandidate": "双桥",
  "metroTransferConfidence": "低",
  "offset": {
   "x": 0,
   "y": 12.5
  },
  "transferNodes": [
   {
    "lineId": "S_T",
    "dx": 0,
    "dy": -11.08
   },
   {
    "lineId": "S_S",
    "dx": 0,
    "dy": 11.08
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "S_S": 5,
   "S_T": 4
  }
 },
 "S121": {
  "type": "dot",
  "x": 2140,
  "y": 2505,
  "cn": "市郊大红门",
  "en": "BJSR Dahongmen",
  "align": "bottom",
  "suburbanCodes": [
   "R"
  ],
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_R",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_R": 6
  }
 },
 "S021": {
  "type": "tsf",
  "x": 1604,
  "y": 338,
  "cn": "市郊昌平",
  "en": "BJSR Changping",
  "align": "top-right",
  "suburbanCodes": [
   "E",
   "H"
  ],
  "metroTransferCandidate": "昌平",
  "metroTransferConfidence": "低",
  "offset": {
   "x": 8.42,
   "y": -6.93
  },
  "transferNodes": [
   {
    "lineId": "S_E",
    "dx": 8.16,
    "dy": -8.12
   },
   {
    "lineId": "S_H",
    "dx": -8.12,
    "dy": 8.16
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "S_E": 2,
   "S_H": 4
  }
 },
 "S053": {
  "type": "dot",
  "x": 2902,
  "y": 770,
  "cn": "市郊望京",
  "en": "BJSR Wangjing",
  "align": "bottom",
  "suburbanCodes": [
   "E"
  ],
  "metroTransferCandidate": "望京",
  "metroTransferConfidence": "低",
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_E",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_E": 2
  }
 },
 "S027": {
  "type": "dot",
  "x": 1697,
  "y": 415,
  "cn": "市郊沙河",
  "en": "BJSR Shahe",
  "align": "top-right",
  "suburbanCodes": [
   "E"
  ],
  "offset": {
   "x": -2,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_E",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_E": 2
  }
 },
 "S132": {
  "type": "dot",
  "x": 241,
  "y": 2920,
  "cn": "市郊燕山",
  "en": "BJSR Yanshan",
  "align": "right",
  "suburbanCodes": [
   "F"
  ],
  "metroTransferCandidate": "燕山",
  "metroTransferConfidence": "低",
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_F",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_F": 5
  }
 },
 "S106": {
  "type": "dot",
  "x": 3412,
  "y": 2079,
  "cn": "市郊百子湾",
  "en": "BJSR Baiziwan",
  "align": "right",
  "suburbanCodes": [
   "R"
  ],
  "metroTransferCandidate": "百子湾",
  "metroTransferConfidence": "低",
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_R",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_R": 6
  }
 },
 "S035": {
  "type": "dot",
  "x": 3788,
  "y": 479,
  "cn": "市郊顺义",
  "en": "BJSR Shunyi",
  "align": "right",
  "suburbanCodes": [
   "T"
  ],
  "metroTransferCandidate": "顺义",
  "metroTransferConfidence": "低",
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_T",
    "dx": 0,
    "dy": -5
   }
  ],
  "lineTiers": {
   "S_T": 1
  }
 },
 "S179": {
  "type": "dot",
  "x": 3384,
  "y": 3289,
  "cn": "广阳",
  "en": "Guangyang",
  "align": "bottom",
  "suburbanCodes": [
   "G"
  ],
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_G",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_G": 6
  }
 },
 "S142": {
     "type": "dot",
     "x": 1171,
     "y": 2990,
     "cn": "广阳城",
     "en": "Guangyangcheng",
     "align": "bottom",
     "suburbanCodes": ["C"],
     "sameNameGroup": "D27",
     "metroTransferCandidate": "广阳城",
     "metroTransferConfidence": "高",
     "offset": { "x": 0, "y": 2 },
     "transferNodes": [{ "lineId": "S_C", "dx": -16, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_C": 5
  }
 },
 "S022": {
  "type": "dot",
  "x": 3705,
  "y": 307,
  "cn": "庙城",
  "en": "Miaocheng",
  "align": "bottom",
  "suburbanCodes": [
   "H"
  ],
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_H",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_H": 6
  }
 },
 "S009": {
  "type": "dot",
  "x": 529,
  "y": 166,
  "cn": "康庄",
  "en": "Kangzhuang",
  "align": "top",
  "suburbanCodes": [
   "Y"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_Y",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_Y": 1
  }
 },
 "S168": {
  "type": "tsf",
  "x": 3319,
  "y": 3210,
  "cn": "廊坊北",
  "en": "Langfangbei",
  "align": "bottom",
  "suburbanCodes": [
   "A",
   "JL",
   "LF"
  ],
  "offset": {
   "x": -13.39,
   "y": -46.6
  },
  "transferNodes": [
   {
    "lineId": "S_A",
    "dx": -13.4,
    "dy": -14.32
   },
   {
    "lineId": "S_LF",
    "dx": -3.24,
    "dy": -3.84
   },
   {
    "lineId": "S_JL",
    "dx": 7.6,
    "dy": 7.16
   }
  ],
  "transferEdges": [
   [
    2,
    1
   ],
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "S_A": 5,
   "S_JL": 7,
   "S_LF": 7
  }
 },
 "S148": {
  "type": "dot",
  "x": 3597,
  "y": 3147,
  "cn": "廊坊开发区",
  "en": "Langfang Kaifaqu",
  "align": "bottom-left",
  "suburbanCodes": [
   "JW"
  ],
  "offset": {
   "x": 2,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_JW",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_JW": 5
  }
 },
 "S171": {
  "type": "dot",
  "x": 3082,
  "y": 3269,
  "cn": "廊坊西",
  "en": "Langfangxi",
  "align": "top",
  "suburbanCodes": [
   "A"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_A",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_A": 5
  }
 },
 "S001": {
  "type": "dot",
  "x": 716,
  "y": 136,
  "cn": "延庆",
  "en": "Yanqing",
  "align": "top",
  "suburbanCodes": [
   "Y"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_Y",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_Y": 1
  }
 },
 "S062": {
  "type": "tsf",
  "x": 4109,
  "y": 1224,
  "cn": "徐辛庄",
  "en": "Xuxinzhuang",
  "align": "top-left",
  "suburbanCodes": [
   "A",
   "C",
   "P",
   "T"
  ],
  "offset": {
   "x": -12.67,
   "y": -1.16
  },
  "transferNodes": [
   {
    "lineId": "S_P",
    "dx": -33.36,
    "dy": 0
   },
   {
    "lineId": "S_T",
    "dx": -11.08,
    "dy": 0
   },
   {
    "lineId": "S_C",
    "dx": 11.24,
    "dy": 0
   },
   {
    "lineId": "S_A",
    "dx": 33.2,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ],
   [
    2,
    3
   ]
  ],
  "lineTiers": {
   "S_A": 5,
   "S_C": 4,
   "S_P": 5,
   "S_T": 4
  }
 },
 "S023": {
  "type": "tsf",
  "x": 3788,
  "y": 307,
  "cn": "怀柔",
  "en": "Huairou",
  "align": "bottom-right",
  "suburbanCodes": [
   "A",
   "H",
   "T"
  ],
  "offset": {
   "x": 1.33,
   "y": 1.11
  },
  "transferNodes": [
   {
    "lineId": "S_A",
    "dx": -21.96,
    "dy": 10
   },
   {
    "lineId": "S_T",
    "dx": -11,
    "dy": 0
   },
   {
    "lineId": "S_H",
    "dx": -0.68,
    "dy": 10
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ],
   [
    1,
    2
   ]
  ],
  "lineTiers": {
   "S_A": 5,
   "S_H": 6,
   "S_T": 1
  }
 },
 "S003": {
  "type": "tsf",
  "x": 4066,
  "y": 152,
  "cn": "怀柔北",
  "en": "Huairoubei",
  "align": "top-right",
  "suburbanCodes": [
   "H",
   "T"
  ],
  "offset": {
   "x": 2.29,
   "y": 38.44
  },
  "transferNodes": [
   {
    "lineId": "S_H",
    "dx": 0,
    "dy": 0.32
   },
   {
    "lineId": "S_T",
    "dx": 0,
    "dy": 22.24
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "S_H": 1,
   "S_T": 1
  }
 },
 "S015": {
  "type": "dot",
  "x": 4004,
  "y": 204,
  "cn": "怀柔科学城",
  "en": "Huairou Kexuecheng",
  "align": "right",
  "suburbanCodes": [
   "H"
  ],
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_H",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_H": 6
  }
 },
 "S024": {
  "type": "dot",
  "x": 3963,
  "y": 307,
  "cn": "怀柔科学城南",
  "en": "Huairou Kexuechengnan",
  "align": "bottom",
  "suburbanCodes": [
   "H"
  ],
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_H",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_H": 6
  }
 },
 "S133": {
  "type": "tsf",
  "x": 921,
  "y": 2926,
  "cn": "房山东",
  "en": "Fangshandong",
  "align": "left",
  "suburbanCodes": [
   "G",
   "S"
  ],
  "metroTransferCandidate": "房山东站",
  "metroTransferConfidence": "高",
  "offset": {
   "x": -12.93,
   "y": -0.58
  },
  "transferNodes": [
   {
    "lineId": "S_S",
    "dx": -11.2,
    "dy": 0
   },
   {
    "lineId": "S_G",
    "dx": 11.2,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "S_G": 6,
   "S_S": 1
  }
 },
 "S068": {
  "type": "dot",
  "x": 1950,
  "y": 1348,
  "cn": "文慧园",
  "en": "Wenhuiyuan",
  "align": "right",
  "suburbanCodes": [
   "E"
  ],
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_E",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_E": 6
  }
 },
 "S069": {
  "type": "no",
  "x": 334,
  "y": 1395,
  "cn": "斜河涧",
  "en": "Xiehejian",
  "align": "bottom-right",
  "suburbanCodes": [
   "D"
  ],
  "offset": {
   "x": -2,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_D",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_D": 6
  }
 },
 "S119": {
  "type": "dot",
  "x": 1991,
  "y": 2505,
  "cn": "新发地",
  "en": "Xinfadi",
  "align": "top-right",
  "suburbanCodes": [
   "R"
  ],
  "sameNameGroup": "D28",
  "metroTransferCandidate": "新发地",
  "metroTransferConfidence": "中",
  "offset": {
   "x": -40.33,
   "y": -1
  },
  "transferNodes": [
   {
    "lineId": "S_R",
    "dx": -29,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_R": 6
  }
 },
 "S079": {
  "type": "dot",
  "x": 3931,
  "y": 1512,
  "cn": "新通州西",
  "en": "Tongzhouxi (New)",
  "align": "right",
  "suburbanCodes": [
   "T"
  ],
  "metroTransferCandidate": "通州西站",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_T",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_T": 2
  }
 },
 "S094": {
  "type": "dot",
  "x": 3708,
  "y": 1822,
  "cn": "旧通州西",
  "en": "Tongzhouxi (Old)",
  "align": "left",
  "suburbanCodes": [
   "T"
  ],
  "offset": {
   "x": 4,
   "y": -4
  },
  "transferNodes": [
   {
    "lineId": "S_T",
    "dx": 3.82,
    "dy": 5.2
   }
  ],
  "lineTiers": {
   "S_T": 1
  }
 },
 "S004": {
  "type": "dot",
  "x": 1675,
  "y": 153,
  "cn": "昌平北",
  "en": "Changpingbei",
  "align": "top",
  "suburbanCodes": [
   "H"
  ],
  "metroTransferCandidate": "昌平",
  "metroTransferConfidence": "低",
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_H",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_H": 1
  }
 },
 "S063": {
  "type": "dot",
  "x": 3892,
  "y": 1224,
  "cn": "曹各庄北",
  "en": "Caogezhuangbei",
  "align": "top",
  "suburbanCodes": [
   "P"
  ],
  "sameNameGroup": "D29",
  "metroTransferCandidate": "曹各庄北",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_P",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_P": 5
  }
 },
 "S078": {
  "type": "no",
  "x": 251,
  "y": 1478,
  "cn": "木城涧",
  "en": "Muchengjian",
  "align": "bottom",
  "suburbanCodes": [
   "D"
  ],
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_D",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_D": 6
  }
 },
 "S092": {
  "type": "dot",
  "x": 1740,
  "y": 1799,
  "cn": "木樨地",
  "en": "Muxidi",
  "align": "right",
  "suburbanCodes": [
   "E"
  ],
  "sameNameGroup": "D30",
  "metroTransferCandidate": "木樨地",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 1.17,
   "y": -5.5
  },
  "transferNodes": [
   {
    "lineId": "S_E",
    "dx": 0,
    "dy": -11.04
   }
  ],
  "hideLabel": true,
  "lineTiers": {
   "S_E": 6
  }
 },
 "S037": {
     "type": "dot",
     "x": 2761,
     "y": 478,
     "cn": "未来科学城",
     "en": "Weilaikexuecheng",
     "align": "bottom",
     "suburbanCodes": ["N"],
     "sameNameGroup": "D31",
     "metroTransferCandidate": "未来科学城",
     "metroTransferConfidence": "高",
     "offset": { "x": 0, "y": 2 },
     "transferNodes": [{ "lineId": "S_N", "dx": -14, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_N": 5
  }
 },
 "S030": {
     "type": "dot",
     "x": 2002,
     "y": 478,
     "cn": "朱辛庄",
     "en": "Zhuxinzhuang",
     "align": "top-right",
     "suburbanCodes": ["N"],
     "sameNameGroup": "D32",
     "metroTransferCandidate": "朱辛庄",
     "metroTransferConfidence": "高",
     "offset": { "x": 0, "y": -2 },
     "transferNodes": [{ "lineId": "S_N", "dx": -13.93, "dy": 0.17 }],
     "hideLabel": true,
  "lineTiers": {
   "S_N": 5
  }
 },
 "S052": {
  "type": "dot",
  "x": 4094,
  "y": 797,
  "cn": "李桥",
  "en": "Liqiao",
  "align": "top-right",
  "suburbanCodes": [
   "C"
  ],
  "offset": {
   "x": -2,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_C",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_C": 4
  }
 },
 "S180": {
  "type": "dot",
  "x": 4332,
  "y": 3341,
  "cn": "杨村",
  "en": "Yangcun",
  "align": "top",
  "suburbanCodes": [
   "JL"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_JL",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_JL": 7
  }
 },
 "S016": {
  "type": "dot",
  "x": 4004,
  "y": 247,
  "cn": "杨雁路",
  "en": "Yangyanlu",
  "align": "right",
  "suburbanCodes": [
   "H"
  ],
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_H",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_H": 6
  }
 },
 "S150": {
  "type": "dot",
  "x": 2048,
  "y": 3178,
  "cn": "榆垡北",
  "en": "Yufabei",
  "align": "left",
  "suburbanCodes": [
   "G"
  ],
  "offset": {
   "x": -2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_G",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_G": 6
  }
 },
 "S154": {
  "type": "dot",
  "x": 2048,
  "y": 3209,
  "cn": "榆垡南",
  "en": "Yufanan",
  "align": "left",
  "suburbanCodes": [
   "G"
  ],
  "offset": {
   "x": -2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_G",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_G": 6
  }
 },
 "S043": {
  "type": "dot",
  "x": 1431,
  "y": 624,
  "cn": "永丰",
  "en": "Yongfeng",
  "align": "top",
  "suburbanCodes": [
   "N"
  ],
  "sameNameGroup": "D33",
  "metroTransferCandidate": "永丰",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 0,
   "y": -3
  },
  "transferNodes": [
   {
    "lineId": "S_N",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_N": 5
  }
 },
 "S177": {
  "type": "dot",
  "x": 2376,
  "y": 3289,
  "cn": "永清北",
  "en": "Yongqingbei",
  "align": "top",
  "suburbanCodes": [
   "LF"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_LF",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_LF": 7
  }
 },
 "S176": {
  "type": "dot",
  "x": 2109,
  "y": 3289,
  "cn": "永清西",
  "en": "Yongqingxi",
  "align": "top",
  "suburbanCodes": [
   "LF"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_LF",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_LF": 7
  }
 },
 "S008": {
  "type": "dot",
  "x": 241,
  "y": 166,
  "cn": "沙城",
  "en": "Shacheng",
  "align": "top",
  "suburbanCodes": [
   "Y"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_Y",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_Y": 1
  }
 },
 "S036": {
     "type": "dot",
     "x": 2613,
     "y": 478,
     "cn": "海䴖落",
     "en": "Haijingluo",
     "align": "bottom",
     "suburbanCodes": ["N"],
     "sameNameGroup": "D34",
     "metroTransferCandidate": "海䴖落",
     "metroTransferConfidence": "高",
     "offset": { "x": 0, "y": 2 },
     "transferNodes": [{ "lineId": "S_N", "dx": 39, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_N": 5
  }
 },
 "S141": {
  "type": "dot",
  "x": 2802,
  "y": 2990,
  "cn": "海宴庄",
  "en": "Haiyanzhuang",
  "align": "bottom",
  "suburbanCodes": [
   "C"
  ],
  "sameNameGroup": "D35",
  "metroTransferCandidate": "海宴庄",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_C",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_C": 5
  }
 },
 "S172": {
  "type": "dot",
  "x": 798,
  "y": 3234,
  "cn": "涿州",
  "en": "Zhuozhou",
  "align": "bottom",
  "suburbanCodes": [
   "S"
  ],
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_S",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_S": 4
  }
 },
 "S162": {
  "type": "dot",
  "x": 4853,
  "y": 3234,
  "cn": "淮淀",
  "en": "Huaidian",
  "align": "top",
  "suburbanCodes": [
   "NW"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_NW",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_NW": 5
  }
 },
 "S060": {
  "type": "dot",
  "x": 1950,
  "y": 1114,
  "cn": "清华园",
  "en": "Qinghuayuan",
  "align": "right",
  "suburbanCodes": [
   "E"
  ],
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_E",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_E": 6
  }
 },
 "S054": {
  "type": "tsf",
  "x": 1850,
  "y": 817,
  "cn": "清河",
  "en": "Qinghe",
  "align": "left",
  "suburbanCodes": [
   "E",
   "H"
  ],
  "metroTransferCandidate": "清河站",
  "metroTransferConfidence": "高",
  "offset": {
   "x": -11,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_H",
    "dx": -10.56,
    "dy": 0.04
   },
   {
    "lineId": "S_E",
    "dx": 10.6,
    "dy": 0.04
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "hideLabel": true,
  "lineTiers": {
   "S_E": 6,
   "S_H": 1
  }
 },
 "S061": {
     "type": "dot",
     "x": 4666,
     "y": 1174,
     "cn": "潮白大街",
     "en": "Chaobai Dajie",
     "align": "left",
     "suburbanCodes": ["P"],
     "sameNameGroup": "D36",
     "metroTransferCandidate": "潮白大街",
     "metroTransferConfidence": "高",
     "offset": { "x": -2, "y": 0 },
     "transferNodes": [{ "lineId": "S_P", "dx": 0, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_P": 5
  }
 },
 "S140": {
  "type": "dot",
  "x": 2483,
  "y": 2990,
  "cn": "瀛海南",
  "en": "Yinghainan",
  "align": "bottom",
  "suburbanCodes": [
   "C"
  ],
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_C",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_C": 5
  }
 },
 "S178": {
  "type": "dot",
  "x": 2519,
  "y": 3289,
  "cn": "炊庄",
  "en": "Chuizhuang",
  "align": "top",
  "suburbanCodes": [
   "LF"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_LF",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_LF": 7
  }
 },
 "S064": {
  "type": "dot",
  "x": 4598,
  "y": 1224,
  "cn": "燕灵路",
  "en": "Yanlinglu",
  "align": "bottom",
  "suburbanCodes": [
   "P"
  ],
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_P",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_P": 5
  }
 },
 "S087": {
  "type": "tsf",
  "x": 4743,
  "y": 1648,
  "cn": "市郊燕郊",
  "en": "BJSR Yanjiao",
  "align": "top",
  "suburbanCodes": [
   "LF",
   "S"
  ],
  "sameNameGroup": "D37",
  "metroTransferCandidate": "燕郊",
  "metroTransferConfidence": "中",
  "offset": {
   "x": 0,
   "y": -12.98
  },
  "transferNodes": [
   {
    "lineId": "S_S",
    "dx": 0.19,
    "dy": -11.55
   },
   {
    "lineId": "S_LF",
    "dx": 0.18,
    "dy": 11.04
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "S_LF": 7,
   "S_S": 4
  }
 },
 "S026": {
  "type": "tsf",
  "x": 3777,
  "y": 364,
  "cn": "牛栏山",
  "en": "Niulanshan",
  "align": "right",
  "suburbanCodes": [
   "A",
   "T"
  ],
  "offset": {
   "x": 13,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_A",
    "dx": -10.68,
    "dy": 0
   },
   {
    "lineId": "S_T",
    "dx": 10.68,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "S_A": 5,
   "S_T": 1
  }
 },
 "S175": {
  "type": "dot",
  "x": 2048,
  "y": 3271,
  "cn": "牛驼",
  "en": "Niutuo",
  "align": "right",
  "suburbanCodes": [
   "G"
  ],
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_G",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_G": 6
  }
 },
 "S073": {
  "type": "no",
  "x": 292,
  "y": 1437,
  "cn": "王平",
  "en": "Wangping",
  "align": "bottom-right",
  "suburbanCodes": [
   "D"
  ],
  "offset": {
   "x": -2,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_D",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_D": 6
  }
 },
 "S163": {
  "type": "dot",
  "x": 825,
  "y": 3208,
  "cn": "琉璃河",
  "en": "Liulihe",
  "align": "top-left",
  "suburbanCodes": [
   "S"
  ],
  "offset": {
   "x": 2,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_S",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_S": 4
  }
 },
 "S076": {
  "type": "no",
  "x": 411,
  "y": 1452,
  "cn": "琉璃渠",
  "en": "Liuliqu",
  "align": "left",
  "suburbanCodes": [
   "D"
  ],
  "offset": {
   "x": -2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_D",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_D": 6
  }
 },
 "S029": {
     "type": "tsf",
     "x": 1786,
     "y": 486,
     "cn": "生命谷",
     "en": "Shengminggu",
     "align": "top",
     "suburbanCodes": ["E", "N"],
     "sameNameGroup": "D38",
     "metroTransferCandidate": "生命谷",
     "metroTransferConfidence": "高",
     "offset": { "x": 0, "y": -2 },
     "transferNodes": [{ "lineId": "S_N", "dx": 27.18, "dy": 29 }, { "lineId": "S_E", "dx": 27.17, "dy": 44.55 }],
     "transferEdges": [[0, 1]],
     "hideLabel": true,
  "lineTiers": {
   "S_E": 2,
   "S_N": 5
  }
 },
 "S074": {
     "type": "dot",
     "x": 4121,
     "y": 1432,
     "cn": "疃里西",
     "en": "Tuanlixi",
     "align": "right",
     "suburbanCodes": ["C"],
     "sameNameGroup": "D39",
     "metroTransferCandidate": "疃里西",
     "metroTransferConfidence": "高",
     "offset": { "x": 2, "y": 0 },
     "transferNodes": [{ "lineId": "S_C", "dx": 0, "dy": 7 }],
     "hideLabel": true,
  "lineTiers": {
   "S_C": 4
  }
 },
 "S083": {
  "type": "tsf",
  "x": 3288,
  "y": 1580,
  "cn": "石佛营东",
  "en": "Shifoyingdong",
  "align": "right",
  "suburbanCodes": [
   "E",
   "R"
  ],
  "metroTransferCandidate": "石佛营",
  "metroTransferConfidence": "低",
  "offset": {
   "x": 12.78,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_E",
    "dx": -11.12,
    "dy": 0
   },
   {
    "lineId": "S_R",
    "dx": 11.16,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "S_E": 2,
   "S_R": 6
  }
 },
 "S149": {
  "type": "dot",
  "x": 2230,
  "y": 3156,
  "cn": "礼贤",
  "en": "Lixian",
  "align": "bottom-right",
  "suburbanCodes": [
   "A"
  ],
  "sameNameGroup": "D40",
  "metroTransferCandidate": "礼贤",
  "metroTransferConfidence": "高",
  "offset": {
   "x": -2,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_A",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_A": 5
  }
 },
 "S152": {
  "type": "dot",
  "x": 852,
  "y": 3180,
  "cn": "窦店",
  "en": "Doudian",
  "align": "bottom-right",
  "suburbanCodes": [
   "S"
  ],
  "offset": {
   "x": -2,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_S",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_S": 4
  }
 },
 "S048": {
     "type": "dot",
     "x": 2511,
     "y": 693,
     "cn": "立水桥",
     "en": "Lishuiqiao",
     "align": "bottom",
     "suburbanCodes": ["E"],
     "sameNameGroup": "D41",
     "metroTransferCandidate": "立水桥",
     "metroTransferConfidence": "中",
     "offset": { "x": 0, "y": 2 },
     "transferNodes": [{ "lineId": "S_E", "dx": 0, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_E": 2
  }
 },
 "S017": {
  "type": "dot",
  "x": 4407,
  "y": 267,
  "cn": "统军庄",
  "en": "Tongjunzhuang",
  "align": "top",
  "suburbanCodes": [
   "T"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_T",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_T": 4
  }
 },
 "S157": {
  "type": "dot",
  "x": 4090,
  "y": 3234,
  "cn": "翠亨路",
  "en": "Cuihenglu",
  "align": "top",
  "suburbanCodes": [
   "JW"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_JW",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_JW": 5
  }
 },
 "S044": {
     "type": "dot",
     "x": 1512,
     "y": 624,
     "cn": "航天城",
     "en": "Hangtiancheng",
     "align": "top-left",
     "suburbanCodes": ["N"],
     "sameNameGroup": "D42",
     "metroTransferCandidate": "航天城",
     "metroTransferConfidence": "高",
     "offset": { "x": 2, "y": 2 },
     "transferNodes": [{ "lineId": "S_N", "dx": 29, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_N": 5
  }
 },
 "S138": {
  "type": "tsf",
  "x": 932,
  "y": 2989,
  "cn": "良乡",
  "en": "Liangxiang",
  "align": "left",
  "suburbanCodes": [
   "C",
   "G",
   "L",
   "S"
  ],
  "metroTransferCandidate": "良乡火车站",
  "metroTransferConfidence": "高",
  "offset": {
   "x": -23.28,
   "y": -0.29
  },
  "transferNodes": [
   {
    "lineId": "S_G",
    "dx": 0.13,
    "dy": -19
   },
   {
    "lineId": "S_S",
    "dx": -22.4,
    "dy": 0
   },
   {
    "lineId": "S_C",
    "dx": 0.13,
    "dy": 0
   },
   {
    "lineId": "S_L",
    "dx": 0.13,
    "dy": 19.05
   }
  ],
  "transferEdges": [
   [
    0,
    2
   ],
   [
    1,
    2
   ],
   [
    2,
    3
   ]
  ],
  "lineTiers": {
   "S_C": 5,
   "S_G": 6,
   "S_L": 6,
   "S_S": 1
  }
 },
 "S145": {
     "type": "tsf",
     "x": 921,
     "y": 3072,
     "cn": "良乡南关",
     "en": "Liangxiang Nanguan",
     "align": "left",
     "suburbanCodes": ["L", "S"],
     "sameNameGroup": "D43",
     "metroTransferCandidate": "良乡南关",
     "metroTransferConfidence": "中",
     "offset": { "x": -13.22, "y": 0 },
     "transferNodes": [{ "lineId": "S_S", "dx": -11.2, "dy": 0 }, { "lineId": "S_L", "dx": 12.2, "dy": 0 }],
     "transferEdges": [[0, 1]],
     "hideLabel": true,
  "lineTiers": {
   "S_L": 6,
   "S_S": 3
  }
 },
 "S136": {
     "type": "dot",
     "x": 1502,
     "y": 2990,
     "cn": "芦求路",
     "en": "Luqiulu",
     "align": "top-right",
     "suburbanCodes": ["C"],
     "sameNameGroup": "D44",
     "metroTransferCandidate": "芦求路",
     "metroTransferConfidence": "高",
     "offset": { "x": -2, "y": 2 },
     "transferNodes": [{ "lineId": "S_C", "dx": -4, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_C": 5
  }
 },
 "S112": {
  "type": "dot",
  "x": 4134,
  "y": 2280,
  "cn": "花庄",
  "en": "Huazhuang",
  "align": "right",
  "suburbanCodes": [
   "A"
  ],
  "sameNameGroup": "D45",
  "metroTransferCandidate": "花庄",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_A",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_A": 5
  }
 },
 "S039": {
  "type": "dot",
  "x": 3440,
  "y": 517,
  "cn": "花梨坎",
  "en": "Hualikan",
  "align": "top",
  "suburbanCodes": [
   "N"
  ],
  "sameNameGroup": "D46",
  "metroTransferCandidate": "花梨坎",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 2,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_N",
    "dx": 2,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_N": 5
  }
 },
 "S058": {
  "type": "dot",
  "x": 3277,
  "y": 1018,
  "cn": "草场地",
  "en": "Caochangdi",
  "align": "left",
  "suburbanCodes": [
   "E"
  ],
  "offset": {
   "x": -2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_E",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_E": 2
  }
 },
 "S117": {
  "type": "dot",
  "x": 1966,
  "y": 2379,
  "cn": "草桥",
  "en": "Caoqiao",
  "align": "top-right",
  "suburbanCodes": [
   "E"
  ],
  "sameNameGroup": "D47",
  "metroTransferCandidate": "草桥",
  "metroTransferConfidence": "高",
  "offset": {
   "x": -6.67,
   "y": -6.17
  },
  "transferNodes": [
   {
    "lineId": "S_E",
    "dx": -5,
    "dy": -8
   }
  ],
  "lineTiers": {
   "S_E": 6
  }
 },
 "S110": {
  "type": "dot",
  "x": 1789,
  "y": 2176,
  "cn": "菜户营",
  "en": "Caihuying",
  "align": "left",
  "suburbanCodes": [
   "E"
  ],
  "sameNameGroup": "D48",
  "metroTransferCandidate": "菜户营",
  "metroTransferConfidence": "高",
  "offset": {
   "x": -2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_E",
    "dx": 0,
    "dy": -5
   }
  ],
  "lineTiers": {
   "S_E": 6
  }
 },
 "S033": {
  "type": "dot",
  "x": 3175,
  "y": 478,
  "cn": "董各庄",
  "en": "Donggezhuang",
  "align": "top",
  "suburbanCodes": [
   "N"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_N",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_N": 5
  }
 },
 "S105": {
  "type": "tsf",
  "x": 971,
  "y": 1943,
  "cn": "衙门口东",
  "en": "Yamenkoudong",
  "align": "bottom",
  "suburbanCodes": [
   "M",
   "S"
  ],
  "sameNameGroup": "D49",
  "metroTransferCandidate": "衙门口东",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_S",
    "dx": 0,
    "dy": -10.36
   },
   {
    "lineId": "S_M",
    "dx": 0,
    "dy": 10.32
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "hideLabel": true,
  "lineTiers": {
   "S_M": 3,
   "S_S": 1
  }
 },
 "S025": {
  "type": "dot",
  "x": 1656,
  "y": 373,
  "cn": "踩河",
  "en": "Caihe",
  "align": "top-right",
  "suburbanCodes": [
   "E"
  ],
  "offset": {
   "x": -2,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_E",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_E": 2
  }
 },
 "S101": {
  "type": "dot",
  "x": 3745,
  "y": 1888,
  "cn": "通州杨庄",
  "en": "Tongzhou Yangzhuang",
  "align": "bottom",
  "suburbanCodes": [
   "S"
  ],
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_S",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_S": 5
  }
 },
 "S091": {
  "type": "dot",
  "x": 4064,
  "y": 1784,
  "cn": "通运门",
  "en": "Tongyunmen",
  "align": "right",
  "suburbanCodes": [
   "C"
  ],
  "sameNameGroup": "D52",
  "metroTransferCandidate": "通运门",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_C",
    "dx": -1.65,
    "dy": 2
   }
  ],
  "hideLabel": true,
  "lineTiers": {
   "S_C": 4
  }
 },
 "S065": {
  "type": "dot",
  "x": 3277,
  "y": 1243,
  "cn": "酒仙桥",
  "en": "Jiuxianqiao",
  "align": "right",
  "suburbanCodes": [
   "E"
  ],
  "offset": {
   "x": 1.52,
   "y": 1.87
  },
  "transferNodes": [
   {
    "lineId": "S_E",
    "dx": 0,
    "dy": 7
   }
  ],
  "lineTiers": {
   "S_E": 2
  }
 },
 "S147": {
  "type": "tsf",
  "x": 3520,
  "y": 3048,
  "cn": "采育",
  "en": "Caiyu",
  "align": "right",
  "suburbanCodes": [
   "A",
   "JW"
  ],
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_A",
    "dx": -20.72,
    "dy": 0
   },
   {
    "lineId": "S_JW",
    "dx": -1,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "S_A": 5,
   "S_JW": 5
  }
 },
 "S173": {
  "type": "dot",
  "x": 241,
  "y": 3264,
  "cn": "野三坡",
  "en": "Yesanpo",
  "align": "right",
  "suburbanCodes": [
   "F"
  ],
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_F",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_F": 5
  }
 },
 "S084": {
  "type": "dot",
  "x": 621,
  "y": 1600,
  "cn": "金安桥",
  "en": "Jin’anqiao",
  "align": "top",
  "suburbanCodes": [
   "M"
  ],
  "sameNameGroup": "D53",
  "metroTransferCandidate": "金安桥",
  "metroTransferConfidence": "中",
  "offset": {
   "x": 48.06,
   "y": 81.84
  },
  "transferNodes": [
   {
    "lineId": "S_M",
    "dx": 44.11,
    "dy": 44.04
   }
  ],
  "hideLabel": true,
  "lineTiers": {
   "S_M": 3
  }
 },
 "S066": {
     "type": "dot",
     "x": 3629,
     "y": 1224,
     "cn": "金盏南",
     "en": "Jinzhannan",
     "align": "bottom-right",
     "suburbanCodes": ["P"],
     "sameNameGroup": "D54",
     "metroTransferCandidate": "金盏南",
     "metroTransferConfidence": "高",
     "offset": { "x": -2, "y": -2 },
     "transferNodes": [{ "lineId": "S_P", "dx": -5, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_P": 5
  }
 },
 "S125": {
  "type": "dot",
  "x": 933,
  "y": 2641,
  "cn": "长辛店",
  "en": "Changxindian",
  "align": "right",
  "suburbanCodes": [
   "G"
  ],
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_G",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_G": 6
  }
 },
 "S082": {
  "type": "tsf",
  "x": 419,
  "y": 1552,
  "cn": "门头沟",
  "en": "Mentougou",
  "align": "bottom",
  "suburbanCodes": [
   "D",
   "M"
  ],
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_D",
    "dx": -7.6,
    "dy": 0
   },
   {
    "lineId": "S_M",
    "dx": 8.6,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "S_D": 6,
   "S_M": 3
  }
 },
 "S002": {
  "type": "dot",
  "x": 3942,
  "y": 130,
  "cn": "雁栖会都",
  "en": "Yanqi Huidu",
  "align": "left",
  "suburbanCodes": [
   "H"
  ],
  "offset": {
   "x": -2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_H",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_H": 6
  }
 },
 "S014": {
  "type": "dot",
  "x": 3898,
  "y": 175,
  "cn": "雁栖小镇",
  "en": "Yanqi Xiaozhen",
  "align": "bottom",
  "suburbanCodes": [
   "T"
  ],
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_T",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_T": 4
  }
 },
 "S013": {
  "type": "tsf",
  "x": 3831,
  "y": 164,
  "cn": "雁栖湖",
  "en": "Yanqihu",
  "align": "bottom",
  "suburbanCodes": [
   "H",
   "T"
  ],
  "offset": {
   "x": 0,
   "y": 13
  },
  "transferNodes": [
   {
    "lineId": "S_H",
    "dx": 0,
    "dy": -10.96
   },
   {
    "lineId": "S_T",
    "dx": 0,
    "dy": 10.96
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "S_H": 1,
   "S_T": 1
  }
 },
 "S050": {
     "type": "dot",
     "x": 2302,
     "y": 693,
     "cn": "霍营",
     "en": "Huoying",
     "align": "bottom",
     "suburbanCodes": ["E"],
     "sameNameGroup": "D55",
     "metroTransferCandidate": "霍营",
     "metroTransferConfidence": "高",
     "offset": { "x": 0, "y": 2 },
     "transferNodes": [{ "lineId": "S_E", "dx": -27.16, "dy": 0.12 }],
     "hideLabel": true,
  "lineTiers": {
   "S_E": 2
  }
 },
 "S181": {
  "type": "dot",
  "x": 1955,
  "y": 3329,
  "cn": "霸州",
  "en": "Bazhou",
  "align": "bottom",
  "suburbanCodes": [
   "LF"
  ],
  "offset": {
   "x": -15.05,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_LF",
    "dx": -15.04,
    "dy": 0.67
   }
  ],
  "lineTiers": {
   "S_LF": 7
  }
 },
 "S174": {
  "type": "dot",
  "x": 2015,
  "y": 3289,
  "cn": "霸州北",
  "en": "Bazhoubei",
  "align": "top",
  "suburbanCodes": [
   "LF"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_LF",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_LF": 7
  }
 },
 "S051": {
  "type": "dot",
  "x": 3834,
  "y": 770,
  "cn": "首都机场",
  "en": "Capital Airport",
  "align": "top-right",
  "suburbanCodes": [
   "A"
  ],
  "metroTransferCandidate": "三号航站楼",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 0.5,
   "y": 6.33
  },
  "transferNodes": [
   {
    "lineId": "S_A",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_A": 5
  }
 },
 "S046": {
  "type": "dot",
  "x": 3735,
  "y": 672,
  "cn": "首都机场北",
  "en": "Capital Airport North",
  "align": "top-right",
  "suburbanCodes": [
   "A"
  ],
  "offset": {
   "x": -2,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_A",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_A": 5
  }
 },
 "S041": {
  "type": "dot",
  "x": 3589,
  "y": 556,
  "cn": "首都机场西",
  "en": "Capital Airport West",
  "align": "left",
  "suburbanCodes": [
   "N"
  ],
  "metroTransferCandidate": "二号航站楼",
  "metroTransferConfidence": "中",
  "offset": {
   "x": 68.74,
   "y": 16.85
  },
  "transferNodes": [
   {
    "lineId": "S_N",
    "dx": 50,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_N": 5
  }
 },
 "S118": {
  "type": "tsf",
  "x": 4842,
  "y": 2465,
  "cn": "香河",
  "en": "Xianghe",
  "align": "left",
  "suburbanCodes": [
   "LF",
   "S"
  ],
  "offset": {
   "x": -13,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_LF",
    "dx": -12.12,
    "dy": 0
   },
   {
    "lineId": "S_S",
    "dx": 12.12,
    "dy": 0
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "S_LF": 7,
   "S_S": 4
  }
 },
 "S028": {
  "type": "dot",
  "x": 3788,
  "y": 422,
  "cn": "马坡西",
  "en": "Mapoxi",
  "align": "right",
  "suburbanCodes": [
   "T"
  ],
  "offset": {
   "x": 2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_T",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_T": 4
  }
 },
 "S134": {
  "type": "dot",
  "x": 3319,
  "y": 2911,
  "cn": "马驹桥",
  "en": "Majuqiao",
  "align": "bottom-right",
  "suburbanCodes": [
   "C"
  ],
  "offset": {
   "x": -2,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_C",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_C": 4
  }
 },
 "S128": {
  "type": "dot",
  "x": 1670,
  "y": 2752,
  "cn": "高立庄",
  "en": "Gaolizhuang",
  "align": "bottom",
  "suburbanCodes": [
   "R"
  ],
  "sameNameGroup": "D56",
  "metroTransferCandidate": "高立庄",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 0,
   "y": 2
  },
  "transferNodes": [
   {
    "lineId": "S_R",
    "dx": -0.03,
    "dy": 0
   }
  ],
  "hideLabel": true,
  "lineTiers": {
   "S_R": 6
  }
 },
 "S146": {
     "type": "dot",
     "x": 2247,
     "y": 3063,
     "cn": "魏善庄",
     "en": "Weishanzhuang",
     "align": "top",
     "suburbanCodes": ["G"],
     "sameNameGroup": "D57",
     "metroTransferCandidate": "魏善庄",
     "metroTransferConfidence": "高",
     "offset": { "x": 0, "y": -2 },
     "transferNodes": [{ "lineId": "S_G", "dx": 28, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_G": 6
  }
 },
 "S143": {
  "type": "tsf",
  "x": 1862,
  "y": 3001,
  "cn": "黄村",
  "en": "Huangcun",
  "align": "top",
  "suburbanCodes": [
   "C",
   "G"
  ],
  "metroTransferCandidate": "黄村火车站",
  "metroTransferConfidence": "高",
  "offset": {
   "x": 0,
   "y": -13.24
  },
  "transferNodes": [
   {
    "lineId": "S_C",
    "dx": 0,
    "dy": -11.04
   },
   {
    "lineId": "S_G",
    "dx": 0,
    "dy": 11.08
   }
  ],
  "transferEdges": [
   [
    0,
    1
   ]
  ],
  "lineTiers": {
   "S_C": 5,
   "S_G": 6
  }
 },
 "S006": {
  "type": "dot",
  "x": 4552,
  "y": 153,
  "cn": "黑山寺",
  "en": "Heishansi",
  "align": "top",
  "suburbanCodes": [
   "H"
  ],
  "offset": {
   "x": 0,
   "y": -2
  },
  "transferNodes": [
   {
    "lineId": "S_H",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_H": 1
  }
 },
 "S057": {
  "type": "dot",
  "x": 4666,
  "y": 1012,
  "cn": "齐心庄",
  "en": "Qixinzhuang",
  "align": "left",
  "suburbanCodes": [
   "P"
  ],
  "sameNameGroup": "D58",
  "metroTransferCandidate": "齐心庄",
  "metroTransferConfidence": "高",
  "offset": {
   "x": -2,
   "y": 0
  },
  "transferNodes": [
   {
    "lineId": "S_P",
    "dx": 0,
    "dy": 0
   }
  ],
  "lineTiers": {
   "S_P": 5
  }
 },
 "S085": {
  "type": "dot",
  "x": 4121,
  "y": 1617,
  "cn": "龙旺庄",
  "en": "Longwangzhuang",
  "align": "left",
  "suburbanCodes": [
   "C"
  ],
  "sameNameGroup": "D59",
  "metroTransferCandidate": "龙旺庄",
  "metroTransferConfidence": "高",
  "offset": {
   "x": -1,
   "y": -7.5
  },
  "transferNodes": [
   {
    "lineId": "S_C",
    "dx": 0,
    "dy": -6
   }
  ],
  "lineTiers": {
   "S_C": 4
  }
 },
 "S047": {
     "type": "dot",
     "x": 1992,
     "y": 693,
     "cn": "龙泽西",
     "en": "Longzexi",
     "align": "bottom",
     "suburbanCodes": ["E"],
     "sameNameGroup": "D60",
     "metroTransferCandidate": "龙泽西",
     "metroTransferConfidence": "高",
     "offset": { "x": 0, "y": 2 },
     "transferNodes": [{ "lineId": "S_E", "dx": -4.77, "dy": 0 }],
     "hideLabel": true,
  "lineTiers": {
   "S_E": 2
  }
 },
 "station_114": {
     "x": 4066,
     "y": 130,
     "cn": "国科大",
     "en": "Guokeda",
     "align": "right",
     "offset": { "x": 2, "y": 0 },
     "type": "rdot",
  "lineTiers": {
   "S_H": 6
  }
 },
 "station_115": {
     "x": 1891,
     "y": 3330,
     "cn": "新镇",
     "en": "Xinzhen",
     "align": "bottom",
     "offset": { "x": 0, "y": 1 },
     "type": "rdot",
  "lineTiers": {
   "S_LF": 7
  }
 },
 "station_116": {
     "x": 1836,
     "y": 3330,
     "cn": "文安北",
     "en": "Wen'anbei",
     "align": "bottom",
     "offset": { "x": 0, "y": 1 },
     "type": "rdot",
  "lineTiers": {
   "S_LF": 7
  }
 },
 "station_117": {
     "x": 1778,
     "y": 3330,
     "cn": "大城",
     "en": "Dacheng",
     "align": "bottom",
     "offset": { "x": 0, "y": 1 },
     "type": "rdot",
  "lineTiers": {
   "S_LF": 7
  }
 }
};
