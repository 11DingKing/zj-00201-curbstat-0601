export type PowerType = '纯电' | '插混' | '增程';

export type WeightClass = '轻量' | '中等' | '偏重';

export interface VehicleRecord {
  id?: number;
  modelName: string;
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
  launchYear: number;
  curbWeight: number;
  powerType: PowerType;
  weightDiffFromLightTruck: number;
}

export interface TrendDataPoint {
  year: number;
  avgCurbWeight: number;
}
