// Turning numbers and dates into text for the screen.

export function formatNumber(value, maximumFractionDigits = 1) {
  return value.toLocaleString("en-IN", { maximumFractionDigits });
}

// "2026-09-01" -> "1 Sep 2026". Read as UTC so the day never shifts with the user's time zone.
export function formatDate(isoDate) {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}
