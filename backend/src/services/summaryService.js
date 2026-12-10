// Baseline, savings and credits for a farm. Uses unflagged readings only.
import { findUnflaggedReadings } from "../models/readingModel.js";

const M3_PER_CREDIT = 1000;

function mean(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function roundTo2(value) {
  return Math.round(value * 100) / 100;
}

export function calculateSummary(farm) {
  const readings = findUnflaggedReadings(farm.id);
  const automationDate = farm.automation_installed_on;

  // Baseline = before the automation date, post = on or after it.
  const baselineVolumes = readings
    .filter((reading) => reading.reading_date < automationDate)
    .map((reading) => reading.volume_m3);
  const postVolumes = readings
    .filter((reading) => reading.reading_date >= automationDate)
    .map((reading) => reading.volume_m3);

  const counts = {
    baseline_readings_count: baselineVolumes.length,
    post_readings_count: postVolumes.length,
  };

  if (baselineVolumes.length === 0 || postVolumes.length === 0) {
    return {
      status: "insufficient_data",
      message: "Both the baseline and post-automation periods need at least one unflagged reading.",
      ...counts,
    };
  }

  const baselineDaily = mean(baselineVolumes);
  const postDaily = mean(postVolumes);
  const reductionPercent =
    baselineDaily === 0 ? 0 : ((baselineDaily - postDaily) / baselineDaily) * 100;
  const waterSaved = Math.max(
    0,
    postVolumes.reduce((sum, volume) => sum + (baselineDaily - volume), 0)
  );

  return {
    status: "ok",
    baseline_daily: roundTo2(baselineDaily),
    post_daily: roundTo2(postDaily),
    reduction_percent: roundTo2(reductionPercent),
    water_saved_m3: roundTo2(waterSaved),
    credits: Math.floor(waterSaved / M3_PER_CREDIT),
    ...counts,
  };
}
