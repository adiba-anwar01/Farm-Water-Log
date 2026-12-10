// Data access for the `meter_readings` table. All reading SQL lives here.
import db from "../db/database.js";

// SQLite stores booleans as 0/1, so convert before sending to the client.
function toReading(row) {
  return { ...row, is_flagged: row.is_flagged === 1 };
}

export function createReading({ farmId, readingDate, volumeM3, source, flagReason }) {
  const result = db
    .prepare(
      `INSERT INTO meter_readings (farm_id, reading_date, volume_m3, source, is_flagged, flag_reason)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(farmId, readingDate, volumeM3, source, flagReason ? 1 : 0, flagReason ?? null);
  const row = db.prepare("SELECT * FROM meter_readings WHERE id = ?").get(result.lastInsertRowid);
  return toReading(row);
}

// Readings sorted by date, optionally limited to a from/to range (inclusive).
export function findReadingsByFarm(farmId, { from, to } = {}) {
  let sql = "SELECT * FROM meter_readings WHERE farm_id = ?";
  const params = [farmId];
  if (from) {
    sql += " AND reading_date >= ?";
    params.push(from);
  }
  if (to) {
    sql += " AND reading_date <= ?";
    params.push(to);
  }
  sql += " ORDER BY reading_date";
  return db.prepare(sql).all(...params).map(toReading);
}

export function readingExistsOnDate(farmId, readingDate) {
  const row = db
    .prepare("SELECT 1 FROM meter_readings WHERE farm_id = ? AND reading_date = ?")
    .get(farmId, readingDate);
  return row !== undefined;
}

export function findVolumesByFarm(farmId) {
  return db
    .prepare("SELECT volume_m3 FROM meter_readings WHERE farm_id = ?")
    .all(farmId)
    .map((row) => row.volume_m3);
}

export function findUnflaggedReadings(farmId) {
  return db
    .prepare(
      "SELECT reading_date, volume_m3 FROM meter_readings WHERE farm_id = ? AND is_flagged = 0"
    )
    .all(farmId);
}
