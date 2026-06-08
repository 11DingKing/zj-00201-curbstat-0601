export type PowerType = "纯电" | "插混" | "增程";

export type WeightClass = "轻量" | "中等" | "偏重";

export const WEIGHT_CLASS_RANGES: Record<
  WeightClass,
  { min: number; max: number }
> = {
  轻量: { min: 0, max: 1600 },
  中等: { min: 1600, max: 2000 },
  偏重: { min: 2000, max: Infinity },
};

export const MINIMUM_SAMPLE_SIZE = 5;
export const MINIMUM_DENOMINATOR = 1;
export const MAX_REASONABLE_GROWTH_PERCENT = 100;
export const MIN_REASONABLE_WEIGHT = 500;
export const LIGHT_TRUCK_THRESHOLD = 2500;

export type Segment =
  | "A00级"
  | "A0级"
  | "A级"
  | "B级"
  | "C级"
  | "D级"
  | "紧凑SUV"
  | "中型SUV"
  | "中大型SUV"
  | "大型SUV"
  | "中型MPV"
  | "中大型MPV"
  | "大型MPV"
  | "跑车"
  | "皮卡";

export interface VehicleRecord {
  id?: number;
  modelName: string;
  brand: string;
  segment: Segment;
  launchYear: number;
  curbWeight: number;
  powerType: PowerType;
  createdAt?: string;
}

export interface YearlyStats {
  year: number;
  vehicleCount: number;
  avgCurbWeight: number;
  yearOverYearGrowth: number | null;
  growthKg: number | null;
  isGrowthReliable: boolean;
  reliabilityNote?: string;
}

export interface ComparisonResult {
  baseYear: number;
  targetYear: number;
  baseYearAvgWeight: number;
  targetYearAvgWeight: number;
  baseYearVehicleCount: number;
  targetYearVehicleCount: number;
  weightIncreaseKg: number | null;
  weightIncreasePercent: number | null;
  isReliable: boolean;
  reliabilityNote?: string;
}

export interface WeightClassStats {
  weightClass: WeightClass;
  vehicleCount: number;
  avgCurbWeight: number;
}

export interface PowerTypeStats {
  powerType: PowerType;
  vehicleCount: number;
  avgCurbWeight: number;
  isStatisticallySignificant: boolean;
  reliabilityNote?: string;
}

export interface AbnormalVehicle {
  modelName: string;
  brand: string;
  segment: Segment;
  launchYear: number;
  curbWeight: number;
  powerType: PowerType;
  weightDiffFromLightTruck: number;
}

export interface TrendDataPoint {
  year: number;
  avgCurbWeight: number;
}

export interface BrandTrendDataPoint {
  year: number;
  avgCurbWeight: number;
  vehicleCount: number;
}

export interface BrandWeightTrend {
  brand: string;
  trend: BrandTrendDataPoint[];
  totalIncreaseKg: number | null;
  totalIncreasePercent: number | null;
  firstYear: number;
  lastYear: number;
  isReliable: boolean;
  reliabilityNote?: string;
}

export interface BrandRankingItem {
  brand: string;
  totalIncreaseKg: number | null;
  totalIncreasePercent: number | null;
  firstYearAvg: number;
  lastYearAvg: number;
  firstYear: number;
  lastYear: number;
  vehicleCount: number;
  isReliable: boolean;
  reliabilityNote?: string;
}

export interface SegmentTrendDataPoint {
  year: number;
  avgCurbWeight: number;
  vehicleCount: number;
}

export interface SegmentWeightTrend {
  segment: Segment;
  segmentName: string;
  trend: SegmentTrendDataPoint[];
  totalIncreaseKg: number | null;
  totalIncreasePercent: number | null;
  firstYear: number;
  lastYear: number;
  isReliable: boolean;
  reliabilityNote?: string;
}

export interface FilterOptions {
  brand?: string;
  segment?: Segment;
  powerType?: PowerType;
}
