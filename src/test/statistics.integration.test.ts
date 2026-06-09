import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { vehicleRepository } from "../repositories/vehicleRepository";
import { statisticsService } from "../services/statisticsService";
import { VehicleRecord, PowerType, Segment, WEIGHT_CLASS_RANGES } from "../types";

function createTestVehicle(
  overrides: Partial<Omit<VehicleRecord, "id" | "createdAt">> = {},
): Omit<VehicleRecord, "id" | "createdAt"> {
  return {
    modelName: "测试车型",
    brand: "测试品牌",
    segment: "A级",
    launchYear: 2023,
    curbWeight: 1500,
    powerType: "纯电",
    ...overrides,
  };
}

function createYearBatch(
  year: number,
  powerType: PowerType,
  weights: number[],
  brand: string = "测试品牌",
  segment: Segment = "A级",
): Array<Omit<VehicleRecord, "id" | "createdAt">> {
  return weights.map((weight, idx) =>
    createTestVehicle({
      modelName: `${year}-${powerType}-${idx}`,
      brand,
      segment,
      launchYear: year,
      curbWeight: weight,
      powerType,
    }),
  );
}

describe("上险增重统计 - 完整算账链集成测试", () => {
  beforeEach(() => {
    vehicleRepository.deleteAll();
  });

  afterEach(() => {
    vehicleRepository.deleteAll();
  });

  describe("核心算账链：灌数据 → 按年平均 → 逐年增长率 → 基准年对比 → 分档统计 → 动力形式分组", () => {
    it("整条链路计算结果与预设样本完全匹配", () => {
      // ========== 1. 灌一批车型记录 ==========
      // 2021年：纯电5辆 + 插混5辆 = 10辆（样本充足）
      // 纯电：1400, 1450, 1500, 1550, 1600 → 平均 1500
      // 插混：1700, 1750, 1800, 1850, 1900 → 平均 1800
      const year2021 = [
        ...createYearBatch(2021, "纯电", [1400, 1450, 1500, 1550, 1600]),
        ...createYearBatch(2021, "插混", [1700, 1750, 1800, 1850, 1900]),
      ];

      // 2022年：纯电5辆 + 插混5辆 = 10辆
      // 纯电：1450, 1500, 1550, 1600, 1650 → 平均 1550
      // 插混：1750, 1800, 1850, 1900, 1950 → 平均 1850
      const year2022 = [
        ...createYearBatch(2022, "纯电", [1450, 1500, 1550, 1600, 1650]),
        ...createYearBatch(2022, "插混", [1750, 1800, 1850, 1900, 1950]),
      ];

      // 2023年：纯电5辆 + 插混5辆 = 10辆
      // 纯电：1500, 1550, 1600, 1650, 1700 → 平均 1600
      // 插混：1800, 1850, 1900, 1950, 2000 → 平均 1900
      const year2023 = [
        ...createYearBatch(2023, "纯电", [1500, 1550, 1600, 1650, 1700]),
        ...createYearBatch(2023, "插混", [1800, 1850, 1900, 1950, 2000]),
      ];

      // 2024年：纯电1辆（用于边界测试，但主链用2021-2023）
      const year2024 = createYearBatch(2024, "纯电", [2000]);

      vehicleRepository.bulkCreate([...year2021, ...year2022, ...year2023, ...year2024]);
      expect(vehicleRepository.count()).toBe(31);

      // ========== 2. 按年压出平均整备质量 ==========
      const yearlyStats = statisticsService.getYearlyStats();
      expect(yearlyStats.length).toBe(4);

      // 2021年：(1500*5 + 1800*5) / 10 = 1650
      expect(yearlyStats[0].year).toBe(2021);
      expect(yearlyStats[0].vehicleCount).toBe(10);
      expect(yearlyStats[0].avgCurbWeight).toBeCloseTo(1650, 1);
      expect(yearlyStats[0].yearOverYearGrowth).toBeNull();
      expect(yearlyStats[0].growthKg).toBeNull();
      expect(yearlyStats[0].reliabilityNote).toBe("无对比基准年");

      // 2022年：(1550*5 + 1850*5) / 10 = 1700
      expect(yearlyStats[1].year).toBe(2022);
      expect(yearlyStats[1].vehicleCount).toBe(10);
      expect(yearlyStats[1].avgCurbWeight).toBeCloseTo(1700, 1);

      // 2023年：(1600*5 + 1900*5) / 10 = 1750
      expect(yearlyStats[2].year).toBe(2023);
      expect(yearlyStats[2].vehicleCount).toBe(10);
      expect(yearlyStats[2].avgCurbWeight).toBeCloseTo(1750, 1);

      // 2024年：只有1辆，样本不足
      expect(yearlyStats[3].year).toBe(2024);
      expect(yearlyStats[3].vehicleCount).toBe(1);
      expect(yearlyStats[3].avgCurbWeight).toBe(2000);

      // ========== 3. 算出逐年增长率 ==========
      // 2022同比2021：(1700-1650)/1650*100 = 3.03% → 3.0%，增长50kg
      expect(yearlyStats[1].yearOverYearGrowth).toBeCloseTo(3.0, 1);
      expect(yearlyStats[1].growthKg).toBeCloseTo(50.0, 1);
      expect(yearlyStats[1].isGrowthReliable).toBe(true);
      expect(yearlyStats[1].reliabilityNote).toBeUndefined();

      // 2023同比2022：(1750-1700)/1700*100 = 2.94% → 2.9%，增长50kg
      expect(yearlyStats[2].yearOverYearGrowth).toBeCloseTo(2.9, 1);
      expect(yearlyStats[2].growthKg).toBeCloseTo(50.0, 1);
      expect(yearlyStats[2].isGrowthReliable).toBe(true);

      // 2024同比2023：样本量不足（2024只有1辆）
      expect(yearlyStats[3].yearOverYearGrowth).toBeNull();
      expect(yearlyStats[3].growthKg).toBeNull();
      expect(yearlyStats[3].isGrowthReliable).toBe(false);
      expect(yearlyStats[3].reliabilityNote).toContain("当年样本量不足");

      // ========== 4. 跟基准年的涨幅 ==========
      const baseYearCompare = statisticsService.compareWithBaseYear(2021, 2023);
      expect(baseYearCompare).not.toBeNull();
      expect(baseYearCompare!.baseYear).toBe(2021);
      expect(baseYearCompare!.targetYear).toBe(2023);
      expect(baseYearCompare!.baseYearAvgWeight).toBeCloseTo(1650, 1);
      expect(baseYearCompare!.targetYearAvgWeight).toBeCloseTo(1750, 1);
      expect(baseYearCompare!.baseYearVehicleCount).toBe(10);
      expect(baseYearCompare!.targetYearVehicleCount).toBe(10);
      // (1750-1650)/1650*100 = 6.06% → 6.1%，增长100kg
      expect(baseYearCompare!.weightIncreaseKg).toBeCloseTo(100.0, 1);
      expect(baseYearCompare!.weightIncreasePercent).toBeCloseTo(6.1, 1);
      expect(baseYearCompare!.isReliable).toBe(true);
      expect(baseYearCompare!.reliabilityNote).toBeUndefined();

      // ========== 5. 落到轻中重分档 ==========
      const weightClassStats = statisticsService.getWeightClassStats();
      // 轻量: < 1600
      // 中等: >= 1600 且 < 2000
      // 偏重: >= 2000
      //
      // 2021纯电: 1400,1450,1500,1550(轻量), 1600(中等)
      // 2021插混: 1700,1750,1800,1850,1900(全部中等)
      // 2022纯电: 1450,1500,1550(轻量), 1600,1650(中等)
      // 2022插混: 1750,1800,1850,1900,1950(全部中等)
      // 2023纯电: 1500,1550(轻量), 1600,1650,1700(中等)
      // 2023插混: 1800,1850,1900,1950(中等), 2000(偏重)
      // 2024纯电: 2000(偏重)
      //
      // 轻量: 4+3+2 = 9辆
      // 中等: 1+5+2+5+3+4 = 20辆
      // 偏重: 1+1 = 2辆

      const lightClass = weightClassStats.find((s) => s.weightClass === "轻量")!;
      const mediumClass = weightClassStats.find((s) => s.weightClass === "中等")!;
      const heavyClass = weightClassStats.find((s) => s.weightClass === "偏重")!;

      expect(lightClass.vehicleCount).toBe(9);
      // 轻量平均: (1400+1450+1500+1550 + 1450+1500+1550 + 1500+1550) / 9
      // = (5900 + 4500 + 4600) / 9 = 15000 / 9 = 1666.666...
      // 等等，1400+1450=2850, +1500=4350, +1550=5900
      // 1450+1500=2950, +1550=4500
      // 1500+1550=3050
      // 总计: 5900 + 4500 + 3050 = 13450
      // 13450 / 9 = 1494.444...
      expect(lightClass.avgCurbWeight).toBeCloseTo(1494.4, 1);

      expect(mediumClass.vehicleCount).toBe(20);
      // 中等车总重量：
      // 2021: 1600 + (1700+1750+1800+1850+1900) = 1600 + 9000 = 10600
      // 2022: (1600+1650) + (1750+1800+1850+1900+1950) = 3250 + 9250 = 12500
      // 2023: (1600+1650+1700) + (1800+1850+1900+1950) = 4950 + 7500 = 12450
      // 总计: 10600 + 12500 + 12450 = 35550
      // 35550 / 20 = 1777.5
      expect(mediumClass.avgCurbWeight).toBeCloseTo(1777.5, 1);

      expect(heavyClass.vehicleCount).toBe(2);
      // 2023: 2000, 2024: 2000 → 平均 2000
      expect(heavyClass.avgCurbWeight).toBeCloseTo(2000, 1);

      // ========== 6. 按纯电插混增程分组 ==========
      const powerTypeStats = statisticsService.getPowerTypeStats();
      const bevStats = powerTypeStats.find((s) => s.powerType === "纯电")!;
      const phevStats = powerTypeStats.find((s) => s.powerType === "插混")!;
      const erevStats = powerTypeStats.find((s) => s.powerType === "增程")!;

      // 纯电：5+5+5+1 = 16辆
      expect(bevStats.vehicleCount).toBe(16);
      expect(bevStats.isStatisticallySignificant).toBe(true);
      // 纯电总重：
      // 2021: 1400+1450+1500+1550+1600 = 7500
      // 2022: 1450+1500+1550+1600+1650 = 7750
      // 2023: 1500+1550+1600+1650+1700 = 8000
      // 2024: 2000
      // 总计: 7500+7750+8000+2000 = 25250
      // 25250 / 16 = 1578.125 → 1578.1
      expect(bevStats.avgCurbWeight).toBeCloseTo(1578.1, 1);

      // 插混：5+5+5 = 15辆
      expect(phevStats.vehicleCount).toBe(15);
      expect(phevStats.isStatisticallySignificant).toBe(true);
      // 插混总重：
      // 2021: 1700+1750+1800+1850+1900 = 9000
      // 2022: 1750+1800+1850+1900+1950 = 9250
      // 2023: 1800+1850+1900+1950+2000 = 9500
      // 总计: 9000+9250+9500 = 27750
      // 27750 / 15 = 1850
      expect(phevStats.avgCurbWeight).toBeCloseTo(1850, 1);

      // 增程：0辆
      expect(erevStats.vehicleCount).toBe(0);
      expect(erevStats.isStatisticallySignificant).toBe(false);
      expect(erevStats.avgCurbWeight).toBe(0);
    });
  });

  describe("边界场景测试", () => {
    it("某年只有一条记录时增长率不能炸", () => {
      // 2022年10辆充足样本，2023年只有1辆
      const vehicles = [
        ...createYearBatch(2022, "纯电", [1500, 1550, 1600, 1650, 1700]),
        ...createYearBatch(2022, "插混", [1800, 1850, 1900, 1950, 2000]),
        createTestVehicle({
          modelName: "孤独的车型",
          launchYear: 2023,
          curbWeight: 2500,
          powerType: "纯电",
        }),
      ];
      vehicleRepository.bulkCreate(vehicles);

      const yearlyStats = statisticsService.getYearlyStats();
      expect(yearlyStats.length).toBe(2);

      // 2022年数据正常
      expect(yearlyStats[0].year).toBe(2022);
      expect(yearlyStats[0].vehicleCount).toBe(10);
      expect(yearlyStats[0].avgCurbWeight).toBeCloseTo(1750, 1);

      // 2023年只有1辆，但不能抛错
      expect(yearlyStats[1].year).toBe(2023);
      expect(yearlyStats[1].vehicleCount).toBe(1);
      expect(yearlyStats[1].avgCurbWeight).toBe(2500);

      // 增长率应该是null并给出说明，不能抛异常
      expect(yearlyStats[1].yearOverYearGrowth).toBeNull();
      expect(yearlyStats[1].growthKg).toBeNull();
      expect(yearlyStats[1].isGrowthReliable).toBe(false);
      expect(yearlyStats[1].reliabilityNote).toContain("样本量不足");
    });

    it("基准年选了空年份要给得出合理结果", () => {
      // 灌2022-2023的数据，但基准年选2021（空）
      const vehicles = [
        ...createYearBatch(2022, "纯电", [1500, 1550, 1600, 1650, 1700]),
        ...createYearBatch(2023, "纯电", [1600, 1650, 1700, 1750, 1800]),
      ];
      vehicleRepository.bulkCreate(vehicles);

      // 基准年选2021（没有数据），应该返回null
      const result1 = statisticsService.compareWithBaseYear(2021, 2023);
      expect(result1).toBeNull();

      // 目标年选2024（没有数据），也应该返回null
      const result2 = statisticsService.compareWithBaseYear(2022, 2024);
      expect(result2).toBeNull();

      // 正常对比应该能出结果
      const result3 = statisticsService.compareWithBaseYear(2022, 2023);
      expect(result3).not.toBeNull();
      expect(result3!.baseYear).toBe(2022);
      expect(result3!.targetYear).toBe(2023);
      expect(result3!.weightIncreaseKg).toBeCloseTo(100, 1);
      expect(result3!.weightIncreasePercent).toBeCloseTo(6.3, 1);
    });

    it("整备质量正好压在档位临界值时归档要稳定", () => {
      // 轻量 < 1600, 中等 >=1600 且 <2000, 偏重 >=2000
      const boundaryVehicles = [
        // 轻量上边界附近
        createTestVehicle({ modelName: "刚好1599", curbWeight: 1599, launchYear: 2023 }),
        createTestVehicle({ modelName: "刚好1600", curbWeight: 1600, launchYear: 2023 }),
        createTestVehicle({ modelName: "刚好1601", curbWeight: 1601, launchYear: 2023 }),
        // 中等上边界附近
        createTestVehicle({ modelName: "刚好1999", curbWeight: 1999, launchYear: 2023 }),
        createTestVehicle({ modelName: "刚好2000", curbWeight: 2000, launchYear: 2023 }),
        createTestVehicle({ modelName: "刚好2001", curbWeight: 2001, launchYear: 2023 }),
      ];
      vehicleRepository.bulkCreate(boundaryVehicles);

      // 验证 getWeightClass 的边界行为
      expect(statisticsService.getWeightClass(1599)).toBe("轻量");
      expect(statisticsService.getWeightClass(1600)).toBe("中等");
      expect(statisticsService.getWeightClass(1600 - 0.1)).toBe("轻量");
      expect(statisticsService.getWeightClass(2000 - 0.1)).toBe("中等");
      expect(statisticsService.getWeightClass(2000)).toBe("偏重");
      expect(statisticsService.getWeightClass(2001)).toBe("偏重");

      // 验证统计结果
      const classStats = statisticsService.getWeightClassStats();
      const light = classStats.find((s) => s.weightClass === "轻量")!;
      const medium = classStats.find((s) => s.weightClass === "中等")!;
      const heavy = classStats.find((s) => s.weightClass === "偏重")!;

      expect(light.vehicleCount).toBe(1); // 只有1599
      expect(medium.vehicleCount).toBe(3); // 1600, 1601, 1999
      expect(heavy.vehicleCount).toBe(2); // 2000, 2001

      expect(light.avgCurbWeight).toBe(1599);
      // (1600+1601+1999) / 3 = 5200 / 3 = 1733.333...
      expect(medium.avgCurbWeight).toBeCloseTo(1733.3, 1);
      // (2000+2001) / 2 = 2000.5
      expect(heavy.avgCurbWeight).toBeCloseTo(2000.5, 1);

      // 连续多次调用结果一致（稳定性）
      for (let i = 0; i < 10; i++) {
        expect(statisticsService.getWeightClass(1600)).toBe("中等");
        expect(statisticsService.getWeightClass(2000)).toBe("偏重");
      }
    });

    it("某个动力形式只有一两款时平均值得照样算对", () => {
      // 纯电充足样本，插混2款，增程1款
      const vehicles = [
        ...createYearBatch(2023, "纯电", [1400, 1500, 1600, 1700, 1800]),
        ...createYearBatch(2023, "插混", [2000, 2200]),
        createTestVehicle({
          modelName: "唯一增程",
          launchYear: 2023,
          curbWeight: 2500,
          powerType: "增程",
        }),
      ];
      vehicleRepository.bulkCreate(vehicles);

      const powerTypeStats = statisticsService.getPowerTypeStats();
      const bev = powerTypeStats.find((s) => s.powerType === "纯电")!;
      const phev = powerTypeStats.find((s) => s.powerType === "插混")!;
      const erev = powerTypeStats.find((s) => s.powerType === "增程")!;

      // 纯电5辆：(1400+1500+1600+1700+1800)/5 = 8000/5 = 1600
      expect(bev.vehicleCount).toBe(5);
      expect(bev.avgCurbWeight).toBeCloseTo(1600, 1);
      expect(bev.isStatisticallySignificant).toBe(true);

      // 插混2辆：(2000+2200)/2 = 2100
      expect(phev.vehicleCount).toBe(2);
      expect(phev.avgCurbWeight).toBeCloseTo(2100, 1);
      expect(phev.isStatisticallySignificant).toBe(false);
      expect(phev.reliabilityNote).toContain("样本量不足");

      // 增程1辆：2500
      expect(erev.vehicleCount).toBe(1);
      expect(erev.avgCurbWeight).toBeCloseTo(2500, 1);
      expect(erev.isStatisticallySignificant).toBe(false);
      expect(erev.reliabilityNote).toContain("样本量不足");

      // 小样本但平均值计算必须准确，不能返回0或null
      expect(phev.avgCurbWeight).toBeGreaterThan(0);
      expect(erev.avgCurbWeight).toBeGreaterThan(0);
    });

    it("前一年样本量不足时增长率处理正确", () => {
      // 2021年1辆（不足），2022年10辆（充足）
      const vehicles = [
        createTestVehicle({ modelName: "2021孤品", launchYear: 2021, curbWeight: 1500 }),
        ...createYearBatch(2022, "纯电", [1500, 1550, 1600, 1650, 1700]),
        ...createYearBatch(2022, "插混", [1800, 1850, 1900, 1950, 2000]),
      ];
      vehicleRepository.bulkCreate(vehicles);

      const yearlyStats = statisticsService.getYearlyStats();
      expect(yearlyStats.length).toBe(2);

      // 2022年对比2021年：前一年样本量不足
      expect(yearlyStats[1].yearOverYearGrowth).toBeNull();
      expect(yearlyStats[1].growthKg).toBeNull();
      expect(yearlyStats[1].isGrowthReliable).toBe(false);
      expect(yearlyStats[1].reliabilityNote).toContain("前一年样本量不足");
    });

    it("基准年样本量不足时涨幅处理正确", () => {
      // 2021年1辆（不足），2023年10辆（充足）
      const vehicles = [
        createTestVehicle({ modelName: "2021孤品", launchYear: 2021, curbWeight: 1500 }),
        ...createYearBatch(2023, "纯电", [1500, 1550, 1600, 1650, 1700]),
        ...createYearBatch(2023, "插混", [1800, 1850, 1900, 1950, 2000]),
      ];
      vehicleRepository.bulkCreate(vehicles);

      const result = statisticsService.compareWithBaseYear(2021, 2023);
      expect(result).not.toBeNull();
      expect(result!.weightIncreaseKg).toBeNull();
      expect(result!.weightIncreasePercent).toBeNull();
      expect(result!.isReliable).toBe(false);
      expect(result!.reliabilityNote).toContain("基准年样本量不足");
    });

    it("目标年样本量不足时涨幅处理正确", () => {
      // 2021年10辆（充足），2023年1辆（不足）
      const vehicles = [
        ...createYearBatch(2021, "纯电", [1500, 1550, 1600, 1650, 1700]),
        ...createYearBatch(2021, "插混", [1800, 1850, 1900, 1950, 2000]),
        createTestVehicle({ modelName: "2023孤品", launchYear: 2023, curbWeight: 2500 }),
      ];
      vehicleRepository.bulkCreate(vehicles);

      const result = statisticsService.compareWithBaseYear(2021, 2023);
      expect(result).not.toBeNull();
      expect(result!.weightIncreaseKg).toBeNull();
      expect(result!.weightIncreasePercent).toBeNull();
      expect(result!.isReliable).toBe(false);
      expect(result!.reliabilityNote).toContain("目标年样本量不足");
    });

    it("不指定目标年时自动使用最新有数据年份", () => {
      const vehicles = [
        ...createYearBatch(2021, "纯电", [1500, 1550, 1600, 1650, 1700]),
        ...createYearBatch(2022, "纯电", [1600, 1650, 1700, 1750, 1800]),
      ];
      vehicleRepository.bulkCreate(vehicles);

      // 不指定 targetYear，应该自动用最大年份2022
      const result = statisticsService.compareWithBaseYear(2021);
      expect(result).not.toBeNull();
      expect(result!.targetYear).toBe(2022);
      expect(result!.baseYearAvgWeight).toBeCloseTo(1600, 1);
      expect(result!.targetYearAvgWeight).toBeCloseTo(1700, 1);
      expect(result!.weightIncreaseKg).toBeCloseTo(100, 1);
      expect(result!.weightIncreasePercent).toBeCloseTo(6.3, 1);
    });

    it("空数据时所有接口返回合理结果不抛错", () => {
      // 不灌任何数据
      expect(vehicleRepository.count()).toBe(0);

      const yearlyStats = statisticsService.getYearlyStats();
      expect(yearlyStats).toEqual([]);

      const trendData = statisticsService.getTrendData();
      expect(trendData).toEqual([]);

      const compareResult = statisticsService.compareWithBaseYear(2021);
      expect(compareResult).toBeNull();

      const classStats = statisticsService.getWeightClassStats();
      expect(classStats.length).toBe(3);
      classStats.forEach((s) => {
        expect(s.vehicleCount).toBe(0);
        expect(s.avgCurbWeight).toBe(0);
      });

      const powerTypeStats = statisticsService.getPowerTypeStats();
      expect(powerTypeStats.length).toBe(3);
      powerTypeStats.forEach((s) => {
        expect(s.vehicleCount).toBe(0);
        expect(s.avgCurbWeight).toBe(0);
        expect(s.isStatisticallySignificant).toBe(false);
      });

      const summary = statisticsService.getOverallSummary();
      expect(summary.totalRecords).toBe(0);
      expect(summary.yearRange.min).toBeNull();
      expect(summary.yearRange.max).toBeNull();
      expect(summary.currentAvgWeight).toBe(0);
    });
  });
});
