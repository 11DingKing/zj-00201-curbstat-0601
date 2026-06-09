import db from "../database";
import {
  VehicleRecord,
  PowerType,
  Segment,
  FilterOptions,
  FuelVehicleReference,
} from "../types";

const VALID_SEGMENTS: Segment[] = [
  "A00级",
  "A0级",
  "A级",
  "B级",
  "C级",
  "D级",
  "紧凑SUV",
  "中型SUV",
  "中大型SUV",
  "大型SUV",
  "中型MPV",
  "中大型MPV",
  "大型MPV",
  "跑车",
  "皮卡",
];

function buildWhereClause(filters?: FilterOptions): {
  clause: string;
  params: any[];
} {
  const conditions: string[] = [];
  const params: any[] = [];

  if (filters?.brand) {
    conditions.push("brand = ?");
    params.push(filters.brand);
  }
  if (filters?.segment) {
    conditions.push("segment = ?");
    params.push(filters.segment);
  }
  if (filters?.powerType) {
    conditions.push("power_type = ?");
    params.push(filters.powerType);
  }

  return {
    clause: conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
    params,
  };
}

export class VehicleRepository {
  create(record: Omit<VehicleRecord, "id" | "createdAt">): number {
    const stmt = db.prepare(`
      INSERT INTO vehicle_records (model_name, brand, segment, launch_year, curb_weight, power_type)
      VALUES (@modelName, @brand, @segment, @launchYear, @curbWeight, @powerType)
    `);
    const result = stmt.run({
      modelName: record.modelName,
      brand: record.brand,
      segment: record.segment,
      launchYear: record.launchYear,
      curbWeight: record.curbWeight,
      powerType: record.powerType,
    });
    return Number(result.lastInsertRowid);
  }

  bulkCreate(records: Array<Omit<VehicleRecord, "id" | "createdAt">>): void {
    const insertMany = db.transaction((recs: typeof records) => {
      const stmt = db.prepare(`
        INSERT INTO vehicle_records (model_name, brand, segment, launch_year, curb_weight, power_type)
        VALUES (@modelName, @brand, @segment, @launchYear, @curbWeight, @powerType)
      `);
      for (const rec of recs) {
        stmt.run({
          modelName: rec.modelName,
          brand: rec.brand,
          segment: rec.segment,
          launchYear: rec.launchYear,
          curbWeight: rec.curbWeight,
          powerType: rec.powerType,
        });
      }
    });
    insertMany(records);
  }

  findAll(filters?: FilterOptions): VehicleRecord[] {
    const { clause, params } = buildWhereClause(filters);
    const stmt = db.prepare(`
      SELECT id, model_name as modelName, brand, segment, launch_year as launchYear,
             curb_weight as curbWeight, power_type as powerType,
             created_at as createdAt
      FROM vehicle_records
      ${clause}
      ORDER BY launch_year DESC, curb_weight DESC
    `);
    return stmt.all(...params) as VehicleRecord[];
  }

  findByYear(year: number, filters?: FilterOptions): VehicleRecord[] {
    const conditions: string[] = ["launch_year = ?"];
    const params: any[] = [year];
    if (filters?.brand) {
      conditions.push("brand = ?");
      params.push(filters.brand);
    }
    if (filters?.segment) {
      conditions.push("segment = ?");
      params.push(filters.segment);
    }
    if (filters?.powerType) {
      conditions.push("power_type = ?");
      params.push(filters.powerType);
    }
    const whereClause = `WHERE ${conditions.join(" AND ")}`;
    const stmt = db.prepare(`
      SELECT id, model_name as modelName, brand, segment, launch_year as launchYear,
             curb_weight as curbWeight, power_type as powerType,
             created_at as createdAt
      FROM vehicle_records
      ${whereClause}
      ORDER BY curb_weight DESC
    `);
    return stmt.all(...params) as VehicleRecord[];
  }

  findByPowerType(
    powerType: PowerType,
    filters?: FilterOptions,
  ): VehicleRecord[] {
    const conditions: string[] = ["power_type = ?"];
    const params: any[] = [powerType];
    if (filters?.brand) {
      conditions.push("brand = ?");
      params.push(filters.brand);
    }
    if (filters?.segment) {
      conditions.push("segment = ?");
      params.push(filters.segment);
    }
    const whereClause = `WHERE ${conditions.join(" AND ")}`;
    const stmt = db.prepare(`
      SELECT id, model_name as modelName, brand, segment, launch_year as launchYear,
             curb_weight as curbWeight, power_type as powerType,
             created_at as createdAt
      FROM vehicle_records
      ${whereClause}
      ORDER BY launch_year DESC, curb_weight DESC
    `);
    return stmt.all(...params) as VehicleRecord[];
  }

