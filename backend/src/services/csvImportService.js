// Imports a CSV of readings one row at a time.
// Good rows are saved, bad rows are skipped and reported back with a reason.
// Because rows are saved as we go, each saved row counts as "stored" for the rows after it.
import HttpError from "../utils/HttpError.js";
import { saveReading } from "./readingService.js";

const EXPECTED_HEADER = "reading_date,volume_m3";

// An empty cell should be rejected, but Number("") is 0, so handle it separately.
function parseVolume(text) {
  return text === "" ? NaN : Number(text);
}

/**
 * Returns { saved, flagged, rejected: [{ row, reason }] }.
 * Row numbers match the line numbers in the file, with the header as row 1.
 */
export function importReadingsCsv(farmId, csvText) {
  const lines = csvText.split(/\r?\n/);
  // \s also removes the invisible byte-order mark that Excel adds at the start of a file.
  const header = lines[0].replace(/\s/g, "").toLowerCase();
  if (header !== EXPECTED_HEADER) {
    throw new HttpError(400, `CSV header must be "${EXPECTED_HEADER}"`);
  }

  const result = { saved: 0, flagged: 0, rejected: [] };

  lines.slice(1).forEach((line, index) => {
    const row = index + 2; // +1 for the header, +1 because line numbers start at 1
    if (line.trim() === "") {
      return;
    }

    const cells = line.split(",").map((cell) => cell.trim());
    if (cells.length !== 2) {
      result.rejected.push({ row, reason: `Expected 2 columns (${EXPECTED_HEADER})` });
      return;
    }

    const [readingDate, volumeText] = cells;
    const { reading, rejection } = saveReading(farmId, {
      readingDate,
      volumeM3: parseVolume(volumeText),
      source: "csv",
    });

    if (rejection) {
      result.rejected.push({ row, reason: rejection.message });
      return;
    }

    result.saved += 1;
    if (reading.is_flagged) {
      result.flagged += 1;
    }
  });

  return result;
}
