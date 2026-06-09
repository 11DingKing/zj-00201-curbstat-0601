import { vehicleRepository } from "../repositories/vehicleRepository";
import {
  TrendDataPoint,
  PredictionDataPoint,
  WeightPredictionResult,
  WarningThreshold,
  DEFAULT_WARNING_THRESHOLDS,
  BrandWarning,
  ModelWarning,
  WarningSummary,
  VehicleWithFuelComparison,
  BrandRankingWithFuelComparison,
  FuelComparisonSummary,
  FilterOptions,
  Segment,
  VehicleRecord,
  MINIMUM_SAMPLE_SIZE,
  MIN_REASONABLE_WEIGHT,
  MINIMUM_DENOMINATOR,
} from "../types";

function safeGrowthPercent(current: number, previous: number): number | null {
  if (previous < MINIMUM_DENOMINATOR || previous < MIN_REASONABLE_WEIGHT)
    return null;
  const growth = ((current - previous) / previous) * 100;
  return Number(growth.toFixed(1));
}

function isSampleReliable(count: number): boolean {
  return count >= MINIMUM_SAMPLE_SIZE;
}

const SEGMENT_NAMES: Record<Segment, string> = {
  "A00级": "微型轿车",
  "A0级": "小型轿车",
  "A级": "紧凑型轿车",
  "B级": "中型轿车",
  "C级": "中大型轿车",
  "D级": "大型轿车",
  "紧凑SUV": "紧凑型SUV",
  "中型SUV": "中型SUV",
  "中大型SUV": "中大型SUV",
  "大型SUV": "大型SUV",
  "中型MPV": "中型MPV",
  "中大型MPV": "中大型MPV",
  "大型MPV": "大型MPV",
  "跑车": "跑车",
  "皮卡": "皮卡",
};

function linearRegression(
  data: Array<{ x: number; y: number }>,
): { slope: number; intercept: number; rSquared: number } {
  const n = data.length;
  if (n < 2) return { slope: 0, intercept: 0, rSquared: 0 };

  const sumX = data.reduce((acc, d) => acc + d.x, 0);
  const sumY = data.reduce((acc, d) => acc + d.y, 0);
  const sumXY = data.reduce((acc, d) => acc + d.x * d.y, 0);
  const sumX2 = data.reduce((acc, d) => acc + d.x * d.x, 0);
  const sumY2 = data.reduce((acc, d) => acc + d.y * d.y, 0);

  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;

  const yMean = sumY / n;
  const totalSumSquares = data.reduce((acc, d) => acc + Math.pow(d.y - yMean, 2), 0);
  const residualSumSquares = data.reduce(
    (acc, d) => acc + Math.pow(d.y - (slope * d.x + intercept), 2),
    0,
  );
  const rSquared =
    totalSumSquares === 0
      ? 0
      : 1 - residualSumSquares / totalSumSquares;

  return { slope, intercept, rSquared };
}

