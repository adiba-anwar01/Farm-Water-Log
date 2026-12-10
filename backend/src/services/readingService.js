// Data-quality rules for meter readings.
// Both the single-reading endpoint and the CSV import go through saveReading(),
// so a reading is always checked the same way no matter how it arrives.
import {
  createReading,
  findVolumesByFarm,
  readingExistsOnDate,
} from "../models/readingModel.js";
import { isValidIsoDate, todayIsoDate } from "../utils/dates.js";

// A reading is flagged when it is more than FLAG_MULTIPLIER × the farm's median,
// but only once the farm has enough readings for the median to mean something.
const FLAG_MULTIPLIER = 3;
const MIN_READINGS_FOR_FLAG_CHECK = 5;

function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[middle - 1] + sorted[middle]) / 2 : sorted[middle];
}

// Returns { status, message } if the reading must not be stored, otherwise null.
function findRejection(farmId, readingDate, volumeM3) {
  if (readingDate === undefined || readingDate === "") {
    return { status: 422, message: "reading_date is required" };
  }
  if (!isValidIsoDate(readingDate)) {
    return { status: 422, message: `Invalid date "${readingDate}" (expected YYYY-MM-DD)` };
  }
  if (typeof volumeM3 !== "number" || !Number.isFinite(volumeM3)) {
    return { status: 422, message: "volume_m3 must be a number" };
  }
  if (volumeM3 < 0) {
    return { status: 422, message: `Negative volume ${volumeM3} m³` };
  }
  if (readingDate > todayIsoDate()) {
    return { status: 422, message: `Date ${readingDate} is in the future` };
  }
  if (readingExistsOnDate(farmId, readingDate)) {
    return { status: 409, message: `Duplicate date ${readingDate}` };
  }
  return null;
}

// Returns a readable reason if the volume looks suspiciously high, otherwise null.
function findFlagReason(farmId, volumeM3) {
  const storedVolumes = findVolumesByFarm(farmId);
  if (storedVolumes.length < MIN_READINGS_FOR_FLAG_CHECK) {
    return null;
  }

  const farmMedian = median(storedVolumes);
  if (volumeM3 <= FLAG_MULTIPLIER * farmMedian) {
    return null;
  }
  return (
    `Over ${FLAG_MULTIPLIER}× farm median ` +
    `(${volumeM3.toFixed(1)} m³ vs median ${farmMedian.toFixed(1)} m³)`
  );
}

/**
 * Checks one reading and stores it if it is acceptable.
 * Returns { reading } when it was saved (flagged or not), or { rejection } when it was not.
 */
export function saveReading(farmId, { readingDate, volumeM3, source }) {
  const rejection = findRejection(farmId, readingDate, volumeM3);
  if (rejection) {
    return { rejection };
  }

  const flagReason = findFlagReason(farmId, volumeM3);
  const reading = createReading({ farmId, readingDate, volumeM3, source, flagReason });
  return { reading };
}
