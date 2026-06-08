import { vehicleRepository } from "../repositories/vehicleRepository";
import {
  YearlyStats,
  ComparisonResult,
  WeightClass,
  WeightClassStats,
  PowerTypeStats,
  AbnormalVehicle,
  TrendDataPoint,
  PowerType,
  FilterOptions,
  BrandWeightTrend,
  BrandRankingItem,
  SegmentWeightTrend,
  Segment,
  WEIGHT_CLASS_RANGES,
  MINIMUM_SAMPLE_SIZE,
  MINIMUM_DENOMINATOR,
  MAX_REASONABLE_GROWTH_PERCENT,
  MIN_REASONABLE_WEIGHT,
  LIGHT_TRUCK_THRESHOLD,
} from "../types";

function safeGrowthPercent(current: number, previous: number): number | null {
  if (previous < MINIMUM_DENOMINATOR || previous < MIN_REASONABLE_WEIGHT)
    return null;
  const growth = ((current - previous) / previous) * 100;
  if (Math.abs(growth) > MAX_REASONABLE_GROWTH_PERCENT) return null;
  return Number(growth.toFixed(1));
}

function isSampleReliable(count: number): boolean {
  return count >= MINIMUM_SAMPLE_SIZE;
}

const SEGMENT_NAMES: Record<Segment, string> = {
  A00级: "微型轿车",
  A0级: "小型轿车",
  A级: "紧凑型轿车",
  B级: "中型轿车",
  C级: "中大型轿车",
  D级: "大型轿车",
  紧凑SUV: "紧凑型SUV",
  中型SUV: "中型SUV",
  中大型SUV: "中大型SUV",
  大型SUV: "大型SUV",
  中型MPV: "中型MPV",
  中大型MPV: "中大型MPV",
  大型MPV: "大型MPV",
  跑车: "跑车",
  皮卡: "皮卡",
};

function parseFilterQuery(query: any): FilterOptions {
  const filters: FilterOptions = {};
  if (query.brand && typeof query.brand === "string") {
    filters.brand = query.brand;
  }
  if (
    query.segment &&
    typeof query.segment === "string" &&
    vehicleRepository.isValidSegment(query.segment)
  ) {
    filters.segment = query.segment as Segment;
  }
  if (
    query.powerType &&
    typeof query.powerType === "string" &&
    ["纯电", "插混", "增程"].includes(query.powerType)
  ) {
    filters.powerType = query.powerType as PowerType;
  }
  return filters;
}

export class StatisticsService {
  getWeightClass(curbWeight: number): WeightClass {
    if (
      curbWeight >= WEIGHT_CLASS_RANGES["轻量"].min &&
      curbWeight < WEIGHT_CLASS_RANGES["轻量"].max
    )
      return "轻量";
    if (
      curbWeight >= WEIGHT_CLASS_RANGES["中等"].min &&
      curbWeight < WEIGHT_CLASS_RANGES["中等"].max
    )
      return "中等";
    if (curbWeight >= WEIGHT_CLASS_RANGES["偏重"].min) return "偏重";
    return "轻量";
  }

  getYearlyStats(filters?: FilterOptions): YearlyStats[] {
    const yearlyData = vehicleRepository.getYearlyAverageWeights(filters);
    if (yearlyData.length === 0) return [];

    return yearlyData.map((current, index) => {
      const previous = index > 0 ? yearlyData[index - 1] : null;
      let yearOverYearGrowth: number | null = null;
      let growthKg: number | null = null;
      let isGrowthReliable = false;
      let reliabilityNote: string | undefined;

      if (previous) {
        const bothReliable =
          isSampleReliable(previous.count) && isSampleReliable(current.count);
        const prevValid = previous.avgWeight >= MIN_REASONABLE_WEIGHT;
        const growthPercent = safeGrowthPercent(
          current.avgWeight,
          previous.avgWeight,
        );

        if (growthPercent !== null && bothReliable && prevValid) {
          yearOverYearGrowth = growthPercent;
          growthKg = Number(
            (current.avgWeight - previous.avgWeight).toFixed(1),
          );
          isGrowthReliable = true;
        } else {
          const issues: string[] = [];
          if (!isSampleReliable(previous.count))
            issues.push(`前一年样本量不足(${previous.count}款)`);
          if (!isSampleReliable(current.count))
            issues.push(`当年样本量不足(${current.count}款)`);
          if (!prevValid) issues.push("前一年平均值异常");
          if (growthPercent === null) issues.push("增长率超出合理范围");
          reliabilityNote = issues.join("；");
        }
      } else {
        reliabilityNote = "无对比基准年";
      }

      return {
        year: current.year,
        vehicleCount: current.count,
        avgCurbWeight: current.avgWeight,
        yearOverYearGrowth,
        growthKg,
        isGrowthReliable,
        reliabilityNote,
      };
    });
  }

