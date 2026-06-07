import fs from 'fs';
import path from 'path';
import { vehicleRepository } from './repositories/vehicleRepository';
import { PowerType } from './types';

const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

interface SeedVehicle {
  modelName: string;
  launchYear: number;
  curbWeight: number;
  powerType: PowerType;
}

const seedData: SeedVehicle[] = [
  { modelName: '北汽新能源EC系列', launchYear: 2018, curbWeight: 1085, powerType: '纯电' },
  { modelName: '奇瑞eQ1', launchYear: 2018, curbWeight: 995, powerType: '纯电' },
  { modelName: '江淮iEV6E', launchYear: 2018, curbWeight: 1185, powerType: '纯电' },
  { modelName: '比亚迪e5', launchYear: 2018, curbWeight: 1600, powerType: '纯电' },
  { modelName: '帝豪EV450', launchYear: 2018, curbWeight: 1565, powerType: '纯电' },
  { modelName: '荣威Ei5', launchYear: 2018, curbWeight: 1555, powerType: '纯电' },
  { modelName: '广汽传祺GE3', launchYear: 2018, curbWeight: 1548, powerType: '纯电' },
  { modelName: '蔚来ES8', launchYear: 2018, curbWeight: 2460, powerType: '纯电' },
  { modelName: '腾势500', launchYear: 2018, curbWeight: 2090, powerType: '纯电' },
  { modelName: '比亚迪唐DM', launchYear: 2018, curbWeight: 2390, powerType: '插混' },
  { modelName: '荣威eRX5', launchYear: 2018, curbWeight: 1830, powerType: '插混' },
  { modelName: '吉利博瑞GE PHEV', launchYear: 2018, curbWeight: 1790, powerType: '插混' },
  { modelName: '宝马X1 xDrive25Le', launchYear: 2018, curbWeight: 1820, powerType: '插混' },
  { modelName: '理想智造ONE', launchYear: 2019, curbWeight: 2300, powerType: '增程' },
  { modelName: '比亚迪元EV', launchYear: 2019, curbWeight: 1495, powerType: '纯电' },
  { modelName: '哪吒N01', launchYear: 2019, curbWeight: 1150, powerType: '纯电' },
  { modelName: '欧拉R1', launchYear: 2019, curbWeight: 990, powerType: '纯电' },
  { modelName: '小鹏G3', launchYear: 2019, curbWeight: 1595, powerType: '纯电' },
  { modelName: '威马EX5', launchYear: 2019, curbWeight: 1637, powerType: '纯电' },
  { modelName: '几何A', launchYear: 2019, curbWeight: 1650, powerType: '纯电' },
  { modelName: '广汽Aion S', launchYear: 2019, curbWeight: 1610, powerType: '纯电' },
  { modelName: '特斯拉Model 3(进口)', launchYear: 2019, curbWeight: 1730, powerType: '纯电' },
  { modelName: '蔚来ES6', launchYear: 2019, curbWeight: 2200, powerType: '纯电' },
  { modelName: '比亚迪宋Pro DM', launchYear: 2019, curbWeight: 1860, powerType: '插混' },
  { modelName: '上汽大通EUNIQ 5 PHEV', launchYear: 2019, curbWeight: 1880, powerType: '插混' },
  { modelName: '帕萨特PHEV', launchYear: 2019, curbWeight: 1780, powerType: '插混' },
  { modelName: '比亚迪汉EV', launchYear: 2020, curbWeight: 2170, powerType: '纯电' },
  { modelName: '小鹏P7', launchYear: 2020, curbWeight: 1910, powerType: '纯电' },
  { modelName: '宏光MINI EV', launchYear: 2020, curbWeight: 705, powerType: '纯电' },
  { modelName: '比亚迪唐EV', launchYear: 2020, curbWeight: 2295, powerType: '纯电' },
  { modelName: '荣威ER6', launchYear: 2020, curbWeight: 1630, powerType: '纯电' },
  { modelName: '广汽Aion V', launchYear: 2020, curbWeight: 1725, powerType: '纯电' },
  { modelName: '特斯拉Model 3(国产)', launchYear: 2020, curbWeight: 1745, powerType: '纯电' },
  { modelName: '蔚来EC6', launchYear: 2020, curbWeight: 2240, powerType: '纯电' },
  { modelName: '高合HiPhi X', launchYear: 2020, curbWeight: 2480, powerType: '纯电' },
  { modelName: '比亚迪宋PLUS DM', launchYear: 2020, curbWeight: 1820, powerType: '插混' },
  { modelName: '理想ONE 2020款', launchYear: 2020, curbWeight: 2320, powerType: '增程' },
  { modelName: '赛力斯SF5', launchYear: 2020, curbWeight: 2230, powerType: '增程' },
  { modelName: '比亚迪秦PLUS DM-i', launchYear: 2021, curbWeight: 1500, powerType: '插混' },
  { modelName: '比亚迪宋PLUS DM-i', launchYear: 2021, curbWeight: 1825, powerType: '插混' },
  { modelName: '比亚迪唐DM-i', launchYear: 2021, curbWeight: 2140, powerType: '插混' },
  { modelName: '特斯拉Model Y', launchYear: 2021, curbWeight: 1995, powerType: '纯电' },
  { modelName: '极氪001', launchYear: 2021, curbWeight: 2228, powerType: '纯电' },
  { modelName: '大众ID.4 X', launchYear: 2021, curbWeight: 2052, powerType: '纯电' },
  { modelName: '大众ID.6 CROZZ', launchYear: 2021, curbWeight: 2280, powerType: '纯电' },
  { modelName: '小鹏P5', launchYear: 2021, curbWeight: 1740, powerType: '纯电' },
  { modelName: '蔚来ET7', launchYear: 2021, curbWeight: 2385, powerType: '纯电' },
  { modelName: '广汽Aion LX', launchYear: 2021, curbWeight: 1900, powerType: '纯电' },
  { modelName: '欧拉好猫', launchYear: 2021, curbWeight: 1510, powerType: '纯电' },
  { modelName: '零跑T03', launchYear: 2021, curbWeight: 1120, powerType: '纯电' },
  { modelName: '哪吒U Pro', launchYear: 2021, curbWeight: 1665, powerType: '纯电' },
  { modelName: '岚图FREE 增程版', launchYear: 2021, curbWeight: 2240, powerType: '增程' },
  { modelName: '华为问界M5', launchYear: 2022, curbWeight: 2220, powerType: '增程' },
  { modelName: '比亚迪海豹', launchYear: 2022, curbWeight: 1885, powerType: '纯电' },
  { modelName: '比亚迪护卫舰07 DM-i', launchYear: 2022, curbWeight: 2085, powerType: '插混' },
  { modelName: '比亚迪海豹06', launchYear: 2022, curbWeight: 1920, powerType: '纯电' },
  { modelName: '特斯拉Model Y Performance', launchYear: 2022, curbWeight: 2030, powerType: '纯电' },
  { modelName: '小鹏G9', launchYear: 2022, curbWeight: 2190, powerType: '纯电' },
  { modelName: '理想L9', launchYear: 2022, curbWeight: 2540, powerType: '增程' },
  { modelName: '理想L8', launchYear: 2022, curbWeight: 2480, powerType: '增程' },
  { modelName: '蔚来ES7', launchYear: 2022, curbWeight: 2400, powerType: '纯电' },
  { modelName: '蔚来ET5', launchYear: 2022, curbWeight: 2120, powerType: '纯电' },
  { modelName: '极氪009', launchYear: 2022, curbWeight: 2830, powerType: '纯电' },
  { modelName: '奔驰EQS', launchYear: 2022, curbWeight: 2655, powerType: '纯电' },
  { modelName: '宝马iX', launchYear: 2022, curbWeight: 2585, powerType: '纯电' },
  { modelName: '广汽Aion LX Plus', launchYear: 2022, curbWeight: 2070, powerType: '纯电' },
  { modelName: '哪吒S', launchYear: 2022, curbWeight: 1990, powerType: '纯电' },
  { modelName: '零跑C11', launchYear: 2022, curbWeight: 1995, powerType: '纯电' },
  { modelName: '长城欧拉芭蕾猫', launchYear: 2022, curbWeight: 1685, powerType: '纯电' },
  { modelName: '比亚迪仰望U8', launchYear: 2023, curbWeight: 3460, powerType: '插混' },
  { modelName: '比亚迪海鸥', launchYear: 2023, curbWeight: 1160, powerType: '纯电' },
  { modelName: '比亚迪腾势D9 DM-i', launchYear: 2023, curbWeight: 2315, powerType: '插混' },
  { modelName: '比亚迪腾势D9 EV', launchYear: 2023, curbWeight: 2680, powerType: '纯电' },
  { modelName: '比亚迪宋L', launchYear: 2023, curbWeight: 1955, powerType: '纯电' },
  { modelName: '华为问界M7', launchYear: 2023, curbWeight: 2450, powerType: '增程' },
  { modelName: '华为问界M9', launchYear: 2023, curbWeight: 2680, powerType: '增程' },
  { modelName: '理想L7', launchYear: 2023, curbWeight: 2415, powerType: '增程' },
  { modelName: '小鹏G6', launchYear: 2023, curbWeight: 1905, powerType: '纯电' },
  { modelName: '小鹏X9', launchYear: 2023, curbWeight: 2490, powerType: '纯电' },
  { modelName: '蔚来ES6 2023款', launchYear: 2023, curbWeight: 2255, powerType: '纯电' },
  { modelName: '蔚来EC7', launchYear: 2023, curbWeight: 2385, powerType: '纯电' },
  { modelName: '极氪X', launchYear: 2023, curbWeight: 1845, powerType: '纯电' },
  { modelName: '极氪001 FR', launchYear: 2023, curbWeight: 2345, powerType: '纯电' },
  { modelName: '高合HiPhi Z', launchYear: 2023, curbWeight: 2539, powerType: '纯电' },
  { modelName: '广汽Aion Hyper SSR', launchYear: 2023, curbWeight: 1930, powerType: '纯电' },
  { modelName: '广汽昊铂GT', launchYear: 2023, curbWeight: 1890, powerType: '纯电' },
  { modelName: '零跑C01', launchYear: 2023, curbWeight: 1995, powerType: '纯电' },
  { modelName: '哪吒GT', launchYear: 2023, curbWeight: 1820, powerType: '纯电' },
  { modelName: '深蓝SL03 增程版', launchYear: 2023, curbWeight: 1750, powerType: '增程' },
  { modelName: '深蓝S7 增程版', launchYear: 2023, curbWeight: 1990, powerType: '增程' },
  { modelName: '岚图追光', launchYear: 2023, curbWeight: 2180, powerType: '纯电' },
  { modelName: '阿维塔11', launchYear: 2023, curbWeight: 2220, powerType: '纯电' },
  { modelName: '智己LS7', launchYear: 2023, curbWeight: 2405, powerType: '纯电' },
  { modelName: '飞凡F7', launchYear: 2023, curbWeight: 2060, powerType: '纯电' },
  { modelName: '特斯拉Cybertruck', launchYear: 2023, curbWeight: 3084, powerType: '纯电' },
  { modelName: '方程豹豹5', launchYear: 2023, curbWeight: 2800, powerType: '插混' },
  { modelName: '坦克500 Hi4-T', launchYear: 2023, curbWeight: 2890, powerType: '插混' },
  { modelName: '魏牌蓝山DHT-PHEV', launchYear: 2023, curbWeight: 2660, powerType: '插混' },
  { modelName: '比亚迪秦L DM-i', launchYear: 2024, curbWeight: 1620, powerType: '插混' },
  { modelName: '比亚迪汉L', launchYear: 2024, curbWeight: 2130, powerType: '纯电' },
  { modelName: '比亚迪唐L', launchYear: 2024, curbWeight: 2430, powerType: '纯电' },
  { modelName: '比亚迪海狮07 EV', launchYear: 2024, curbWeight: 2050, powerType: '纯电' },
  { modelName: '比亚迪夏', launchYear: 2024, curbWeight: 2275, powerType: '插混' },
  { modelName: '仰望U7', launchYear: 2024, curbWeight: 2775, powerType: '纯电' },
  { modelName: '仰望U9', launchYear: 2024, curbWeight: 2190, powerType: '纯电' },
  { modelName: '华为智界R7', launchYear: 2024, curbWeight: 2160, powerType: '纯电' },
  { modelName: '华为智界S7 Max', launchYear: 2024, curbWeight: 2120, powerType: '纯电' },
  { modelName: '华为问界M8', launchYear: 2024, curbWeight: 2485, powerType: '增程' },
  { modelName: '理想MEGA', launchYear: 2024, curbWeight: 2785, powerType: '纯电' },
  { modelName: '理想L6', launchYear: 2024, curbWeight: 2290, powerType: '增程' },
  { modelName: '小鹏G9i', launchYear: 2024, curbWeight: 2210, powerType: '纯电' },
  { modelName: '蔚来ES6 2024款', launchYear: 2024, curbWeight: 2270, powerType: '纯电' },
  { modelName: '蔚来ET5T', launchYear: 2024, curbWeight: 2140, powerType: '纯电' },
  { modelName: '蔚来萤火虫', launchYear: 2024, curbWeight: 1820, powerType: '纯电' },
  { modelName: '极氪007', launchYear: 2024, curbWeight: 1970, powerType: '纯电' },
  { modelName: '极氪MIX', launchYear: 2024, curbWeight: 2600, powerType: '纯电' },
  { modelName: '小米SU7', launchYear: 2024, curbWeight: 1980, powerType: '纯电' },
  { modelName: '小米SU7 Max', launchYear: 2024, curbWeight: 2040, powerType: '纯电' },
  { modelName: '智己L6', launchYear: 2024, curbWeight: 2030, powerType: '纯电' },
  { modelName: '阿维塔12', launchYear: 2024, curbWeight: 2225, powerType: '纯电' },
  { modelName: '腾势N9', launchYear: 2024, curbWeight: 2670, powerType: '插混' },
  { modelName: '方程豹豹7', launchYear: 2024, curbWeight: 2850, powerType: '插混' },
  { modelName: '方程豹豹8', launchYear: 2024, curbWeight: 3100, powerType: '插混' },
  { modelName: '坦克700 Hi4-T', launchYear: 2024, curbWeight: 3080, powerType: '插混' },
  { modelName: '东风猛士917', launchYear: 2024, curbWeight: 3215, powerType: '纯电' },
  { modelName: '特斯拉Model 3 Highland', launchYear: 2024, curbWeight: 1770, powerType: '纯电' },
  { modelName: '特斯拉Model Y 2024款', launchYear: 2024, curbWeight: 1997, powerType: '纯电' },
  { modelName: '比亚迪汉EV 2025款', launchYear: 2025, curbWeight: 2210, powerType: '纯电' },
  { modelName: '比亚迪唐EV 2025款', launchYear: 2025, curbWeight: 2490, powerType: '纯电' },
  { modelName: '比亚迪明', launchYear: 2025, curbWeight: 2980, powerType: '插混' },
  { modelName: '华为问界M10', launchYear: 2025, curbWeight: 2850, powerType: '增程' },
  { modelName: '理想I8', launchYear: 2025, curbWeight: 2680, powerType: '纯电' },
  { modelName: '小鹏G7i', launchYear: 2025, curbWeight: 1980, powerType: '纯电' },
  { modelName: '蔚来ES9', launchYear: 2025, curbWeight: 2520, powerType: '纯电' },
  { modelName: '极氪001 2025款', launchYear: 2025, curbWeight: 2280, powerType: '纯电' },
  { modelName: '小米SU7 Ultra', launchYear: 2025, curbWeight: 2160, powerType: '纯电' },
  { modelName: '小米YU7', launchYear: 2025, curbWeight: 2450, powerType: '纯电' },
  { modelName: '智己LS9', launchYear: 2025, curbWeight: 2750, powerType: '纯电' },
  { modelName: '腾势Z9 GT', launchYear: 2025, curbWeight: 2380, powerType: '插混' },
  { modelName: '方程豹豹9', launchYear: 2025, curbWeight: 3300, powerType: '插混' },
  { modelName: '仰望U6', launchYear: 2025, curbWeight: 2290, powerType: '纯电' },
  { modelName: '特斯拉Model Q', launchYear: 2025, curbWeight: 1720, powerType: '纯电' },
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

  const yearlyData = vehicleRepository.getYearlyAverageWeights();
  console.log(`📈 各年度平均整备质量:`);
  for (const d of yearlyData) {
    console.log(`   ${d.year}年: ${d.avgWeight.toFixed(1)} kg (${d.count} 款车型)`);
  }

  const minYear = vehicleRepository.getMinYear();
  const maxYear = vehicleRepository.getMaxYear();
  if (minYear && maxYear) {
    const firstYear = vehicleRepository.getAverageWeightByYear(minYear);
    const lastYear = vehicleRepository.getAverageWeightByYear(maxYear);
    if (firstYear && lastYear) {
      const increase = lastYear.avgWeight - firstYear.avgWeight;
      const increasePercent = (increase / firstYear.avgWeight * 100).toFixed(1);
      console.log(``);
      console.log(`📊 ${minYear}年 → ${maxYear}年 增重对比:`);
      console.log(`   基准年(${minYear}): ${firstYear.avgWeight.toFixed(1)} kg`);
      console.log(`   目标年(${maxYear}): ${lastYear.avgWeight.toFixed(1)} kg`);
      console.log(`   增重: +${increase.toFixed(1)} kg (+${increasePercent}%)`);
    }
  }

  const abnormal = vehicleRepository.getVehiclesHeavierThan(2500);
  console.log(``);
  console.log(`⚠️  超过 2500kg(小型卡车标准) 的异常车型: ${abnormal.length} 款`);
  for (const v of abnormal.slice(0, 5)) {
    console.log(`   ${v.modelName} (${v.launchYear}): ${v.curbWeight} kg`);
  }
  if (abnormal.length > 5) {
    console.log(`   ... 还有 ${abnormal.length - 5} 款`);
  }

  console.log(``);
  console.log(`🎉 数据初始化完成！`);
}

main();
