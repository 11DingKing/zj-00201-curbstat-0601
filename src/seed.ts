import fs from "fs";
import path from "path";
import { vehicleRepository } from "./repositories/vehicleRepository";
import { PowerType, Segment, FuelVehicleReference } from "./types";

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

interface SeedVehicle {
  modelName: string;
  brand: string;
  segment: Segment;
  launchYear: number;
  curbWeight: number;
  powerType: PowerType;
}

const seedData: SeedVehicle[] = [
  {
    modelName: "北汽新能源EC系列",
    brand: "北汽新能源",
    segment: "A00级",
    launchYear: 2018,
    curbWeight: 1085,
    powerType: "纯电",
  },
  {
    modelName: "奇瑞eQ1",
    brand: "奇瑞",
    segment: "A00级",
    launchYear: 2018,
    curbWeight: 995,
    powerType: "纯电",
  },
  {
    modelName: "江淮iEV6E",
    brand: "江淮",
    segment: "A0级",
    launchYear: 2018,
    curbWeight: 1185,
    powerType: "纯电",
  },
  {
    modelName: "比亚迪e5",
    brand: "比亚迪",
    segment: "A级",
    launchYear: 2018,
    curbWeight: 1600,
    powerType: "纯电",
  },
  {
    modelName: "帝豪EV450",
    brand: "吉利",
    segment: "A级",
    launchYear: 2018,
    curbWeight: 1565,
    powerType: "纯电",
  },
  {
    modelName: "荣威Ei5",
    brand: "荣威",
    segment: "A级",
    launchYear: 2018,
    curbWeight: 1555,
    powerType: "纯电",
  },
  {
    modelName: "广汽传祺GE3",
    brand: "广汽传祺",
    segment: "紧凑SUV",
    launchYear: 2018,
    curbWeight: 1548,
    powerType: "纯电",
  },
  {
    modelName: "蔚来ES8",
    brand: "蔚来",
    segment: "中大型SUV",
    launchYear: 2018,
    curbWeight: 2460,
    powerType: "纯电",
  },
  {
    modelName: "腾势500",
    brand: "腾势",
    segment: "B级",
    launchYear: 2018,
    curbWeight: 2090,
    powerType: "纯电",
  },
  {
    modelName: "比亚迪唐DM",
    brand: "比亚迪",
    segment: "中型SUV",
    launchYear: 2018,
    curbWeight: 2390,
    powerType: "插混",
  },
  {
    modelName: "荣威eRX5",
    brand: "荣威",
    segment: "紧凑SUV",
    launchYear: 2018,
    curbWeight: 1830,
    powerType: "插混",
  },
  {
    modelName: "吉利博瑞GE PHEV",
    brand: "吉利",
    segment: "B级",
    launchYear: 2018,
    curbWeight: 1790,
    powerType: "插混",
  },
  {
    modelName: "宝马X1 xDrive25Le",
    brand: "宝马",
    segment: "紧凑SUV",
    launchYear: 2018,
    curbWeight: 1820,
    powerType: "插混",
  },
  {
    modelName: "理想智造ONE",
    brand: "理想",
    segment: "中大型SUV",
    launchYear: 2019,
    curbWeight: 2300,
    powerType: "增程",
  },
  {
    modelName: "比亚迪元EV",
    brand: "比亚迪",
    segment: "紧凑SUV",
    launchYear: 2019,
    curbWeight: 1495,
    powerType: "纯电",
  },
  {
    modelName: "哪吒N01",
    brand: "哪吒",
    segment: "紧凑SUV",
    launchYear: 2019,
    curbWeight: 1150,
    powerType: "纯电",
  },
  {
    modelName: "欧拉R1",
    brand: "欧拉",
    segment: "A00级",
    launchYear: 2019,
    curbWeight: 990,
    powerType: "纯电",
  },
  {
    modelName: "小鹏G3",
    brand: "小鹏",
    segment: "紧凑SUV",
    launchYear: 2019,
    curbWeight: 1595,
    powerType: "纯电",
  },
  {
    modelName: "威马EX5",
    brand: "威马",
    segment: "紧凑SUV",
    launchYear: 2019,
    curbWeight: 1637,
    powerType: "纯电",
  },
  {
    modelName: "几何A",
    brand: "几何",
    segment: "A级",
    launchYear: 2019,
    curbWeight: 1650,
    powerType: "纯电",
  },
  {
    modelName: "广汽Aion S",
    brand: "广汽埃安",
    segment: "A级",
    launchYear: 2019,
    curbWeight: 1610,
    powerType: "纯电",
  },
  {
    modelName: "特斯拉Model 3(进口)",
    brand: "特斯拉",
    segment: "B级",
    launchYear: 2019,
    curbWeight: 1730,
    powerType: "纯电",
  },
  {
    modelName: "蔚来ES6",
    brand: "蔚来",
    segment: "中型SUV",
    launchYear: 2019,
    curbWeight: 2200,
    powerType: "纯电",
  },
  {
    modelName: "比亚迪宋Pro DM",
    brand: "比亚迪",
    segment: "紧凑SUV",
    launchYear: 2019,
    curbWeight: 1860,
    powerType: "插混",
  },
  {
    modelName: "上汽大通EUNIQ 5 PHEV",
    brand: "上汽大通",
    segment: "中型MPV",
    launchYear: 2019,
    curbWeight: 1880,
    powerType: "插混",
  },
  {
    modelName: "帕萨特PHEV",
    brand: "大众",
    segment: "B级",
    launchYear: 2019,
    curbWeight: 1780,
    powerType: "插混",
  },
  {
    modelName: "比亚迪汉EV",
    brand: "比亚迪",
    segment: "C级",
    launchYear: 2020,
    curbWeight: 2170,
    powerType: "纯电",
  },
  {
    modelName: "小鹏P7",
    brand: "小鹏",
    segment: "B级",
    launchYear: 2020,
    curbWeight: 1910,
    powerType: "纯电",
  },
  {
    modelName: "宏光MINI EV",
    brand: "五菱宏光",
    segment: "A00级",
    launchYear: 2020,
    curbWeight: 705,
    powerType: "纯电",
  },
  {
    modelName: "比亚迪唐EV",
    brand: "比亚迪",
    segment: "中型SUV",
    launchYear: 2020,
    curbWeight: 2295,
    powerType: "纯电",
  },
  {
    modelName: "荣威ER6",
    brand: "荣威",
    segment: "A级",
    launchYear: 2020,
    curbWeight: 1630,
    powerType: "纯电",
  },
  {
    modelName: "广汽Aion V",
    brand: "广汽埃安",
    segment: "紧凑SUV",
    launchYear: 2020,
    curbWeight: 1725,
    powerType: "纯电",
  },
  {
    modelName: "特斯拉Model 3(国产)",
    brand: "特斯拉",
    segment: "B级",
    launchYear: 2020,
    curbWeight: 1745,
    powerType: "纯电",
  },
  {
    modelName: "蔚来EC6",
    brand: "蔚来",
    segment: "中型SUV",
    launchYear: 2020,
    curbWeight: 2240,
    powerType: "纯电",
  },
  {
    modelName: "高合HiPhi X",
    brand: "高合",
    segment: "中大型SUV",
    launchYear: 2020,
    curbWeight: 2480,
    powerType: "纯电",
  },
  {
    modelName: "比亚迪宋PLUS DM",
    brand: "比亚迪",
    segment: "紧凑SUV",
    launchYear: 2020,
    curbWeight: 1820,
    powerType: "插混",
  },
  {
    modelName: "理想ONE 2020款",
    brand: "理想",
    segment: "中大型SUV",
    launchYear: 2020,
    curbWeight: 2320,
    powerType: "增程",
  },
  {
    modelName: "赛力斯SF5",
    brand: "赛力斯",
    segment: "中型SUV",
    launchYear: 2020,
    curbWeight: 2230,
    powerType: "增程",
  },
  {
    modelName: "比亚迪秦PLUS DM-i",
    brand: "比亚迪",
    segment: "A级",
    launchYear: 2021,
    curbWeight: 1500,
    powerType: "插混",
  },
  {
    modelName: "比亚迪宋PLUS DM-i",
    brand: "比亚迪",
    segment: "紧凑SUV",
    launchYear: 2021,
    curbWeight: 1825,
    powerType: "插混",
  },
  {
    modelName: "比亚迪唐DM-i",
    brand: "比亚迪",
    segment: "中型SUV",
    launchYear: 2021,
    curbWeight: 2140,
    powerType: "插混",
  },
  {
    modelName: "特斯拉Model Y",
    brand: "特斯拉",
    segment: "中型SUV",
    launchYear: 2021,
    curbWeight: 1995,
    powerType: "纯电",
  },
  {
    modelName: "极氪001",
    brand: "极氪",
    segment: "B级",
    launchYear: 2021,
    curbWeight: 2228,
    powerType: "纯电",
  },
  {
    modelName: "大众ID.4 X",
    brand: "大众",
    segment: "紧凑SUV",
    launchYear: 2021,
    curbWeight: 2052,
    powerType: "纯电",
  },
  {
    modelName: "大众ID.6 CROZZ",
    brand: "大众",
    segment: "中大型SUV",
    launchYear: 2021,
    curbWeight: 2280,
    powerType: "纯电",
  },
  {
    modelName: "小鹏P5",
    brand: "小鹏",
    segment: "A级",
    launchYear: 2021,
    curbWeight: 1740,
    powerType: "纯电",
  },
  {
    modelName: "蔚来ET7",
    brand: "蔚来",
    segment: "D级",
    launchYear: 2021,
    curbWeight: 2385,
    powerType: "纯电",
  },
  {
    modelName: "广汽Aion LX",
    brand: "广汽埃安",
    segment: "中型SUV",
    launchYear: 2021,
    curbWeight: 1900,
    powerType: "纯电",
  },
  {
    modelName: "欧拉好猫",
    brand: "欧拉",
    segment: "A0级",
    launchYear: 2021,
    curbWeight: 1510,
    powerType: "纯电",
  },
  {
    modelName: "零跑T03",
    brand: "零跑",
    segment: "A00级",
    launchYear: 2021,
    curbWeight: 1120,
    powerType: "纯电",
  },
  {
    modelName: "哪吒U Pro",
    brand: "哪吒",
    segment: "紧凑SUV",
    launchYear: 2021,
    curbWeight: 1665,
    powerType: "纯电",
  },
  {
    modelName: "岚图FREE 增程版",
    brand: "岚图",
    segment: "中大型SUV",
    launchYear: 2021,
    curbWeight: 2240,
    powerType: "增程",
  },
  {
    modelName: "华为问界M5",
    brand: "华为AITO",
    segment: "中型SUV",
    launchYear: 2022,
    curbWeight: 2220,
    powerType: "增程",
  },
  {
    modelName: "比亚迪海豹",
    brand: "比亚迪",
    segment: "B级",
    launchYear: 2022,
    curbWeight: 1885,
    powerType: "纯电",
  },
  {
    modelName: "比亚迪护卫舰07 DM-i",
    brand: "比亚迪",
    segment: "中型SUV",
    launchYear: 2022,
    curbWeight: 2085,
    powerType: "插混",
  },
  {
    modelName: "比亚迪海豹06",
    brand: "比亚迪",
    segment: "A级",
    launchYear: 2022,
    curbWeight: 1920,
    powerType: "纯电",
  },
  {
    modelName: "特斯拉Model Y Performance",
    brand: "特斯拉",
    segment: "中型SUV",
    launchYear: 2022,
    curbWeight: 2030,
    powerType: "纯电",
  },
  {
    modelName: "小鹏G9",
    brand: "小鹏",
    segment: "中大型SUV",
    launchYear: 2022,
    curbWeight: 2190,
    powerType: "纯电",
  },
  {
    modelName: "理想L9",
    brand: "理想",
    segment: "大型SUV",
    launchYear: 2022,
    curbWeight: 2540,
    powerType: "增程",
  },
  {
    modelName: "理想L8",
    brand: "理想",
    segment: "中大型SUV",
    launchYear: 2022,
    curbWeight: 2480,
    powerType: "增程",
  },
  {
    modelName: "蔚来ES7",
    brand: "蔚来",
    segment: "中大型SUV",
    launchYear: 2022,
    curbWeight: 2400,
    powerType: "纯电",
  },
  {
    modelName: "蔚来ET5",
    brand: "蔚来",
    segment: "B级",
    launchYear: 2022,
    curbWeight: 2120,
    powerType: "纯电",
  },
  {
    modelName: "极氪009",
    brand: "极氪",
    segment: "大型MPV",
    launchYear: 2022,
    curbWeight: 2830,
    powerType: "纯电",
  },
  {
    modelName: "奔驰EQS",
    brand: "奔驰",
    segment: "D级",
    launchYear: 2022,
    curbWeight: 2655,
    powerType: "纯电",
  },
  {
    modelName: "宝马iX",
    brand: "宝马",
    segment: "中大型SUV",
    launchYear: 2022,
    curbWeight: 2585,
    powerType: "纯电",
  },
  {
    modelName: "广汽Aion LX Plus",
    brand: "广汽埃安",
    segment: "中型SUV",
    launchYear: 2022,
    curbWeight: 2070,
    powerType: "纯电",
  },
  {
    modelName: "哪吒S",
    brand: "哪吒",
    segment: "B级",
    launchYear: 2022,
    curbWeight: 1990,
    powerType: "纯电",
  },
  {
    modelName: "零跑C11",
    brand: "零跑",
    segment: "中型SUV",
    launchYear: 2022,
    curbWeight: 1995,
    powerType: "纯电",
  },
  {
    modelName: "长城欧拉芭蕾猫",
    brand: "欧拉",
    segment: "A0级",
    launchYear: 2022,
    curbWeight: 1685,
    powerType: "纯电",
  },
  {
    modelName: "比亚迪仰望U8",
    brand: "仰望",
    segment: "大型SUV",
    launchYear: 2023,
    curbWeight: 3460,
    powerType: "插混",
  },
  {
    modelName: "比亚迪海鸥",
    brand: "比亚迪",
    segment: "A00级",
    launchYear: 2023,
    curbWeight: 1160,
    powerType: "纯电",
  },
  {
    modelName: "比亚迪腾势D9 DM-i",
    brand: "腾势",
    segment: "中大型MPV",
    launchYear: 2023,
    curbWeight: 2315,
    powerType: "插混",
  },
  {
    modelName: "比亚迪腾势D9 EV",
    brand: "腾势",
    segment: "中大型MPV",
    launchYear: 2023,
    curbWeight: 2680,
    powerType: "纯电",
  },
  {
    modelName: "比亚迪宋L",
    brand: "比亚迪",
    segment: "中型SUV",
    launchYear: 2023,
    curbWeight: 1955,
    powerType: "纯电",
  },
  {
    modelName: "华为问界M7",
    brand: "华为AITO",
    segment: "中大型SUV",
    launchYear: 2023,
    curbWeight: 2450,
    powerType: "增程",
  },
  {
    modelName: "华为问界M9",
    brand: "华为AITO",
    segment: "大型SUV",
    launchYear: 2023,
    curbWeight: 2680,
    powerType: "增程",
  },
  {
    modelName: "理想L7",
    brand: "理想",
    segment: "中大型SUV",
    launchYear: 2023,
    curbWeight: 2415,
    powerType: "增程",
  },
  {
    modelName: "小鹏G6",
    brand: "小鹏",
    segment: "中型SUV",
    launchYear: 2023,
    curbWeight: 1905,
    powerType: "纯电",
  },
  {
    modelName: "小鹏X9",
    brand: "小鹏",
    segment: "中大型MPV",
    launchYear: 2023,
    curbWeight: 2490,
    powerType: "纯电",
  },
  {
    modelName: "蔚来ES6 2023款",
    brand: "蔚来",
    segment: "中型SUV",
    launchYear: 2023,
    curbWeight: 2255,
    powerType: "纯电",
  },
  {
    modelName: "蔚来EC7",
    brand: "蔚来",
    segment: "中大型SUV",
    launchYear: 2023,
    curbWeight: 2385,
    powerType: "纯电",
  },
  {
    modelName: "极氪X",
    brand: "极氪",
    segment: "紧凑SUV",
    launchYear: 2023,
    curbWeight: 1845,
    powerType: "纯电",
  },
  {
    modelName: "极氪001 FR",
    brand: "极氪",
    segment: "B级",
    launchYear: 2023,
    curbWeight: 2345,
    powerType: "纯电",
  },
  {
    modelName: "高合HiPhi Z",
    brand: "高合",
    segment: "C级",
    launchYear: 2023,
    curbWeight: 2539,
    powerType: "纯电",
  },
  {
    modelName: "广汽Aion Hyper SSR",
    brand: "广汽埃安",
    segment: "跑车",
    launchYear: 2023,
    curbWeight: 1930,
    powerType: "纯电",
  },
  {
    modelName: "广汽昊铂GT",
    brand: "昊铂",
    segment: "A级",
    launchYear: 2023,
    curbWeight: 1890,
    powerType: "纯电",
  },
  {
    modelName: "零跑C01",
    brand: "零跑",
    segment: "C级",
    launchYear: 2023,
    curbWeight: 1995,
    powerType: "纯电",
  },
  {
    modelName: "哪吒GT",
    brand: "哪吒",
    segment: "跑车",
    launchYear: 2023,
    curbWeight: 1820,
    powerType: "纯电",
  },
  {
    modelName: "深蓝SL03 增程版",
    brand: "深蓝",
    segment: "A级",
    launchYear: 2023,
    curbWeight: 1750,
    powerType: "增程",
  },
  {
    modelName: "深蓝S7 增程版",
    brand: "深蓝",
    segment: "中型SUV",
    launchYear: 2023,
    curbWeight: 1990,
    powerType: "增程",
  },
  {
    modelName: "岚图追光",
    brand: "岚图",
    segment: "C级",
    launchYear: 2023,
    curbWeight: 2180,
    powerType: "纯电",
  },
  {
    modelName: "阿维塔11",
    brand: "阿维塔",
    segment: "中型SUV",
    launchYear: 2023,
    curbWeight: 2220,
    powerType: "纯电",
  },
  {
    modelName: "智己LS7",
    brand: "智己",
    segment: "中大型SUV",
    launchYear: 2023,
    curbWeight: 2405,
    powerType: "纯电",
  },
  {
    modelName: "飞凡F7",
    brand: "飞凡",
    segment: "C级",
    launchYear: 2023,
    curbWeight: 2060,
    powerType: "纯电",
  },
  {
    modelName: "特斯拉Cybertruck",
    brand: "特斯拉",
    segment: "皮卡",
    launchYear: 2023,
    curbWeight: 3084,
    powerType: "纯电",
  },
  {
    modelName: "方程豹豹5",
    brand: "方程豹",
    segment: "中大型SUV",
    launchYear: 2023,
    curbWeight: 2800,
    powerType: "插混",
  },
  {
    modelName: "坦克500 Hi4-T",
    brand: "坦克",
    segment: "中大型SUV",
    launchYear: 2023,
    curbWeight: 2890,
    powerType: "插混",
  },
  {
    modelName: "魏牌蓝山DHT-PHEV",
    brand: "魏牌",
    segment: "中大型SUV",
    launchYear: 2023,
    curbWeight: 2660,
    powerType: "插混",
  },
  {
    modelName: "比亚迪秦L DM-i",
    brand: "比亚迪",
    segment: "A级",
    launchYear: 2024,
    curbWeight: 1620,
    powerType: "插混",
  },
  {
    modelName: "比亚迪汉L",
    brand: "比亚迪",
    segment: "C级",
    launchYear: 2024,
    curbWeight: 2130,
    powerType: "纯电",
  },
  {
    modelName: "比亚迪唐L",
    brand: "比亚迪",
    segment: "中大型SUV",
    launchYear: 2024,
    curbWeight: 2430,
    powerType: "纯电",
  },
  {
    modelName: "比亚迪海狮07 EV",
    brand: "比亚迪",
    segment: "中型SUV",
    launchYear: 2024,
    curbWeight: 2050,
    powerType: "纯电",
  },
  {
    modelName: "比亚迪夏",
    brand: "比亚迪",
    segment: "中大型MPV",
    launchYear: 2024,
    curbWeight: 2275,
    powerType: "插混",
  },
  {
    modelName: "仰望U7",
    brand: "仰望",
    segment: "D级",
    launchYear: 2024,
    curbWeight: 2775,
    powerType: "纯电",
  },
  {
    modelName: "仰望U9",
    brand: "仰望",
    segment: "跑车",
    launchYear: 2024,
    curbWeight: 2190,
    powerType: "纯电",
  },
  {
    modelName: "华为智界R7",
    brand: "华为智界",
    segment: "中型SUV",
    launchYear: 2024,
    curbWeight: 2160,
    powerType: "纯电",
  },
  {
    modelName: "华为智界S7 Max",
    brand: "华为智界",
    segment: "C级",
    launchYear: 2024,
    curbWeight: 2120,
    powerType: "纯电",
  },
  {
    modelName: "华为问界M8",
    brand: "华为AITO",
    segment: "中大型SUV",
    launchYear: 2024,
    curbWeight: 2485,
    powerType: "增程",
  },
  {
    modelName: "理想MEGA",
    brand: "理想",
    segment: "大型MPV",
    launchYear: 2024,
    curbWeight: 2785,
    powerType: "纯电",
  },
  {
    modelName: "理想L6",
    brand: "理想",
    segment: "中型SUV",
    launchYear: 2024,
    curbWeight: 2290,
    powerType: "增程",
  },
  {
    modelName: "小鹏G9i",
    brand: "小鹏",
    segment: "中大型SUV",
    launchYear: 2024,
    curbWeight: 2210,
    powerType: "纯电",
  },
  {
    modelName: "蔚来ES6 2024款",
    brand: "蔚来",
    segment: "中型SUV",
    launchYear: 2024,
    curbWeight: 2270,
    powerType: "纯电",
  },
  {
    modelName: "蔚来ET5T",
    brand: "蔚来",
    segment: "B级",
    launchYear: 2024,
    curbWeight: 2140,
    powerType: "纯电",
  },
  {
    modelName: "蔚来萤火虫",
    brand: "蔚来",
    segment: "A级",
    launchYear: 2024,
    curbWeight: 1820,
    powerType: "纯电",
  },
  {
    modelName: "极氪007",
    brand: "极氪",
    segment: "B级",
    launchYear: 2024,
    curbWeight: 1970,
    powerType: "纯电",
  },
  {
    modelName: "极氪MIX",
    brand: "极氪",
    segment: "大型MPV",
    launchYear: 2024,
    curbWeight: 2600,
    powerType: "纯电",
  },
  {
    modelName: "小米SU7",
    brand: "小米",
    segment: "B级",
    launchYear: 2024,
    curbWeight: 1980,
    powerType: "纯电",
  },
  {
    modelName: "小米SU7 Max",
    brand: "小米",
    segment: "B级",
    launchYear: 2024,
    curbWeight: 2040,
    powerType: "纯电",
  },
  {
    modelName: "智己L6",
    brand: "智己",
    segment: "B级",
    launchYear: 2024,
    curbWeight: 2030,
    powerType: "纯电",
  },
  {
    modelName: "阿维塔12",
    brand: "阿维塔",
    segment: "C级",
    launchYear: 2024,
    curbWeight: 2225,
    powerType: "纯电",
  },
  {
    modelName: "腾势N9",
    brand: "腾势",
    segment: "大型SUV",
    launchYear: 2024,
    curbWeight: 2670,
    powerType: "插混",
  },
  {
    modelName: "方程豹豹7",
    brand: "方程豹",
    segment: "中大型SUV",
    launchYear: 2024,
    curbWeight: 2850,
    powerType: "插混",
  },
  {
    modelName: "方程豹豹8",
    brand: "方程豹",
    segment: "大型SUV",
    launchYear: 2024,
    curbWeight: 3100,
    powerType: "插混",
  },
  {
    modelName: "坦克700 Hi4-T",
    brand: "坦克",
    segment: "中大型SUV",
    launchYear: 2024,
    curbWeight: 3080,
    powerType: "插混",
  },
  {
    modelName: "东风猛士917",
    brand: "东风猛士",
    segment: "大型SUV",
    launchYear: 2024,
    curbWeight: 3215,
    powerType: "纯电",
  },
  {
    modelName: "特斯拉Model 3 Highland",
    brand: "特斯拉",
    segment: "B级",
    launchYear: 2024,
    curbWeight: 1770,
    powerType: "纯电",
  },
  {
    modelName: "特斯拉Model Y 2024款",
    brand: "特斯拉",
    segment: "中型SUV",
    launchYear: 2024,
    curbWeight: 1997,
    powerType: "纯电",
  },
  {
    modelName: "比亚迪汉EV 2025款",
    brand: "比亚迪",
    segment: "C级",
    launchYear: 2025,
    curbWeight: 2210,
    powerType: "纯电",
  },
  {
    modelName: "比亚迪唐EV 2025款",
    brand: "比亚迪",
    segment: "中型SUV",
    launchYear: 2025,
    curbWeight: 2490,
    powerType: "纯电",
  },
  {
    modelName: "比亚迪明",
    brand: "比亚迪",
    segment: "大型SUV",
    launchYear: 2025,
    curbWeight: 2980,
    powerType: "插混",
  },
  {
    modelName: "华为问界M10",
    brand: "华为AITO",
    segment: "大型SUV",
    launchYear: 2025,
    curbWeight: 2850,
    powerType: "增程",
  },
  {
    modelName: "理想I8",
    brand: "理想",
    segment: "大型SUV",
    launchYear: 2025,
    curbWeight: 2680,
    powerType: "纯电",
  },
  {
    modelName: "小鹏G7i",
    brand: "小鹏",
    segment: "中型SUV",
    launchYear: 2025,
    curbWeight: 1980,
    powerType: "纯电",
  },
  {
    modelName: "蔚来ES9",
    brand: "蔚来",
    segment: "大型SUV",
    launchYear: 2025,
    curbWeight: 2520,
    powerType: "纯电",
  },
  {
    modelName: "极氪001 2025款",
    brand: "极氪",
    segment: "B级",
    launchYear: 2025,
    curbWeight: 2280,
    powerType: "纯电",
  },
  {
    modelName: "小米SU7 Ultra",
    brand: "小米",
    segment: "B级",
    launchYear: 2025,
    curbWeight: 2160,
    powerType: "纯电",
  },
  {
    modelName: "小米YU7",
    brand: "小米",
    segment: "中型SUV",
    launchYear: 2025,
    curbWeight: 2450,
    powerType: "纯电",
  },
  {
    modelName: "智己LS9",
    brand: "智己",
    segment: "大型SUV",
    launchYear: 2025,
    curbWeight: 2750,
    powerType: "纯电",
  },
  {
    modelName: "腾势Z9 GT",
    brand: "腾势",
    segment: "C级",
    launchYear: 2025,
    curbWeight: 2380,
    powerType: "插混",
  },
  {
    modelName: "方程豹豹9",
    brand: "方程豹",
    segment: "大型SUV",
    launchYear: 2025,
    curbWeight: 3300,
    powerType: "插混",
  },
  {
    modelName: "仰望U6",
    brand: "仰望",
    segment: "C级",
    launchYear: 2025,
    curbWeight: 2290,
    powerType: "纯电",
  },
  {
    modelName: "特斯拉Model Q",
    brand: "特斯拉",
    segment: "A级",
    launchYear: 2025,
    curbWeight: 1720,
    powerType: "纯电",
  },
];