  getTrendData(filters?: FilterOptions): TrendDataPoint[] {
    const yearlyData = vehicleRepository.getYearlyAverageWeights(filters);
    return yearlyData.map((d) => ({
      year: d.year,
      avgCurbWeight: d.avgWeight,
    }));
  }

  compareWithBaseYear(
    baseYear: number,
    targetYear?: number,
    filters?: FilterOptions,
  ): ComparisonResult | null {
    const baseYearData = vehicleRepository.getAverageWeightByYear(
      baseYear,
      filters,
    );
    if (!baseYearData) return null;

    const actualTargetYear =
      targetYear ?? vehicleRepository.getMaxYear(filters);
    if (!actualTargetYear) return null;

    const targetYearData = vehicleRepository.getAverageWeightByYear(
      actualTargetYear,
      filters,
    );
    if (!targetYearData) return null;

    const baseReliable = isSampleReliable(baseYearData.count);
    const targetReliable = isSampleReliable(targetYearData.count);
    const baseValid = baseYearData.avgWeight >= MIN_REASONABLE_WEIGHT;
    const growthPercent = safeGrowthPercent(
      targetYearData.avgWeight,
      baseYearData.avgWeight,
    );

    let weightIncreaseKg: number | null = null;
    let weightIncreasePercent: number | null = null;
    let isReliable = false;
    let reliabilityNote: string | undefined;

    if (growthPercent !== null && baseReliable && targetReliable && baseValid) {
      weightIncreaseKg = Number(
        (targetYearData.avgWeight - baseYearData.avgWeight).toFixed(1),
      );
      weightIncreasePercent = growthPercent;
      isReliable = true;
    } else {
      const issues: string[] = [];
      if (!baseReliable)
        issues.push(`基准年样本量不足(${baseYearData.count}款)`);
      if (!targetReliable)
        issues.push(`目标年样本量不足(${targetYearData.count}款)`);
      if (!baseValid) issues.push("基准年平均值异常");
      if (growthPercent === null) issues.push("涨幅超出合理范围");
      reliabilityNote = issues.join("；");
    }

    return {
      baseYear,
      targetYear: actualTargetYear,
      baseYearAvgWeight: baseYearData.avgWeight,
      targetYearAvgWeight: targetYearData.avgWeight,
      baseYearVehicleCount: baseYearData.count,
      targetYearVehicleCount: targetYearData.count,
      weightIncreaseKg,
      weightIncreasePercent,
      isReliable,
      reliabilityNote,
    };
  }

  getWeightClassStats(filters?: FilterOptions): WeightClassStats[] {
    const allVehicles = vehicleRepository.findAll(filters);
    const classMap = new Map<WeightClass, { total: number; count: number }>();

    for (const v of allVehicles) {
      const wc = this.getWeightClass(v.curbWeight);
      const current = classMap.get(wc) || { total: 0, count: 0 };
      classMap.set(wc, {
        total: current.total + v.curbWeight,
        count: current.count + 1,
      });
    }

    const classes: WeightClass[] = ["轻量", "中等", "偏重"];
    return classes.map((wc) => {
      const data = classMap.get(wc) || { total: 0, count: 0 };
      return {
        weightClass: wc,
        vehicleCount: data.count,
        avgCurbWeight:
          data.count > 0 ? Number((data.total / data.count).toFixed(1)) : 0,
      };
    });
  }

  getPowerTypeStats(filters?: FilterOptions): PowerTypeStats[] {
    const data = vehicleRepository.getAverageWeightByPowerType(filters);
    const types: PowerType[] = ["纯电", "插混", "增程"];

    return types.map((pt) => {
      const found = data.find((d) => d.powerType === pt);
      const count = found?.count || 0;
      const isSignificant = isSampleReliable(count);
      return {
        powerType: pt,
        vehicleCount: count,
        avgCurbWeight: found?.avgWeight || 0,
        isStatisticallySignificant: isSignificant,
        reliabilityNote: isSignificant
          ? undefined
          : `样本量不足(${count}款)，统计结果仅供参考`,
      };
    });
  }