  findByBrand(brand: string, filters?: FilterOptions): VehicleRecord[] {
    const conditions: string[] = ["brand = ?"];
    const params: any[] = [brand];
    if (filters?.segment) {
      conditions.push("segment = ?");
      params.push(filters.segment);
    }
    if (filters?.powerType) {
      conditions.push("power_type = ?");
      params.push(filters.powerType);
    }
    const whereClause = `WHERE ${conditions.join(" AND ")}`;
    const stmt = db.prepare(`
      SELECT id, model_name as modelName, brand, segment, launch_year as launchYear,
             curb_weight as curbWeight, power_type as powerType,
             created_at as createdAt
      FROM vehicle_records
      ${whereClause}
      ORDER BY launch_year DESC, curb_weight DESC
    `);
    return stmt.all(...params) as VehicleRecord[];
  }

  findBySegment(segment: Segment, filters?: FilterOptions): VehicleRecord[] {
    const conditions: string[] = ["segment = ?"];
    const params: any[] = [segment];
    if (filters?.brand) {
      conditions.push("brand = ?");
      params.push(filters.brand);
    }
    if (filters?.powerType) {
      conditions.push("power_type = ?");
      params.push(filters.powerType);
    }
    const whereClause = `WHERE ${conditions.join(" AND ")}`;
    const stmt = db.prepare(`
      SELECT id, model_name as modelName, brand, segment, launch_year as launchYear,
             curb_weight as curbWeight, power_type as powerType,
             created_at as createdAt
      FROM vehicle_records
      ${whereClause}
      ORDER BY launch_year DESC, curb_weight DESC
    `);
    return stmt.all(...params) as VehicleRecord[];
  }

  getYearlyAverageWeights(
    filters?: FilterOptions,
  ): Array<{ year: number; avgWeight: number; count: number }> {
    const { clause, params } = buildWhereClause(filters);
    const stmt = db.prepare(`
      SELECT launch_year as year,
             ROUND(AVG(curb_weight), 1) as avgWeight,
             COUNT(*) as count
      FROM vehicle_records
      ${clause}
      GROUP BY launch_year
      ORDER BY launch_year ASC
    `);
    return stmt.all(...params) as Array<{
      year: number;
      avgWeight: number;
      count: number;
    }>;
  }

  getAverageWeightByYear(
    year: number,
    filters?: FilterOptions,
  ): { avgWeight: number; count: number } | null {
    const conditions: string[] = ["launch_year = ?"];
    const params: any[] = [year];
    if (filters?.brand) {
      conditions.push("brand = ?");
      params.push(filters.brand);
    }
    if (filters?.segment) {
      conditions.push("segment = ?");
      params.push(filters.segment);
    }
    if (filters?.powerType) {
      conditions.push("power_type = ?");
      params.push(filters.powerType);
    }
    const whereClause = `WHERE ${conditions.join(" AND ")}`;
    const stmt = db.prepare(`
      SELECT ROUND(AVG(curb_weight), 1) as avgWeight, COUNT(*) as count
      FROM vehicle_records
      ${whereClause}
    `);
    const result = stmt.get(...params) as {
      avgWeight: number | null;
      count: number;
    };
    if (result.count === 0) return null;
    return { avgWeight: result.avgWeight || 0, count: result.count };
  }

  getAverageWeightByPowerType(
    filters?: FilterOptions,
  ): Array<{ powerType: PowerType; avgWeight: number; count: number }> {
    const { clause, params } = buildWhereClause(filters);
    const stmt = db.prepare(`
      SELECT power_type as powerType,
             ROUND(AVG(curb_weight), 1) as avgWeight,
             COUNT(*) as count
      FROM vehicle_records
      ${clause}
      GROUP BY power_type
      ORDER BY avgWeight DESC
    `);
    return stmt.all(...params) as Array<{
      powerType: PowerType;
      avgWeight: number;
      count: number;
    }>;
  }

  getVehiclesHeavierThan(
    weightThreshold: number,
    filters?: FilterOptions,
  ): VehicleRecord[] {
    const conditions: string[] = ["curb_weight > ?"];
    const params: any[] = [weightThreshold];
    if (filters?.brand) {
      conditions.push("brand = ?");
      params.push(filters.brand);
    }
    if (filters?.segment) {
      conditions.push("segment = ?");
      params.push(filters.segment);
    }
    if (filters?.powerType) {
      conditions.push("power_type = ?");
      params.push(filters.powerType);
    }
    const whereClause = `WHERE ${conditions.join(" AND ")}`;
    const stmt = db.prepare(`
      SELECT id, model_name as modelName, brand, segment, launch_year as launchYear,
             curb_weight as curbWeight, power_type as powerType,
             created_at as createdAt
      FROM vehicle_records
      ${whereClause}
      ORDER BY curb_weight DESC
    `);
    return stmt.all(...params) as VehicleRecord[];
  }