export class TrendAnalysisService {
  predictWeightTrend(
    forecastYears: number = 3,
    filters?: FilterOptions,
  ): WeightPredictionResult | null {
    const yearlyData = vehicleRepository.getYearlyAverageWeights(filters);
    if (yearlyData.length < 3) {
      return {
        historicalData: yearlyData.map((d) => ({
          year: d.year,
          avgCurbWeight: d.avgWeight,
        })),
        predictions: [],
        forecastYears,
        lastKnownWeight: yearlyData[yearlyData.length - 1]?.avgWeight || 0,
        predictedWeight3Years: 0,
        totalProjectedIncreaseKg: 0,
        totalProjectedIncreasePercent: 0,
        averageAnnualGrowthKg: 0,
        averageAnnualGrowthPercent: 0,
        isReliable: false,
        reliabilityNote: "历史数据不足3年，无法进行可靠预测",
      };
    }

    const lastKnownYear = yearlyData[yearlyData.length - 1].year;
    const lastKnownWeight = yearlyData[yearlyData.length - 1].avgWeight;

    const regressionData = yearlyData.map((d) => ({
      x: d.year,
      y: d.avgWeight,
    }));

    const { slope, intercept, rSquared } = linearRegression(regressionData);

    const recentYears = yearlyData.slice(-Math.min(5, yearlyData.length));
    let totalRecentGrowth = 0;
    let validGrowthCount = 0;
    for (let i = 1; i < recentYears.length; i++) {
      const growth = safeGrowthPercent(
        recentYears[i].avgWeight,
        recentYears[i - 1].avgWeight,
      );
      if (growth !== null) {
        totalRecentGrowth += growth;
        validGrowthCount++;
      }
    }
    const avgAnnualGrowthPercent =
      validGrowthCount > 0 ? totalRecentGrowth / validGrowthCount : 0;
    const avgAnnualGrowthKg = slope;

    const predictions: PredictionDataPoint[] = [];
    for (let i = 1; i <= forecastYears; i++) {
      const predictYear = lastKnownYear + i;
      const predictedWeight = slope * predictYear + intercept;

      const predictionError = Math.abs(slope) * 2 + 50;
      const lowerBound = Math.max(MIN_REASONABLE_WEIGHT, predictedWeight - predictionError);
      const upperBound = predictedWeight + predictionError;

      const baseConfidence = Math.min(1, rSquared);
      const yearPenalty = Math.max(0, 1 - i * 0.15);
      const samplePenalty = Math.min(1, yearlyData.length / 5);
      const confidence = Number(
        (baseConfidence * yearPenalty * samplePenalty * 100).toFixed(0),
      );

      predictions.push({
        year: predictYear,
        predictedWeight: Number(predictedWeight.toFixed(1)),
        lowerBound: Number(lowerBound.toFixed(1)),
        upperBound: Number(upperBound.toFixed(1)),
        isPrediction: true,
        confidence,
      });
    }

    const predictedWeight3Years =
      predictions[Math.min(forecastYears - 1, 2)]?.predictedWeight || 0;
    const totalProjectedIncreaseKg = Number(
      (predictedWeight3Years - lastKnownWeight).toFixed(1),
    );
    const totalProjectedIncreasePercent = Number(
      ((totalProjectedIncreaseKg / lastKnownWeight) * 100).toFixed(1),
    );

    const allSamplesReliable = yearlyData.every((d) =>
      isSampleReliable(d.count),
    );
    const isReliable = rSquared > 0.7 && allSamplesReliable;

    let reliabilityNote: string | undefined;
    if (!isReliable) {
      const issues: string[] = [];
      if (rSquared <= 0.7)
        issues.push(`数据拟合度较低(R²=${rSquared.toFixed(2)})，预测仅供参考`);
      if (!allSamplesReliable) issues.push("部分年份样本量不足");
      reliabilityNote = issues.join("；");
    }

    return {
      historicalData: yearlyData.map((d) => ({
        year: d.year,
        avgCurbWeight: d.avgWeight,
      })),
      predictions,
      forecastYears,
      lastKnownWeight,
      predictedWeight3Years,
      totalProjectedIncreaseKg,
      totalProjectedIncreasePercent,
      averageAnnualGrowthKg: Number(avgAnnualGrowthKg.toFixed(1)),
      averageAnnualGrowthPercent: Number(avgAnnualGrowthPercent.toFixed(1)),
      isReliable,
      reliabilityNote,
    };
  }

  predictBrandWeightTrend(
    brand: string,
    forecastYears: number = 3,
  ): WeightPredictionResult | null {
    return this.predictWeightTrend(forecastYears, { brand });
  }

  predictSegmentWeightTrend(
    segment: Segment,
    forecastYears: number = 3,
  ): WeightPredictionResult | null {
    return this.predictWeightTrend(forecastYears, { segment });
  }

  getVehicleWithFuelComparison(
    filters?: FilterOptions,
  ): VehicleWithFuelComparison[] {
    const vehicles = vehicleRepository.findAll(filters);
    const fuelRefs = vehicleRepository.findAllFuelReferences();
    const fuelRefMap = new Map(fuelRefs.map((f) => [f.segment, f]));

    return vehicles.map((v) => {
      const fuelRef = fuelRefMap.get(v.segment);
      const fuelReferenceWeight = fuelRef?.fuelAvgWeight || 0;
      const overweightKg = fuelReferenceWeight > 0
        ? Number((v.curbWeight - fuelReferenceWeight).toFixed(1))
        : 0;
      const overweightPercent = fuelReferenceWeight > 0
        ? Number(((overweightKg / fuelReferenceWeight) * 100).toFixed(1))
        : 0;

      return {
        ...v,
        fuelReferenceWeight,
        overweightKg,
        overweightPercent,
      };
    });
  }

