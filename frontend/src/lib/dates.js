// Small date helpers. Dates travel between the API and the UI as "YYYY-MM-DD" strings.

// "2026-09-01" -> milliseconds since 1970, used as the x value on the chart.
export function dateToTimestamp(isoDate) {
  return Date.parse(`${isoDate}T00:00:00Z`);
}

// Today's local date as "YYYY-MM-DD", e.g. for the `max` of a date input.
export function todayIsoDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}