  getAbnormalVehicles(filters?: FilterOptions): AbnormalVehicle[] {
    const heavyVehicles = vehicleRepository.getVehiclesHeavierThan(
      LIGHT_TRUCK_THRESHOLD,
      filters,
    );
    return heavyVehicles.map((v) => ({
      modelName: v.modelName,
      brand: v.brand,
      segment: v.segment,
      launchYear: v.launchYear,
      curbWeight: v.curbWeight,
      powerType: v.powerType,
      weightDiffFromLightTruck: v.curbWeight - LIGHT_TRUCK_THRESHOLD,
    }));
  }

  getOverallSummary(filters?: FilterOptions) {
    const yearlyStats = this.getYearlyStats(filters);
    const minYear = vehicleRepository.getMinYear(filters);
    const maxYear = vehicleRepository.getMaxYear(filters);

    const firstYear = minYear
      ? vehicleRepository.getAverageWeightByYear(minYear, filters)
      : null;
    const lastYear = maxYear
      ? vehicleRepository.getAverageWeightByYear(maxYear, filters)
      : null;

    let totalIncrease: number | null = null;
    let totalIncreasePercent: number | null = null;
    let isTotalIncreaseReliable = false;

    if (firstYear && lastYear) {
      const firstReliable = isSampleReliable(firstYear.count);
      const lastReliable = isSampleReliable(lastYear.count);
      const firstValid = firstYear.avgWeight >= MIN_REASONABLE_WEIGHT;
      const safeGrowth = safeGrowthPercent(
        lastYear.avgWeight,
        firstYear.avgWeight,
      );

      if (safeGrowth !== null && firstReliable && lastReliable && firstValid) {
        totalIncrease = Number(
          (lastYear.avgWeight - firstYear.avgWeight).toFixed(1),
        );
        totalIncreasePercent = safeGrowth;
        isTotalIncreaseReliable = true;
      }
    }

    return {
      totalRecords: vehicleRepository.count(filters),
      yearRange: {
        min: minYear,
        max: maxYear,
      },
      currentAvgWeight: lastYear?.avgWeight || 0,
      totalIncreaseKg: totalIncrease,
      totalIncreasePercent,
      isTotalIncreaseReliable,
      yearlyStats,
      abnormalCount: this.getAbnormalVehicles(filters).length,
      filtersApplied: filters,
    };
  }

  getAllBrandWeightTrends(): BrandWeightTrend[] {
    const brands = vehicleRepository.getBrandsWithMultipleYears();
    const results: BrandWeightTrend[] = [];

    for (const b of brands) {
      const yearlyData = vehicleRepository.getYearlyAverageWeightsByBrand(
        b.brand,
      );
      if (yearlyData.length < 2) continue;

      const firstYear = yearlyData[0];
      const lastYear = yearlyData[yearlyData.length - 1];
      const firstReliable = isSampleReliable(firstYear.count);
      const lastReliable = isSampleReliable(lastYear.count);
      const firstValid = firstYear.avgWeight >= MIN_REASONABLE_WEIGHT;
      const safeGrowth = safeGrowthPercent(
        lastYear.avgWeight,
        firstYear.avgWeight,
      );

      let totalIncreaseKg: number | null = null;
      let totalIncreasePercent: number | null = null;
      let isReliable = false;
      let reliabilityNote: string | undefined;

      if (safeGrowth !== null && firstReliable && lastReliable && firstValid) {
        totalIncreaseKg = Number(
          (lastYear.avgWeight - firstYear.avgWeight).toFixed(1),
        );
        totalIncreasePercent = safeGrowth;
        isReliable = true;
      } else {
        const issues: string[] = [];
        if (!firstReliable) issues.push(`首年样本量不足(${firstYear.count}款)`);
        if (!lastReliable) issues.push(`末年样本量不足(${lastYear.count}款)`);
        if (!firstValid) issues.push("首年平均值异常");
        if (safeGrowth === null) issues.push("涨幅超出合理范围");
        reliabilityNote = issues.join("；");
      }

      results.push({
        brand: b.brand,
        trend: yearlyData.map((d) => ({
          year: d.year,
          avgCurbWeight: d.avgWeight,
          vehicleCount: d.count,
        })),
        totalIncreaseKg,
        totalIncreasePercent,
        firstYear: b.minYear,
        lastYear: b.maxYear,
        isReliable,
        reliabilityNote,
      });
    }

    return results.sort(
      (a, b) =>
        (b.totalIncreasePercent ?? -999) - (a.totalIncreasePercent ?? -999),
    );
  }