const fuelReferenceData: Omit<FuelVehicleReference, "id" | "createdAt">[] = [
  {
    segment: "A00级",
    segmentName: "微型轿车",
    fuelAvgWeight: 900,
    typicalModels: "五菱宏光MINI、长安奔奔、奇瑞QQ",
    dataSource: "2023年乘用车市场整备质量统计报告",
  },
  {
    segment: "A0级",
    segmentName: "小型轿车",
    fuelAvgWeight: 1150,
    typicalModels: "本田飞度、丰田致炫、大众POLO",
    dataSource: "2023年乘用车市场整备质量统计报告",
  },
  {
    segment: "A级",
    segmentName: "紧凑型轿车",
    fuelAvgWeight: 1350,
    typicalModels: "丰田卡罗拉、大众朗逸、本田思域",
    dataSource: "2023年乘用车市场整备质量统计报告",
  },
  {
    segment: "B级",
    segmentName: "中型轿车",
    fuelAvgWeight: 1550,
    typicalModels: "丰田凯美瑞、本田雅阁、大众迈腾",
    dataSource: "2023年乘用车市场整备质量统计报告",
  },
  {
    segment: "C级",
    segmentName: "中大型轿车",
    fuelAvgWeight: 1750,
    typicalModels: "宝马5系、奔驰E级、奥迪A6L",
    dataSource: "2023年乘用车市场整备质量统计报告",
  },
  {
    segment: "D级",
    segmentName: "大型轿车",
    fuelAvgWeight: 1950,
    typicalModels: "宝马7系、奔驰S级、奥迪A8L",
    dataSource: "2023年乘用车市场整备质量统计报告",
  },
  {
    segment: "紧凑SUV",
    segmentName: "紧凑型SUV",
    fuelAvgWeight: 1550,
    typicalModels: "本田CR-V、丰田RAV4、大众途观L",
    dataSource: "2023年乘用车市场整备质量统计报告",
  },
  {
    segment: "中型SUV",
    segmentName: "中型SUV",
    fuelAvgWeight: 1800,
    typicalModels: "丰田汉兰达、大众途昂、别克昂科威",
    dataSource: "2023年乘用车市场整备质量统计报告",
  },
  {
    segment: "中大型SUV",
    segmentName: "中大型SUV",
    fuelAvgWeight: 2100,
    typicalModels: "宝马X5、奔驰GLE、奥迪Q7",
    dataSource: "2023年乘用车市场整备质量统计报告",
  },
  {
    segment: "大型SUV",
    segmentName: "大型SUV",
    fuelAvgWeight: 2400,
    typicalModels: "林肯领航员、凯迪拉克凯雷德、路虎揽胜",
    dataSource: "2023年乘用车市场整备质量统计报告",
  },
  {
    segment: "中型MPV",
    segmentName: "中型MPV",
    fuelAvgWeight: 1750,
    typicalModels: "别克GL8、本田奥德赛、传祺M8",
    dataSource: "2023年乘用车市场整备质量统计报告",
  },
  {
    segment: "中大型MPV",
    segmentName: "中大型MPV",
    fuelAvgWeight: 2000,
    typicalModels: "丰田塞纳、奔驰V级、大众迈特威",
    dataSource: "2023年乘用车市场整备质量统计报告",
  },
  {
    segment: "大型MPV",
    segmentName: "大型MPV",
    fuelAvgWeight: 2250,
    typicalModels: "雷克萨斯LM、丰田Granvia",
    dataSource: "2023年乘用车市场整备质量统计报告",
  },
  {
    segment: "跑车",
    segmentName: "跑车",
    fuelAvgWeight: 1600,
    typicalModels: "保时捷911、宝马M4、奔驰AMG GT",
    dataSource: "2023年乘用车市场整备质量统计报告",
  },
  {
    segment: "皮卡",
    segmentName: "皮卡",
    fuelAvgWeight: 2100,
    typicalModels: "福特F-150、丰田坦途、长城炮",
    dataSource: "2023年乘用车市场整备质量统计报告",
  },
];

