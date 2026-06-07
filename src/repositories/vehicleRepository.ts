import db from '../database';
import { VehicleRecord, PowerType } from '../types';

export class VehicleRepository {
  create(record: Omit<VehicleRecord, 'id' | 'createdAt'>): number {
    const stmt = db.prepare(`
      INSERT INTO vehicle_records (model_name, launch_year, curb_weight, power_type)
      VALUES (@modelName, @launchYear, @curbWeight, @powerType)
    `);
    const result = stmt.run({
      modelName: record.modelName,
      launchYear: record.launchYear,
      curbWeight: record.curbWeight,
      powerType: record.powerType,
    });
    return Number(result.lastInsertRowid);
  }

  bulkCreate(records: Array<Omit<VehicleRecord, 'id' | 'createdAt'>>): void {
    const insertMany = db.transaction((recs: typeof records) => {
      const stmt = db.prepare(`
        INSERT INTO vehicle_records (model_name, launch_year, curb_weight, power_type)
        VALUES (@modelName, @launchYear, @curbWeight, @powerType)
      `);
      for (const rec of recs) {
        stmt.run({
          modelName: rec.modelName,
          launchYear: rec.launchYear,
          curbWeight: rec.curbWeight,
          powerType: rec.powerType,
        });
      }
    });
    insertMany(records);
  }

  findAll(): VehicleRecord[] {
    const stmt = db.prepare(`
      SELECT id, model_name as modelName, launch_year as launchYear,
             curb_weight as curbWeight, power_type as powerType,
             created_at as createdAt
      FROM vehicle_records
      ORDER BY launch_year DESC, curb_weight DESC
    `);
    return stmt.all() as VehicleRecord[];
  }

  findByYear(year: number): VehicleRecord[] {
    const stmt = db.prepare(`
      SELECT id, model_name as modelName, launch_year as launchYear,
             curb_weight as curbWeight, power_type as powerType,
             created_at as createdAt
      FROM vehicle_records
      WHERE launch_year = ?
      ORDER BY curb_weight DESC
    `);
    return stmt.all(year) as VehicleRecord[];
  }

  findByPowerType(powerType: PowerType): VehicleRecord[] {
    const stmt = db.prepare(`
      SELECT id, model_name as modelName, launch_year as launchYear,
             curb_weight as curbWeight, power_type as powerType,
             created_at as createdAt
      FROM vehicle_records
      WHERE power_type = ?
      ORDER BY launch_year DESC, curb_weight DESC
    `);
    return stmt.all(powerType) as VehicleRecord[];
  }

  getYearlyAverageWeights(): Array<{ year: number; avgWeight: number; count: number }> {
    const stmt = db.prepare(`
      SELECT launch_year as year,
             ROUND(AVG(curb_weight), 1) as avgWeight,
             COUNT(*) as count
      FROM vehicle_records
      GROUP BY launch_year
      ORDER BY launch_year ASC
    `);
    return stmt.all() as Array<{ year: number; avgWeight: number; count: number }>;
  }

  getAverageWeightByYear(year: number): { avgWeight: number; count: number } | null {
    const stmt = db.prepare(`
      SELECT ROUND(AVG(curb_weight), 1) as avgWeight, COUNT(*) as count
      FROM vehicle_records
      WHERE launch_year = ?
    `);
    const result = stmt.get(year) as { avgWeight: number | null; count: number };
    if (result.count === 0) return null;
    return { avgWeight: result.avgWeight || 0, count: result.count };
  }

  getAverageWeightByPowerType(): Array<{ powerType: PowerType; avgWeight: number; count: number }> {
    const stmt = db.prepare(`
      SELECT power_type as powerType,
             ROUND(AVG(curb_weight), 1) as avgWeight,
             COUNT(*) as count
      FROM vehicle_records
      GROUP BY power_type
      ORDER BY avgWeight DESC
    `);
    return stmt.all() as Array<{ powerType: PowerType; avgWeight: number; count: number }>;
  }

  getVehiclesHeavierThan(weightThreshold: number): VehicleRecord[] {
    const stmt = db.prepare(`
      SELECT id, model_name as modelName, launch_year as launchYear,
             curb_weight as curbWeight, power_type as powerType,
             created_at as createdAt
      FROM vehicle_records
      WHERE curb_weight > ?
      ORDER BY curb_weight DESC
    `);
    return stmt.all(weightThreshold) as VehicleRecord[];
  }

  getVehiclesByWeightRange(minWeight: number, maxWeight: number): VehicleRecord[] {
    const stmt = db.prepare(`
      SELECT id, model_name as modelName, launch_year as launchYear,
             curb_weight as curbWeight, power_type as powerType,
             created_at as createdAt
      FROM vehicle_records
      WHERE curb_weight >= ? AND curb_weight <= ?
      ORDER BY curb_weight DESC
    `);
    return stmt.all(minWeight, maxWeight) as VehicleRecord[];
  }

  getWeightDistribution(): Array<{ weightBucket: string; count: number }> {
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
      GROUP BY weightBucket
      ORDER BY MIN(curb_weight)
    `);
    return stmt.all() as Array<{ weightBucket: string; count: number }>;
  }

  deleteAll(): void {
    db.prepare('DELETE FROM vehicle_records').run();
  }

  count(): number {
    const stmt = db.prepare('SELECT COUNT(*) as count FROM vehicle_records');
    const result = stmt.get() as { count: number };
    return result.count;
  }

  getMinYear(): number | null {
    const stmt = db.prepare('SELECT MIN(launch_year) as minYear FROM vehicle_records');
    const result = stmt.get() as { minYear: number | null };
    return result.minYear;
  }

  getMaxYear(): number | null {
    const stmt = db.prepare('SELECT MAX(launch_year) as maxYear FROM vehicle_records');
    const result = stmt.get() as { maxYear: number | null };
    return result.maxYear;
  }
}

export const vehicleRepository = new VehicleRepository();
