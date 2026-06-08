export type PowerType = "纯电" | "插混" | "增程";

export type WeightClass = "轻量" | "中等" | "偏重";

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
}

export interface ComparisonResult {
  baseYear: number;
  targetYear: number;
  baseYearAvgWeight: number;
  targetYearAvgWeight: number;
  weightIncreaseKg: number;
  weightIncreasePercent: number;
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
  totalIncreaseKg: number;
  totalIncreasePercent: number;
  firstYear: number;
  lastYear: number;
}

export interface BrandRankingItem {
  brand: string;
  totalIncreaseKg: number;
  totalIncreasePercent: number;
  firstYearAvg: number;
  lastYearAvg: number;
  firstYear: number;
  lastYear: number;
  vehicleCount: number;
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
  totalIncreaseKg: number;
  totalIncreasePercent: number;
  firstYear: number;
  lastYear: number;
}

export interface FilterOptions {
  brand?: string;
  segment?: Segment;
  powerType?: PowerType;
}
