import fs from "fs";
import path from "path";
import { beforeAll, afterAll } from "vitest";

process.env.CURBSTAT_DB_NAME = "curbstat_test.db";

const testDbPath = path.join(process.cwd(), "data", "curbstat_test.db");
const testDbShmPath = testDbPath + "-shm";
const testDbWalPath = testDbPath + "-wal";

function cleanTestDb() {
  [testDbPath, testDbShmPath, testDbWalPath].forEach((p) => {
    if (fs.existsSync(p)) {
      fs.unlinkSync(p);
    }
  });
}

beforeAll(() => {
  cleanTestDb();
});

afterAll(() => {
  cleanTestDb();
});