  getBrandWeightTrend(brand: string): BrandWeightTrend | null {
    const yearlyData = vehicleRepository.getYearlyAverageWeightsByBrand(brand);
    if (yearlyData.length < 2) return null;

    const firstYear = yearlyData[0];
    const lastYear = yearlyData[yearlyData.length - 1];
    const firstReliable = isSampleReliable(firstYear.count);
    const lastReliable = isSampleReliable(lastYear.count);
    const firstValid = firstYear.avgWeight >= MIN_REASONABLE_WEIGHT;
    const safeGrowth = safeGrowthPercent(
      lastYear.avgWeight,
      firstYear.avgWeight,
    );

    let totalIncreaseKg: number | null = null;
    let totalIncreasePercent: number | null = null;
    let isReliable = false;
    let reliabilityNote: string | undefined;

    if (safeGrowth !== null && firstReliable && lastReliable && firstValid) {
      totalIncreaseKg = Number(
        (lastYear.avgWeight - firstYear.avgWeight).toFixed(1),
      );
      totalIncreasePercent = safeGrowth;
      isReliable = true;
    } else {
      const issues: string[] = [];
      if (!firstReliable) issues.push(`首年样本量不足(${firstYear.count}款)`);
      if (!lastReliable) issues.push(`末年样本量不足(${lastYear.count}款)`);
      if (!firstValid) issues.push("首年平均值异常");
      if (safeGrowth === null) issues.push("涨幅超出合理范围");
      reliabilityNote = issues.join("；");
    }

    return {
      brand,
      trend: yearlyData.map((d) => ({
        year: d.year,
        avgCurbWeight: d.avgWeight,
        vehicleCount: d.count,
      })),
      totalIncreaseKg,
      totalIncreasePercent,
      firstYear: firstYear.year,
      lastYear: lastYear.year,
      isReliable,
      reliabilityNote,
    };
  }

  getBrandWeightRanking(
    sortBy: "percent" | "kg" = "percent",
  ): BrandRankingItem[] {
    const brands = vehicleRepository.getBrandsWithMultipleYears();
    const results: BrandRankingItem[] = [];

    for (const b of brands) {
      const firstYearData = vehicleRepository.getAverageWeightByYear(
        b.minYear,
        { brand: b.brand },
      );
      const lastYearData = vehicleRepository.getAverageWeightByYear(b.maxYear, {
        brand: b.brand,
      });
      const totalCount = vehicleRepository.count({ brand: b.brand });

      if (!firstYearData || !lastYearData) continue;

      const firstReliable = isSampleReliable(firstYearData.count);
      const lastReliable = isSampleReliable(lastYearData.count);
      const firstValid = firstYearData.avgWeight >= MIN_REASONABLE_WEIGHT;
      const safeGrowth = safeGrowthPercent(
        lastYearData.avgWeight,
        firstYearData.avgWeight,
      );

      let totalIncreaseKg: number | null = null;
      let totalIncreasePercent: number | null = null;
      let isReliable = false;
      let reliabilityNote: string | undefined;

      if (safeGrowth !== null && firstReliable && lastReliable && firstValid) {
        totalIncreaseKg = Number(
          (lastYearData.avgWeight - firstYearData.avgWeight).toFixed(1),
        );
        totalIncreasePercent = safeGrowth;
        isReliable = true;
      } else {
        const issues: string[] = [];
        if (!firstReliable)
          issues.push(`首年样本量不足(${firstYearData.count}款)`);
        if (!lastReliable)
          issues.push(`末年样本量不足(${lastYearData.count}款)`);
        if (!firstValid) issues.push("首年平均值异常");
        if (safeGrowth === null) issues.push("涨幅超出合理范围");
        reliabilityNote = issues.join("；");
      }

      results.push({
        brand: b.brand,
        totalIncreaseKg,
        totalIncreasePercent,
        firstYearAvg: firstYearData.avgWeight,
        lastYearAvg: lastYearData.avgWeight,
        firstYear: b.minYear,
        lastYear: b.maxYear,
        vehicleCount: totalCount,
        isReliable,
        reliabilityNote,
      });
    }

    return results.sort((a, b) =>
      sortBy === "percent"
        ? (b.totalIncreasePercent ?? -999) - (a.totalIncreasePercent ?? -999)
        : (b.totalIncreaseKg ?? -999) - (a.totalIncreaseKg ?? -999),
    );
  }