  getBrandRankingWithFuelComparison(
    sortBy: "percent" | "kg" | "overweight" = "percent",
  ): BrandRankingWithFuelComparison[] {
    const brands = vehicleRepository.getBrandsWithMultipleYears();
    const fuelRefs = vehicleRepository.findAllFuelReferences();
    const fuelRefMap = new Map(fuelRefs.map((f) => [f.segment, f]));
    const results: BrandRankingWithFuelComparison[] = [];

    for (const b of brands) {
      const firstYearData = vehicleRepository.getAverageWeightByYear(
        b.minYear,
        { brand: b.brand },
      );
      const lastYearData = vehicleRepository.getAverageWeightByYear(b.maxYear, {
        brand: b.brand,
      });
      const brandVehicles = vehicleRepository.findByBrand(b.brand);
      const totalCount = brandVehicles.length;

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

      let totalOverweightKg = 0;
      let totalOverweightPercent = 0;
      let modelsWithOverweightData = 0;

      for (const v of brandVehicles) {
        const fuelRef = fuelRefMap.get(v.segment);
        if (fuelRef && fuelRef.fuelAvgWeight > 0) {
          const overweightKg = v.curbWeight - fuelRef.fuelAvgWeight;
          const overweightPercent = (overweightKg / fuelRef.fuelAvgWeight) * 100;
          totalOverweightKg += overweightKg;
          totalOverweightPercent += overweightPercent;
          modelsWithOverweightData++;
        }
      }

      const avgOverweightKg =
        modelsWithOverweightData > 0
          ? Number((totalOverweightKg / modelsWithOverweightData).toFixed(1))
          : null;
      const avgOverweightPercent =
        modelsWithOverweightData > 0
          ? Number((totalOverweightPercent / modelsWithOverweightData).toFixed(1))
          : null;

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
        avgOverweightPercent,
        avgOverweightKg,
        modelsWithOverweightData,
      });
    }

    return results.sort((a, b) => {
      if (sortBy === "overweight") {
        return (b.avgOverweightPercent ?? -999) - (a.avgOverweightPercent ?? -999);
      }
      if (sortBy === "kg") {
        return (b.totalIncreaseKg ?? -999) - (a.totalIncreaseKg ?? -999);
      }
      return (b.totalIncreasePercent ?? -999) - (a.totalIncreasePercent ?? -999);
    });
  }

  getFuelComparisonSummary(filters?: FilterOptions): FuelComparisonSummary[] {
    const segments = vehicleRepository.getAllSegments();
    const fuelRefs = vehicleRepository.findAllFuelReferences();
    const fuelRefMap = new Map(fuelRefs.map((f) => [f.segment, f]));
    const summaries: FuelComparisonSummary[] = [];

    for (const segment of segments) {
      const segmentVehicles = vehicleRepository.findBySegment(segment, filters);
      if (segmentVehicles.length === 0) continue;

      const fuelRef = fuelRefMap.get(segment);
      if (!fuelRef) continue;

      const evAvgWeight =
        segmentVehicles.reduce((acc, v) => acc + v.curbWeight, 0) /
        segmentVehicles.length;
      const avgOverweightKg = evAvgWeight - fuelRef.fuelAvgWeight;
      const avgOverweightPercent =
        fuelRef.fuelAvgWeight > 0
          ? (avgOverweightKg / fuelRef.fuelAvgWeight) * 100
          : 0;

      const overweightThreshold =
        DEFAULT_WARNING_THRESHOLDS.overweightPercentThreshold;
      const overweightModelCount = segmentVehicles.filter((v) => {
        const overweightPct =
          ((v.curbWeight - fuelRef.fuelAvgWeight) / fuelRef.fuelAvgWeight) *
          100;
        return overweightPct > overweightThreshold;
      }).length;

      const criticalOverweightCount = segmentVehicles.filter((v) => {
        const overweightPct =
          ((v.curbWeight - fuelRef.fuelAvgWeight) / fuelRef.fuelAvgWeight) *
          100;
        return overweightPct > overweightThreshold * 1.5;
      }).length;

      summaries.push({
        segment,
        segmentName: SEGMENT_NAMES[segment],
        fuelAvgWeight: fuelRef.fuelAvgWeight,
        evAvgWeight: Number(evAvgWeight.toFixed(1)),
        avgOverweightKg: Number(avgOverweightKg.toFixed(1)),
        avgOverweightPercent: Number(avgOverweightPercent.toFixed(1)),
        evModelCount: segmentVehicles.length,
        overweightModelCount,
        criticalOverweightCount,
      });
    }

    return summaries.sort(
      (a, b) => b.avgOverweightPercent - a.avgOverweightPercent,
    );
  }

  getWarningSummary(
    customThresholds?: Partial<WarningThreshold>,
  ): WarningSummary {
    const thresholds: WarningThreshold = {
      ...DEFAULT_WARNING_THRESHOLDS,
      ...customThresholds,
    };

    const brandWarnings: BrandWarning[] = [];
    const modelWarnings: ModelWarning[] = [];

    const brands = vehicleRepository.getBrandsWithMultipleYears();
    for (const b of brands) {
      const brandPrediction = this.predictBrandWeightTrend(b.brand, 3);
      if (!brandPrediction) continue;

      if (
        brandPrediction.averageAnnualGrowthPercent >
        thresholds.annualGrowthPercentThreshold
      ) {
        const excessPercent = Number(
          (
            ((brandPrediction.averageAnnualGrowthPercent -
              thresholds.annualGrowthPercentThreshold) /
              thresholds.annualGrowthPercentThreshold) *
            100
          ).toFixed(1),
        );
        const warningLevel =
          excessPercent > 50 ? "critical" : excessPercent > 20 ? "warning" : "caution";

        const relatedModels = vehicleRepository
          .findByBrand(b.brand)
          .sort((a, b) => b.curbWeight - a.curbWeight)
          .slice(0, 5);

        brandWarnings.push({
          brand: b.brand,
          warningType: "annual_growth",
          warningLevel,
          currentAvgWeight: brandPrediction.lastKnownWeight,
          metricValue: brandPrediction.averageAnnualGrowthPercent,
          threshold: thresholds.annualGrowthPercentThreshold,
          excessPercent,
          description: `年均增重${brandPrediction.averageAnnualGrowthPercent}%，超过警戒线${thresholds.annualGrowthPercentThreshold}%`,
          relatedModels,
        });
      }

      if (
        brandPrediction.totalProjectedIncreasePercent >
        thresholds.threeYearGrowthPercentThreshold
      ) {
        const excessPercent = Number(
          (
            ((brandPrediction.totalProjectedIncreasePercent -
              thresholds.threeYearGrowthPercentThreshold) /
              thresholds.threeYearGrowthPercentThreshold) *
            100
          ).toFixed(1),
        );
        const warningLevel =
          excessPercent > 50 ? "critical" : excessPercent > 20 ? "warning" : "caution";

        const relatedModels = vehicleRepository
          .findByBrand(b.brand)
          .sort((a, b) => b.curbWeight - a.curbWeight)
          .slice(0, 5);

        brandWarnings.push({
          brand: b.brand,
          warningType: "projected_growth",
          warningLevel,
          currentAvgWeight: brandPrediction.lastKnownWeight,
          metricValue: brandPrediction.totalProjectedIncreasePercent,
          threshold: thresholds.threeYearGrowthPercentThreshold,
          excessPercent,
          description: `预计3年增重${brandPrediction.totalProjectedIncreasePercent}%，超过警戒线${thresholds.threeYearGrowthPercentThreshold}%`,
          relatedModels,
        });
      }
    }

    const vehiclesWithFuel = this.getVehicleWithFuelComparison();
    for (const v of vehiclesWithFuel) {
      if (
        v.fuelReferenceWeight > 0 &&
        v.overweightPercent > thresholds.overweightPercentThreshold
      ) {
        const excessPercent = Number(
          (
            ((v.overweightPercent - thresholds.overweightPercentThreshold) /
              thresholds.overweightPercentThreshold) *
            100
          ).toFixed(1),
        );
        const warningLevel =
          excessPercent > 50 ? "critical" : excessPercent > 20 ? "warning" : "caution";

        modelWarnings.push({
          modelName: v.modelName,
          brand: v.brand,
          segment: v.segment,
          launchYear: v.launchYear,
          curbWeight: v.curbWeight,
          powerType: v.powerType,
          warningType: "overweight",
          warningLevel,
          fuelReferenceWeight: v.fuelReferenceWeight,
          overweightKg: v.overweightKg,
          overweightPercent: v.overweightPercent,
          threshold: thresholds.overweightPercentThreshold,
          excessPercent,
        });
      }
    }

    const criticalCount =
      brandWarnings.filter((w) => w.warningLevel === "critical").length +
      modelWarnings.filter((w) => w.warningLevel === "critical").length;
    const warningCount =
      brandWarnings.filter((w) => w.warningLevel === "warning").length +
      modelWarnings.filter((w) => w.warningLevel === "warning").length;
    const cautionCount =
      brandWarnings.filter((w) => w.warningLevel === "caution").length +
      modelWarnings.filter((w) => w.warningLevel === "caution").length;

    return {
      thresholds,
      brandWarnings: brandWarnings.sort(
        (a, b) => b.excessPercent - a.excessPercent,
      ),
      modelWarnings: modelWarnings.sort(
        (a, b) => b.excessPercent - a.excessPercent,
      ),
      brandWarningCount: brandWarnings.length,
      modelWarningCount: modelWarnings.length,
      criticalCount,
      warningCount,
      cautionCount,
    };
  }

  getFuelReferences() {
    return vehicleRepository.findAllFuelReferences();
  }

  getFuelReferenceBySegment(segment: Segment) {
    return vehicleRepository.findFuelReferenceBySegment(segment);
  }

  parseFilterQuery(query: any): FilterOptions {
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
      filters.powerType = query.powerType as "纯电" | "插混" | "增程";
    }
    return filters;
  }
}

export const trendAnalysisService = new TrendAnalysisService();
