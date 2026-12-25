/* CGo OpenMap - 北京规划（SM74 试验版）图例 */
const legendData = {
 "groups": [
  {
   "title": "城市轨道交通线网",
   "lineIds": [
    "M1",
    "M2",
    "M3",
    "M4",
    "M5",
    "M6",
    "M7",
    "M8",
    "M9",
    "M10",
    "M11",
    "M12",
    "M13",
    "M14",
    "M15",
    "M16",
    "M17",
    "M18",
    "M19",
    "M20",
    "M21",
    "M22",
    "M23",
    "M24",
    "M25",
    "M26",
    "M27",
    "M28",
    "M29",
    "M30",
    "M31",
    "M32",
    "M33",
    "M34",
    "M35",
    "M36",
    "M37",
    "M38",
    "M39",
    "R1",
    "YZ_T1",
    "X"
   ]
  },
  {
   "title": "市郊铁路网",
   "lineIds": [
    "S_A",
    "S_C",
    "S_D",
    "S_E",
    "S_F",
    "S_G",
    "S_H",
    "S_JL",
    "S_JW",
    "S_L",
    "S_LF",
    "S_M",
    "S_N",
    "S_NW",
    "S_P",
    "S_R",
    "S_S",
    "S_T",
    "S_Y"
   ]
  }
 ]
};

const LEGEND_CONFIG = [
 {
  "type": "title",
  "title": "城市轨道交通线网",
  "subtitle": "Urban Rail Transit",
  "marginTop": 8
 },
 {
  "type": "grid",
  "cols": 3,
  "items": [
   {
    "targets": [
     "M1"
    ]
   },
   {
    "targets": [
     "M2"
    ]
   },
   {
    "targets": [
     "M3"
    ]
   },
   {
    "targets": [
     "M4"
    ]
   },
   {
    "targets": [
     "M5"
    ]
   },
   {
    "targets": [
     "M6"
    ]
   },
   {
    "targets": [
     "M7"
    ]
   },
   {
    "targets": [
     "M8"
    ]
   },
   {
    "targets": [
     "M9"
    ]
   },
   {
    "targets": [
     "M10"
    ]
   },
   {
    "targets": [
     "M11"
    ]
   },
   {
    "targets": [
     "M12"
    ]
   },
   {
    "targets": [
     "M13"
    ]
   },
   {
    "targets": [
     "M14"
    ]
   },
   {
    "targets": [
     "M15"
    ]
   },
   {
    "targets": [
     "M16"
    ]
   },
   {
    "targets": [
     "M17"
    ]
   },
   {
    "targets": [
     "M18"
    ]
   },
   {
    "targets": [
     "M19"
    ]
   },
   {
    "targets": [
     "M20"
    ]
   },
   {
    "targets": [
     "M21"
    ]
   },
   {
    "targets": [
     "M22"
    ]
   },
   {
    "targets": [
     "M23"
    ]
   },
   {
    "targets": [
     "M24"
    ]
   },
   {
    "targets": [
     "M25"
    ]
   },
   {
    "targets": [
     "M26"
    ]
   },
   {
    "targets": [
     "M27"
    ]
   },
   {
    "targets": [
     "M28"
    ]
   },
   {
    "targets": [
     "M29"
    ]
   },
   {
    "targets": [
     "M30"
    ]
   },
   {
    "targets": [
     "M31"
    ]
   },
   {
    "targets": [
     "M32"
    ]
   },
   {
    "targets": [
     "M33"
    ]
   },
   {
    "targets": [
     "M34"
    ]
   },
   {
    "targets": [
     "M35"
    ]
   },
   {
    "targets": [
     "M36"
    ]
   },
   {
    "targets": [
     "M37"
    ]
   },
   {
    "targets": [
     "M38"
    ]
   },
   {
    "targets": [
     "M39"
    ]
   },
   {
    "targets": [
     "R1"
    ]
   },
   {
    "targets": [
     "YZ_T1"
    ]
   },
   {
    "targets": [
     "X"
    ]
   }
  ]
 },
 {
  "type": "title",
  "title": "市郊铁路网",
  "subtitle": "Suburban Railway",
  "marginTop": 14
 },
 {
  "type": "grid",
  "cols": 2,
  "items": [
   {
    "targets": [
     "S_A"
    ]
   },
   {
    "targets": [
     "S_C"
    ]
   },
   {
    "targets": [
     "S_D"
    ]
   },
   {
    "targets": [
     "S_E"
    ]
   },
   {
    "targets": [
     "S_F"
    ]
   },
   {
    "targets": [
     "S_G"
    ]
   },
   {
    "targets": [
     "S_H"
    ]
   },
   {
    "targets": [
     "S_JL"
    ]
   },
   {
    "targets": [
     "S_JW"
    ]
   },
   {
    "targets": [
     "S_L"
    ]
   },
   {
    "targets": [
     "S_LF"
    ]
   },
   {
    "targets": [
     "S_M"
    ]
   },
   {
    "targets": [
     "S_N"
    ]
   },
   {
    "targets": [
     "S_NW"
    ]
   },
   {
    "targets": [
     "S_P"
    ]
   },
   {
    "targets": [
     "S_R"
    ]
   },
   {
    "targets": [
     "S_S"
    ]
   },
   {
    "targets": [
     "S_T"
    ]
   },
   {
    "targets": [
     "S_Y"
    ]
   }
  ]
 }
];

window.LEGEND_CONFIG = LEGEND_CONFIG;
if (typeof module !== 'undefined' && module.exports) { module.exports = { legendData, LEGEND_CONFIG }; }