function main() {
  console.log(`🚀 开始初始化数据...`);
  console.log(`📊 准备插入 ${seedData.length} 条车辆记录`);

  const existingCount = vehicleRepository.count();
  if (existingCount > 0) {
    console.log(`⚠️  数据库已存在 ${existingCount} 条记录，将先清空...`);
    vehicleRepository.deleteAll();
  }

  vehicleRepository.bulkCreate(seedData);

  const finalCount = vehicleRepository.count();
  console.log(`✅ 数据初始化完成！共插入 ${finalCount} 条记录`);
  console.log(``);

  const brands = vehicleRepository.getAllBrands();
  console.log(`🏷️  共 ${brands.length} 个品牌: ${brands.join("、")}`);
  console.log(``);

  const segments = vehicleRepository.getAllSegments();
  console.log(`📐 共 ${segments.length} 个细分级别: ${segments.join("、")}`);
  console.log(``);

  const yearlyData = vehicleRepository.getYearlyAverageWeights();
  console.log(`📈 各年度平均整备质量:`);
  for (const d of yearlyData) {
    console.log(
      `   ${d.year}年: ${d.avgWeight.toFixed(1)} kg (${d.count} 款车型)`,
    );
  }

  const minYear = vehicleRepository.getMinYear();
  const maxYear = vehicleRepository.getMaxYear();
  if (minYear && maxYear) {
    const firstYear = vehicleRepository.getAverageWeightByYear(minYear);
    const lastYear = vehicleRepository.getAverageWeightByYear(maxYear);
    if (firstYear && lastYear) {
      const increase = lastYear.avgWeight - firstYear.avgWeight;
      const increasePercent = ((increase / firstYear.avgWeight) * 100).toFixed(
        1,
      );
      console.log(``);
      console.log(`📊 ${minYear}年 → ${maxYear}年 增重对比:`);
      console.log(
        `   基准年(${minYear}): ${firstYear.avgWeight.toFixed(1)} kg`,
      );
      console.log(`   目标年(${maxYear}): ${lastYear.avgWeight.toFixed(1)} kg`);
      console.log(`   增重: +${increase.toFixed(1)} kg (+${increasePercent}%)`);
    }
  }

  const abnormal = vehicleRepository.getVehiclesHeavierThan(2500);
  console.log(``);
  console.log(
    `⚠️  超过 2500kg(小型卡车标准) 的异常车型: ${abnormal.length} 款`,
  );
  for (const v of abnormal.slice(0, 5)) {
    console.log(
      `   ${v.brand} ${v.modelName} (${v.launchYear}, ${v.segment}): ${v.curbWeight} kg`,
    );
  }
  if (abnormal.length > 5) {
    console.log(`   ... 还有 ${abnormal.length - 5} 款`);
  }

  console.log(``);
  console.log(`🏆 品牌增重排名 (按百分比):`);
  const brandRanking = vehicleRepository.getBrandsWithMultipleYears();
  for (const b of brandRanking.slice(0, 5)) {
    const first = vehicleRepository.getAverageWeightByYear(b.minYear, {
      brand: b.brand,
    });
    const last = vehicleRepository.getAverageWeightByYear(b.maxYear, {
      brand: b.brand,
    });
    if (first && last) {
      const increase = last.avgWeight - first.avgWeight;
      const percent = ((increase / first.avgWeight) * 100).toFixed(1);
      console.log(
        `   ${b.brand}: +${increase.toFixed(1)} kg (+${percent}%)  (${b.minYear}→${b.maxYear})`,
      );
    }
  }

  console.log(``);
  console.log(`⛽ 初始化燃油车参照数据...`);
  const existingFuelCount = vehicleRepository.countFuelReferences();
  if (existingFuelCount > 0) {
    console.log(
      `⚠️  数据库已存在 ${existingFuelCount} 条燃油车参照数据，将先清空...`,
    );
    vehicleRepository.deleteAllFuelReferences();
  }
  vehicleRepository.bulkCreateFuelReferences(fuelReferenceData);
  const finalFuelCount = vehicleRepository.countFuelReferences();
  console.log(`✅ 燃油车参照数据初始化完成！共插入 ${finalFuelCount} 条记录`);
  console.log(``);
  console.log(`📋 燃油车参照数据概览:`);
  const fuelRefs = vehicleRepository.findAllFuelReferences();
  for (const ref of fuelRefs) {
    console.log(
      `   ${ref.segmentName}(${ref.segment}): ${ref.fuelAvgWeight} kg`,
    );
  }

  console.log(``);
  console.log(`🎉 数据初始化完成！`);
}

main();
