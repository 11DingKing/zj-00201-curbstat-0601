import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const dataDir = path.join(process.cwd(), "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbName = process.env.CURBSTAT_DB_NAME || "curbstat.db";
const dbPath = path.join(dataDir, dbName);

const db: Database.Database = new Database(dbPath);

db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS vehicle_records (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    model_name TEXT NOT NULL,
    brand TEXT NOT NULL,
    segment TEXT NOT NULL,
    launch_year INTEGER NOT NULL,
    curb_weight INTEGER NOT NULL,
    power_type TEXT NOT NULL CHECK(power_type IN ('纯电', '插混', '增程')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_launch_year ON vehicle_records(launch_year);
  CREATE INDEX IF NOT EXISTS idx_power_type ON vehicle_records(power_type);
  CREATE INDEX IF NOT EXISTS idx_curb_weight ON vehicle_records(curb_weight);
  CREATE INDEX IF NOT EXISTS idx_brand ON vehicle_records(brand);
  CREATE INDEX IF NOT EXISTS idx_segment ON vehicle_records(segment);

  CREATE TABLE IF NOT EXISTS fuel_vehicle_references (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    segment TEXT NOT NULL UNIQUE,
    segment_name TEXT NOT NULL,
    fuel_avg_weight INTEGER NOT NULL,
    typical_models TEXT NOT NULL,
    data_source TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_fuel_segment ON fuel_vehicle_references(segment);
`);

export default db;