  getAllSegmentWeightTrends(): SegmentWeightTrend[] {
    const segments = vehicleRepository.getSegmentsWithMultipleYears();
    const results: SegmentWeightTrend[] = [];

    for (const s of segments) {
      const yearlyData = vehicleRepository.getYearlyAverageWeightsBySegment(
        s.segment,
      );
      if (yearlyData.length < 2) continue;

      const firstYear = yearlyData[0];
      const lastYear = yearlyData[yearlyData.length - 1];
      const firstReliable = isSampleReliable(firstYear.count);
      const lastReliable = isSampleReliable(lastYear.count);
      const firstValid = firstYear.avgWeight >= MIN_REASONABLE_WEIGHT;
      const safeGrowth = safeGrowthPercent(
        lastYear.avgWeight,
        firstYear.avgWeight,
      );

      let totalIncreaseKg: number | null = null;
      let totalIncreasePercent: number | null = null;
      let isReliable = false;
      let reliabilityNote: string | undefined;

      if (safeGrowth !== null && firstReliable && lastReliable && firstValid) {
        totalIncreaseKg = Number(
          (lastYear.avgWeight - firstYear.avgWeight).toFixed(1),
        );
        totalIncreasePercent = safeGrowth;
        isReliable = true;
      } else {
        const issues: string[] = [];
        if (!firstReliable) issues.push(`首年样本量不足(${firstYear.count}款)`);
        if (!lastReliable) issues.push(`末年样本量不足(${lastYear.count}款)`);
        if (!firstValid) issues.push("首年平均值异常");
        if (safeGrowth === null) issues.push("涨幅超出合理范围");
        reliabilityNote = issues.join("；");
      }

      results.push({
        segment: s.segment,
        segmentName: SEGMENT_NAMES[s.segment],
        trend: yearlyData.map((d) => ({
          year: d.year,
          avgCurbWeight: d.avgWeight,
          vehicleCount: d.count,
        })),
        totalIncreaseKg,
        totalIncreasePercent,
        firstYear: s.minYear,
        lastYear: s.maxYear,
        isReliable,
        reliabilityNote,
      });
    }

    return results.sort(
      (a, b) => (b.totalIncreaseKg ?? -999) - (a.totalIncreaseKg ?? -999),
    );
  }

  getSegmentWeightTrend(segment: Segment): SegmentWeightTrend | null {
    const yearlyData =
      vehicleRepository.getYearlyAverageWeightsBySegment(segment);
    if (yearlyData.length < 2) return null;

    const firstYear = yearlyData[0];
    const lastYear = yearlyData[yearlyData.length - 1];
    const firstReliable = isSampleReliable(firstYear.count);
    const lastReliable = isSampleReliable(lastYear.count);
    const firstValid = firstYear.avgWeight >= MIN_REASONABLE_WEIGHT;
    const safeGrowth = safeGrowthPercent(
      lastYear.avgWeight,
      firstYear.avgWeight,
    );

    let totalIncreaseKg: number | null = null;
    let totalIncreasePercent: number | null = null;
    let isReliable = false;
    let reliabilityNote: string | undefined;

    if (safeGrowth !== null && firstReliable && lastReliable && firstValid) {
      totalIncreaseKg = Number(
        (lastYear.avgWeight - firstYear.avgWeight).toFixed(1),
      );
      totalIncreasePercent = safeGrowth;
      isReliable = true;
    } else {
      const issues: string[] = [];
      if (!firstReliable) issues.push(`首年样本量不足(${firstYear.count}款)`);
      if (!lastReliable) issues.push(`末年样本量不足(${lastYear.count}款)`);
      if (!firstValid) issues.push("首年平均值异常");
      if (safeGrowth === null) issues.push("涨幅超出合理范围");
      reliabilityNote = issues.join("；");
    }

    return {
      segment,
      segmentName: SEGMENT_NAMES[segment],
      trend: yearlyData.map((d) => ({
        year: d.year,
        avgCurbWeight: d.avgWeight,
        vehicleCount: d.count,
      })),
      totalIncreaseKg,
      totalIncreasePercent,
      firstYear: firstYear.year,
      lastYear: lastYear.year,
      isReliable,
      reliabilityNote,
    };
  }

  getSegmentWeightRanking(
    sortBy: "kg" | "percent" = "kg",
  ): SegmentWeightTrend[] {
    const trends = this.getAllSegmentWeightTrends();
    return trends.sort((a, b) =>
      sortBy === "kg"
        ? (b.totalIncreaseKg ?? -999) - (a.totalIncreaseKg ?? -999)
        : (b.totalIncreasePercent ?? -999) - (a.totalIncreasePercent ?? -999),
    );
  }

  parseFilterQuery(query: any): FilterOptions {
    return parseFilterQuery(query);
  }
}

export const statisticsService = new StatisticsService();
