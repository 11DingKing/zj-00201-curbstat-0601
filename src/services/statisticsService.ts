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
} from '../types';

const LIGHT_TRUCK_THRESHOLD = 2500;

const WEIGHT_CLASS_RANGES: Record<WeightClass, { min: number; max: number }> = {
  '轻量': { min: 0, max: 1600 },
  '中等': { min: 1600, max: 2000 },
  '偏重': { min: 2000, max: Infinity },
};

export class StatisticsService {
  getWeightClass(curbWeight: number): WeightClass {
    if (curbWeight < WEIGHT_CLASS_RANGES['轻量'].max) return '轻量';
    if (curbWeight < WEIGHT_CLASS_RANGES['中等'].max) return '中等';
    return '偏重';
  }

  getYearlyStats(): YearlyStats[] {
    const yearlyData = vehicleRepository.getYearlyAverageWeights();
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

  getTrendData(): TrendDataPoint[] {
    const yearlyData = vehicleRepository.getYearlyAverageWeights();
    return yearlyData.map(d => ({
      year: d.year,
      avgCurbWeight: d.avgWeight,
    }));
  }

  compareWithBaseYear(baseYear: number, targetYear?: number): ComparisonResult | null {
    const baseYearData = vehicleRepository.getAverageWeightByYear(baseYear);
    if (!baseYearData) return null;

    const actualTargetYear = targetYear ?? vehicleRepository.getMaxYear();
    if (!actualTargetYear) return null;

    const targetYearData = vehicleRepository.getAverageWeightByYear(actualTargetYear);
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

  getWeightClassStats(): WeightClassStats[] {
    const allVehicles = vehicleRepository.findAll();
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

  getPowerTypeStats(): PowerTypeStats[] {
    const data = vehicleRepository.getAverageWeightByPowerType();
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

  getAbnormalVehicles(): AbnormalVehicle[] {
    const heavyVehicles = vehicleRepository.getVehiclesHeavierThan(LIGHT_TRUCK_THRESHOLD);
    return heavyVehicles.map(v => ({
      modelName: v.modelName,
      launchYear: v.launchYear,
      curbWeight: v.curbWeight,
      powerType: v.powerType,
      weightDiffFromLightTruck: v.curbWeight - LIGHT_TRUCK_THRESHOLD,
    }));
  }

  getOverallSummary() {
    const yearlyStats = this.getYearlyStats();
    const minYear = vehicleRepository.getMinYear();
    const maxYear = vehicleRepository.getMaxYear();

    const firstYear = minYear ? vehicleRepository.getAverageWeightByYear(minYear) : null;
    const lastYear = maxYear ? vehicleRepository.getAverageWeightByYear(maxYear) : null;

    const totalIncrease = firstYear && lastYear
      ? Number((lastYear.avgWeight - firstYear.avgWeight).toFixed(1))
      : null;
    const totalIncreasePercent = firstYear && lastYear
      ? Number(((lastYear.avgWeight - firstYear.avgWeight) / firstYear.avgWeight * 100).toFixed(1))
      : null;

    return {
      totalRecords: vehicleRepository.count(),
      yearRange: {
        min: minYear,
        max: maxYear,
      },
      currentAvgWeight: lastYear?.avgWeight || 0,
      totalIncreaseKg: totalIncrease,
      totalIncreasePercent,
      yearlyStats,
      abnormalCount: this.getAbnormalVehicles().length,
    };
  }
}

export const statisticsService = new StatisticsService();
