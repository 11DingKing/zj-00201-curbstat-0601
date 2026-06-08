import { vehicleRepository } from '../repositories/vehicleRepository';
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
} from '../types';

const LIGHT_TRUCK_THRESHOLD = 2500;

const WEIGHT_CLASS_RANGES: Record<WeightClass, { min: number; max: number }> = {
  '轻量': { min: 0, max: 1600 },
  '中等': { min: 1600, max: 2000 },
  '偏重': { min: 2000, max: Infinity },
};

const SEGMENT_NAMES: Record<Segment, string> = {
  'A00级': '微型轿车',
  'A0级': '小型轿车',
  'A级': '紧凑型轿车',
  'B级': '中型轿车',
  'C级': '中大型轿车',
  'D级': '大型轿车',
  '紧凑SUV': '紧凑型SUV',
  '中型SUV': '中型SUV',
  '中大型SUV': '中大型SUV',
  '大型SUV': '大型SUV',
  '中型MPV': '中型MPV',
  '中大型MPV': '中大型MPV',
  '大型MPV': '大型MPV',
  '跑车': '跑车',
  '皮卡': '皮卡',
};

function parseFilterQuery(query: any): FilterOptions {
  const filters: FilterOptions = {};
  if (query.brand && typeof query.brand === 'string') {
    filters.brand = query.brand;
  }
  if (query.segment && typeof query.segment === 'string' && vehicleRepository.isValidSegment(query.segment)) {
    filters.segment = query.segment as Segment;
  }
  if (query.powerType && typeof query.powerType === 'string' && ['纯电', '插混', '增程'].includes(query.powerType)) {
    filters.powerType = query.powerType as PowerType;
  }
  return filters;
}

export class StatisticsService {
  getWeightClass(curbWeight: number): WeightClass {
    if (curbWeight < WEIGHT_CLASS_RANGES['轻量'].max) return '轻量';
    if (curbWeight < WEIGHT_CLASS_RANGES['中等'].max) return '中等';
    return '偏重';
  }

  getYearlyStats(filters?: FilterOptions): YearlyStats[] {
    const yearlyData = vehicleRepository.getYearlyAverageWeights(filters);
    if (yearlyData.length === 0) return [];

    return yearlyData.map((current, index) => {
      const previous = index > 0 ? yearlyData[index - 1] : null;
      const yearOverYearGrowth = previous
        ? Number(((current.avgWeight - previous.avgWeight) / previous.avgWeight * 100).toFixed(1))
        : null;
      const growthKg = previous
        ? Number((current.avgWeight - previous.avgWeight).toFixed(1))
        : null;

      return {
        year: current.year,
        vehicleCount: current.count,
        avgCurbWeight: current.avgWeight,
        yearOverYearGrowth,
        growthKg,
      };
    });
  }

  getTrendData(filters?: FilterOptions): TrendDataPoint[] {
    const yearlyData = vehicleRepository.getYearlyAverageWeights(filters);
    return yearlyData.map(d => ({
      year: d.year,
      avgCurbWeight: d.avgWeight,
    }));
  }

