// Opens the SQLite database and creates the tables on first run.
// Uses Node's built-in `node:sqlite` module, so no native driver is needed.
import { DatabaseSync } from "node:sqlite";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = process.env.DB_PATH || path.join(currentDir, "..", "..", "farm_water_log.db");

const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS farms (
    id                      INTEGER PRIMARY KEY AUTOINCREMENT,
    name                    TEXT    NOT NULL,
    owner_name              TEXT    NOT NULL,
    area_hectares           REAL    NOT NULL CHECK (area_hectares > 0),
    crop                    TEXT    NOT NULL,
    irrigation_type         TEXT    NOT NULL CHECK (irrigation_type IN ('flood', 'drip', 'sprinkler')),
    automation_installed_on TEXT    NOT NULL
  );

  CREATE TABLE IF NOT EXISTS meter_readings (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    farm_id      INTEGER NOT NULL REFERENCES farms(id) ON DELETE CASCADE,
    reading_date TEXT    NOT NULL,
    volume_m3    REAL    NOT NULL CHECK (volume_m3 >= 0),
    source       TEXT    NOT NULL CHECK (source IN ('manual', 'csv')),
    is_flagged   INTEGER NOT NULL DEFAULT 0,
    flag_reason  TEXT,
    UNIQUE (farm_id, reading_date)
  );
`);

export default db;