  getVehiclesByWeightRange(
    minWeight: number,
    maxWeight: number,
    filters?: FilterOptions,
  ): VehicleRecord[] {
    const conditions: string[] = ["curb_weight >= ?", "curb_weight < ?"];
    const params: any[] = [minWeight, maxWeight];
    if (filters?.brand) {
      conditions.push("brand = ?");
      params.push(filters.brand);
    }
    if (filters?.segment) {
      conditions.push("segment = ?");
      params.push(filters.segment);
    }
    if (filters?.powerType) {
      conditions.push("power_type = ?");
      params.push(filters.powerType);
    }
    const whereClause = `WHERE ${conditions.join(" AND ")}`;
    const stmt = db.prepare(`
      SELECT id, model_name as modelName, brand, segment, launch_year as launchYear,
             curb_weight as curbWeight, power_type as powerType,
             created_at as createdAt
      FROM vehicle_records
      ${whereClause}
      ORDER BY curb_weight DESC
    `);
    return stmt.all(...params) as VehicleRecord[];
  }

  getWeightDistribution(
    filters?: FilterOptions,
  ): Array<{ weightBucket: string; count: number }> {
    const { clause, params } = buildWhereClause(filters);
    const stmt = db.prepare(`
      SELECT
        CASE
          WHEN curb_weight < 1500 THEN '< 1500kg'
          WHEN curb_weight >= 1500 AND curb_weight < 1800 THEN '1500-1800kg'
          WHEN curb_weight >= 1800 AND curb_weight < 2100 THEN '1800-2100kg'
          WHEN curb_weight >= 2100 AND curb_weight < 2500 THEN '2100-2500kg'
          ELSE '>= 2500kg'
        END as weightBucket,
        COUNT(*) as count
      FROM vehicle_records
      ${clause}
      GROUP BY weightBucket
      ORDER BY MIN(curb_weight)
    `);
    return stmt.all(...params) as Array<{
      weightBucket: string;
      count: number;
    }>;
  }

  getAllBrands(): string[] {
    const stmt = db.prepare(`
      SELECT DISTINCT brand
      FROM vehicle_records
      ORDER BY brand ASC
    `);
    const result = stmt.all() as Array<{ brand: string }>;
    return result.map((r) => r.brand);
  }

  getAllSegments(): Segment[] {
    const stmt = db.prepare(`
      SELECT DISTINCT segment
      FROM vehicle_records
      ORDER BY segment ASC
    `);
    const result = stmt.all() as Array<{ segment: Segment }>;
    return result.map((r) => r.segment);
  }

  getBrandsWithMultipleYears(): Array<{
    brand: string;
    yearCount: number;
    minYear: number;
    maxYear: number;
  }> {
    const stmt = db.prepare(`
      SELECT brand,
             COUNT(DISTINCT launch_year) as yearCount,
             MIN(launch_year) as minYear,
             MAX(launch_year) as maxYear
      FROM vehicle_records
      GROUP BY brand
      HAVING yearCount >= 2
      ORDER BY yearCount DESC, brand ASC
    `);
    return stmt.all() as Array<{
      brand: string;
      yearCount: number;
      minYear: number;
      maxYear: number;
    }>;
  }

  getYearlyAverageWeightsByBrand(
    brand: string,
  ): Array<{ year: number; avgWeight: number; count: number }> {
    const stmt = db.prepare(`
      SELECT launch_year as year,
             ROUND(AVG(curb_weight), 1) as avgWeight,
             COUNT(*) as count
      FROM vehicle_records
      WHERE brand = ?
      GROUP BY launch_year
      ORDER BY launch_year ASC
    `);
    return stmt.all(brand) as Array<{
      year: number;
      avgWeight: number;
      count: number;
    }>;
  }

  getSegmentsWithMultipleYears(): Array<{
    segment: Segment;
    yearCount: number;
    minYear: number;
    maxYear: number;
  }> {
    const stmt = db.prepare(`
      SELECT segment,
             COUNT(DISTINCT launch_year) as yearCount,
             MIN(launch_year) as minYear,
             MAX(launch_year) as maxYear
      FROM vehicle_records
      GROUP BY segment
      HAVING yearCount >= 2
      ORDER BY yearCount DESC, segment ASC
    `);
    return stmt.all() as Array<{
      segment: Segment;
      yearCount: number;
      minYear: number;
      maxYear: number;
    }>;
  }