  compareWithBaseYear(baseYear: number, targetYear?: number, filters?: FilterOptions): ComparisonResult | null {
    const baseYearData = vehicleRepository.getAverageWeightByYear(baseYear, filters);
    if (!baseYearData) return null;

    const actualTargetYear = targetYear ?? vehicleRepository.getMaxYear(filters);
    if (!actualTargetYear) return null;

    const targetYearData = vehicleRepository.getAverageWeightByYear(actualTargetYear, filters);
    if (!targetYearData) return null;

    const weightIncreaseKg = Number((targetYearData.avgWeight - baseYearData.avgWeight).toFixed(1));
    const weightIncreasePercent = Number(
      ((targetYearData.avgWeight - baseYearData.avgWeight) / baseYearData.avgWeight * 100).toFixed(1)
    );

    return {
      baseYear,
      targetYear: actualTargetYear,
      baseYearAvgWeight: baseYearData.avgWeight,
      targetYearAvgWeight: targetYearData.avgWeight,
      weightIncreaseKg,
      weightIncreasePercent,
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

    const classes: WeightClass[] = ['轻量', '中等', '偏重'];
    return classes.map(wc => {
      const data = classMap.get(wc) || { total: 0, count: 0 };
      return {
        weightClass: wc,
        vehicleCount: data.count,
        avgCurbWeight: data.count > 0 ? Number((data.total / data.count).toFixed(1)) : 0,
      };
    });
  }

  getPowerTypeStats(filters?: FilterOptions): PowerTypeStats[] {
    const data = vehicleRepository.getAverageWeightByPowerType(filters);
    const types: PowerType[] = ['纯电', '插混', '增程'];

    return types.map(pt => {
      const found = data.find(d => d.powerType === pt);
      return {
        powerType: pt,
        vehicleCount: found?.count || 0,
        avgCurbWeight: found?.avgWeight || 0,
      };
    });
  }

  getAbnormalVehicles(filters?: FilterOptions): AbnormalVehicle[] {
    const heavyVehicles = vehicleRepository.getVehiclesHeavierThan(LIGHT_TRUCK_THRESHOLD, filters);
    return heavyVehicles.map(v => ({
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

    const firstYear = minYear ? vehicleRepository.getAverageWeightByYear(minYear, filters) : null;
    const lastYear = maxYear ? vehicleRepository.getAverageWeightByYear(maxYear, filters) : null;

    const totalIncrease = firstYear && lastYear
      ? Number((lastYear.avgWeight - firstYear.avgWeight).toFixed(1))
      : null;
    const totalIncreasePercent = firstYear && lastYear
      ? Number(((lastYear.avgWeight - firstYear.avgWeight) / firstYear.avgWeight * 100).toFixed(1))
      : null;

    return {
      totalRecords: vehicleRepository.count(filters),
      yearRange: {
        min: minYear,
        max: maxYear,
      },
      currentAvgWeight: lastYear?.avgWeight || 0,
      totalIncreaseKg: totalIncrease,
      totalIncreasePercent,
      yearlyStats,
      abnormalCount: this.getAbnormalVehicles(filters).length,
      filtersApplied: filters,
    };
  }

  getAllBrandWeightTrends(): BrandWeightTrend[] {
    const brands = vehicleRepository.getBrandsWithMultipleYears();
    const results: BrandWeightTrend[] = [];

    for (const b of brands) {
      const yearlyData = vehicleRepository.getYearlyAverageWeightsByBrand(b.brand);
      if (yearlyData.length < 2) continue;

      const firstYear = yearlyData[0];
      const lastYear = yearlyData[yearlyData.length - 1];
      const totalIncreaseKg = Number((lastYear.avgWeight - firstYear.avgWeight).toFixed(1));
      const totalIncreasePercent = Number(((lastYear.avgWeight - firstYear.avgWeight) / firstYear.avgWeight * 100).toFixed(1));

      results.push({
        brand: b.brand,
        trend: yearlyData.map(d => ({
          year: d.year,
          avgCurbWeight: d.avgWeight,
          vehicleCount: d.count,
        })),
        totalIncreaseKg,
        totalIncreasePercent,
        firstYear: b.minYear,
        lastYear: b.maxYear,
      });
    }

    return results.sort((a, b) => b.totalIncreasePercent - a.totalIncreasePercent);
  }

  getBrandWeightTrend(brand: string): BrandWeightTrend | null {
    const yearlyData = vehicleRepository.getYearlyAverageWeightsByBrand(brand);
    if (yearlyData.length < 2) return null;

    const firstYear = yearlyData[0];
    const lastYear = yearlyData[yearlyData.length - 1];
    const totalIncreaseKg = Number((lastYear.avgWeight - firstYear.avgWeight).toFixed(1));
    const totalIncreasePercent = Number(((lastYear.avgWeight - firstYear.avgWeight) / firstYear.avgWeight * 100).toFixed(1));

    return {
      brand,
      trend: yearlyData.map(d => ({
        year: d.year,
        avgCurbWeight: d.avgWeight,
        vehicleCount: d.count,
      })),
      totalIncreaseKg,
      totalIncreasePercent,
      firstYear: firstYear.year,
      lastYear: lastYear.year,
    };
  }

  getBrandWeightRanking(sortBy: 'percent' | 'kg' = 'percent'): BrandRankingItem[] {
    const brands = vehicleRepository.getBrandsWithMultipleYears();
    const results: BrandRankingItem[] = [];

    for (const b of brands) {
      const firstYearData = vehicleRepository.getAverageWeightByYear(b.minYear, { brand: b.brand });
      const lastYearData = vehicleRepository.getAverageWeightByYear(b.maxYear, { brand: b.brand });
      const totalCount = vehicleRepository.count({ brand: b.brand });

      if (!firstYearData || !lastYearData) continue;

      const totalIncreaseKg = Number((lastYearData.avgWeight - firstYearData.avgWeight).toFixed(1));
      const totalIncreasePercent = Number(((lastYearData.avgWeight - firstYearData.avgWeight) / firstYearData.avgWeight * 100).toFixed(1));

      results.push({
        brand: b.brand,
        totalIncreaseKg,
        totalIncreasePercent,
        firstYearAvg: firstYearData.avgWeight,
        lastYearAvg: lastYearData.avgWeight,
        firstYear: b.minYear,
        lastYear: b.maxYear,
        vehicleCount: totalCount,
      });
    }

    return results.sort((a, b) => sortBy === 'percent' ? b.totalIncreasePercent - a.totalIncreasePercent : b.totalIncreaseKg - a.totalIncreaseKg);
  }

  getAllSegmentWeightTrends(): SegmentWeightTrend[] {
    const segments = vehicleRepository.getSegmentsWithMultipleYears();
    const results: SegmentWeightTrend[] = [];

    for (const s of segments) {
      const yearlyData = vehicleRepository.getYearlyAverageWeightsBySegment(s.segment);
      if (yearlyData.length < 2) continue;

      const firstYear = yearlyData[0];
      const lastYear = yearlyData[yearlyData.length - 1];
      const totalIncreaseKg = Number((lastYear.avgWeight - firstYear.avgWeight).toFixed(1));
      const totalIncreasePercent = Number(((lastYear.avgWeight - firstYear.avgWeight) / firstYear.avgWeight * 100).toFixed(1));

      results.push({
        segment: s.segment,
        segmentName: SEGMENT_NAMES[s.segment],
        trend: yearlyData.map(d => ({
          year: d.year,
          avgCurbWeight: d.avgWeight,
          vehicleCount: d.count,
        })),
        totalIncreaseKg,
        totalIncreasePercent,
        firstYear: s.minYear,
        lastYear: s.maxYear,
      });
    }

    return results.sort((a, b) => b.totalIncreaseKg - a.totalIncreaseKg);
  }

  getSegmentWeightTrend(segment: Segment): SegmentWeightTrend | null {
    const yearlyData = vehicleRepository.getYearlyAverageWeightsBySegment(segment);
    if (yearlyData.length < 2) return null;

    const firstYear = yearlyData[0];
    const lastYear = yearlyData[yearlyData.length - 1];
    const totalIncreaseKg = Number((lastYear.avgWeight - firstYear.avgWeight).toFixed(1));
    const totalIncreasePercent = Number(((lastYear.avgWeight - firstYear.avgWeight) / firstYear.avgWeight * 100).toFixed(1));

    return {
      segment,
      segmentName: SEGMENT_NAMES[segment],
      trend: yearlyData.map(d => ({
        year: d.year,
        avgCurbWeight: d.avgWeight,
        vehicleCount: d.count,
      })),
      totalIncreaseKg,
      totalIncreasePercent,
      firstYear: firstYear.year,
      lastYear: lastYear.year,
    };
  }

  getSegmentWeightRanking(sortBy: 'kg' | 'percent' = 'kg'): SegmentWeightTrend[] {
    const trends = this.getAllSegmentWeightTrends();
    return trends.sort((a, b) => sortBy === 'kg' ? b.totalIncreaseKg - a.totalIncreaseKg : b.totalIncreasePercent - a.totalIncreasePercent);
  }

  parseFilterQuery(query: any): FilterOptions {
    return parseFilterQuery(query);
  }
}

export const statisticsService = new StatisticsService();
