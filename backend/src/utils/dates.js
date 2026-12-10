// Dates are stored and compared as "YYYY-MM-DD" strings.
// This format sorts correctly as text, so no date library is needed.

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// True for a real calendar date in YYYY-MM-DD format (rejects "2026-02-30").
export function isValidIsoDate(value) {
  if (typeof value !== "string" || !ISO_DATE_PATTERN.test(value)) {
    return false;
  }
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

// Today's date on the server, in local time, as YYYY-MM-DD.
export function todayIsoDate() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}