  getYearlyAverageWeightsBySegment(
    segment: Segment,
  ): Array<{ year: number; avgWeight: number; count: number }> {
    const stmt = db.prepare(`
      SELECT launch_year as year,
             ROUND(AVG(curb_weight), 1) as avgWeight,
             COUNT(*) as count
      FROM vehicle_records
      WHERE segment = ?
      GROUP BY launch_year
      ORDER BY launch_year ASC
    `);
    return stmt.all(segment) as Array<{
      year: number;
      avgWeight: number;
      count: number;
    }>;
  }

  deleteAll(): void {
    db.prepare("DELETE FROM vehicle_records").run();
  }

  count(filters?: FilterOptions): number {
    const { clause, params } = buildWhereClause(filters);
    const stmt = db.prepare(
      `SELECT COUNT(*) as count FROM vehicle_records ${clause}`,
    );
    const result = stmt.get(...params) as { count: number };
    return result.count;
  }

  getMinYear(filters?: FilterOptions): number | null {
    const { clause, params } = buildWhereClause(filters);
    const stmt = db.prepare(
      `SELECT MIN(launch_year) as minYear FROM vehicle_records ${clause}`,
    );
    const result = stmt.get(...params) as { minYear: number | null };
    return result.minYear;
  }

  getMaxYear(filters?: FilterOptions): number | null {
    const { clause, params } = buildWhereClause(filters);
    const stmt = db.prepare(
      `SELECT MAX(launch_year) as maxYear FROM vehicle_records ${clause}`,
    );
    const result = stmt.get(...params) as { maxYear: number | null };
    return result.maxYear;
  }

  isValidSegment(segment: string): segment is Segment {
    return VALID_SEGMENTS.includes(segment as Segment);
  }

  createFuelReference(
    record: Omit<FuelVehicleReference, "id" | "createdAt">,
  ): number {
    const stmt = db.prepare(`
      INSERT INTO fuel_vehicle_references (segment, segment_name, fuel_avg_weight, typical_models, data_source)
      VALUES (@segment, @segmentName, @fuelAvgWeight, @typicalModels, @dataSource)
    `);
    const result = stmt.run({
      segment: record.segment,
      segmentName: record.segmentName,
      fuelAvgWeight: record.fuelAvgWeight,
      typicalModels: record.typicalModels,
      dataSource: record.dataSource,
    });
    return Number(result.lastInsertRowid);
  }

  bulkCreateFuelReferences(
    records: Array<Omit<FuelVehicleReference, "id" | "createdAt">>,
  ): void {
    const insertMany = db.transaction((recs: typeof records) => {
      const stmt = db.prepare(`
        INSERT OR REPLACE INTO fuel_vehicle_references (segment, segment_name, fuel_avg_weight, typical_models, data_source)
        VALUES (@segment, @segmentName, @fuelAvgWeight, @typicalModels, @dataSource)
      `);
      for (const rec of recs) {
        stmt.run({
          segment: rec.segment,
          segmentName: rec.segmentName,
          fuelAvgWeight: rec.fuelAvgWeight,
          typicalModels: rec.typicalModels,
          dataSource: rec.dataSource,
        });
      }
    });
    insertMany(records);
  }

  findAllFuelReferences(): FuelVehicleReference[] {
    const stmt = db.prepare(`
      SELECT id, segment, segment_name as segmentName, fuel_avg_weight as fuelAvgWeight,
             typical_models as typicalModels, data_source as dataSource,
             created_at as createdAt
      FROM fuel_vehicle_references
      ORDER BY segment ASC
    `);
    return stmt.all() as FuelVehicleReference[];
  }

  findFuelReferenceBySegment(segment: Segment): FuelVehicleReference | null {
    const stmt = db.prepare(`
      SELECT id, segment, segment_name as segmentName, fuel_avg_weight as fuelAvgWeight,
             typical_models as typicalModels, data_source as dataSource,
             created_at as createdAt
      FROM fuel_vehicle_references
      WHERE segment = ?
    `);
    const result = stmt.get(segment) as FuelVehicleReference | undefined;
    return result || null;
  }

  countFuelReferences(): number {
    const stmt = db.prepare(
      "SELECT COUNT(*) as count FROM fuel_vehicle_references",
    );
    const result = stmt.get() as { count: number };
    return result.count;
  }

  deleteAllFuelReferences(): void {
    db.prepare("DELETE FROM fuel_vehicle_references").run();
  }
}

export const vehicleRepository = new VehicleRepository();
