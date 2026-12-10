// Data access for the `farms` table. All farm SQL lives here.
import db from "../db/database.js";

// The columns a client is allowed to set (everything except `id`).
export const FARM_FIELDS = [
  "name",
  "owner_name",
  "area_hectares",
  "crop",
  "irrigation_type",
  "automation_installed_on",
];

export function createFarm(farm) {
  const result = db
    .prepare(
      `INSERT INTO farms (name, owner_name, area_hectares, crop, irrigation_type, automation_installed_on)
       VALUES (?, ?, ?, ?, ?, ?)`
    )
    .run(...FARM_FIELDS.map((field) => farm[field]));
  return findFarmById(result.lastInsertRowid);
}

export function findAllFarms(crop) {
  if (crop) {
    return db
      .prepare("SELECT * FROM farms WHERE LOWER(crop) = LOWER(?) ORDER BY name")
      .all(crop);
  }
  return db.prepare("SELECT * FROM farms ORDER BY name").all();
}

export function findFarmById(id) {
  return db.prepare("SELECT * FROM farms WHERE id = ?").get(id);
}

// `changes` comes from validateFarm(), so it holds at least one field and only
// names from FARM_FIELDS. That is what makes building the SET clause safe.
export function updateFarm(id, changes) {
  const fields = Object.keys(changes);
  const setClause = fields.map((field) => `${field} = ?`).join(", ");
  db.prepare(`UPDATE farms SET ${setClause} WHERE id = ?`).run(
    ...fields.map((field) => changes[field]),
    id
  );
  return findFarmById(id);
}
