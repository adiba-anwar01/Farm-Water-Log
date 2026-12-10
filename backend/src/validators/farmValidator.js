// Validates farm request bodies for create (all fields required) and update (partial).
import { FARM_FIELDS } from "../models/farmModel.js";
import HttpError from "../utils/HttpError.js";
import { isValidIsoDate } from "../utils/dates.js";

const IRRIGATION_TYPES = ["flood", "drip", "sprinkler"];

// Each rule returns an error message, or null when the value is valid.
const fieldRules = {
  name: requiredText("name"),
  owner_name: requiredText("owner_name"),
  crop: requiredText("crop"),
  area_hectares: (value) =>
    typeof value === "number" && Number.isFinite(value) && value > 0
      ? null
      : "area_hectares must be a number greater than 0",
  irrigation_type: (value) =>
    IRRIGATION_TYPES.includes(value)
      ? null
      : `irrigation_type must be one of: ${IRRIGATION_TYPES.join(", ")}`,
  automation_installed_on: (value) =>
    isValidIsoDate(value) ? null : "automation_installed_on must be a valid date (YYYY-MM-DD)",
};

function requiredText(field) {
  return (value) =>
    typeof value === "string" && value.trim() !== "" ? null : `${field} is required`;
}

/**
 * Returns a clean farm object containing only known fields.
 * Throws HttpError(422) listing every invalid field.
 * With `partial: true` (PATCH), missing fields are allowed.
 */
export function validateFarm(body, { partial = false } = {}) {
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    throw new HttpError(400, "Request body must be a JSON object");
  }

  const farm = {};
  const errors = [];

  for (const field of FARM_FIELDS) {
    const value = body[field];
    if (partial && value === undefined) {
      continue;
    }
    const error = fieldRules[field](value);
    if (error) {
      errors.push(error);
    } else {
      farm[field] = typeof value === "string" ? value.trim() : value;
    }
  }

  if (errors.length > 0) {
    throw new HttpError(422, errors.join("; "));
  }
  if (partial && Object.keys(farm).length === 0) {
    throw new HttpError(422, `Provide at least one field to update: ${FARM_FIELDS.join(", ")}`);
  }
  return farm;
}
