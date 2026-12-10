// Reading endpoints, mounted under /farms/:id
import { Router } from "express";
import multer from "multer";
import loadFarm from "../middleware/loadFarm.js";
import { findReadingsByFarm } from "../models/readingModel.js";
import { importReadingsCsv } from "../services/csvImportService.js";
import { saveReading } from "../services/readingService.js";
import { calculateSummary } from "../services/summaryService.js";
import HttpError from "../utils/HttpError.js";
import { isValidIsoDate } from "../utils/dates.js";

const router = Router({ mergeParams: true });

// Keep uploaded CSVs in memory; 1 MB is plenty for daily readings.
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 1024 * 1024 } });

router.post("/readings", loadFarm, (req, res) => {
  const { reading, rejection } = saveReading(req.farm.id, {
    readingDate: req.body?.reading_date,
    volumeM3: req.body?.volume_m3,
    source: "manual",
  });
  if (rejection) {
    throw new HttpError(rejection.status, rejection.message);
  }
  res.status(201).json(reading);
});

router.get("/readings", loadFarm, (req, res) => {
  const { from, to } = req.query;
  for (const [name, value] of Object.entries({ from, to })) {
    if (value !== undefined && !isValidIsoDate(value)) {
      throw new HttpError(422, `'${name}' must be a valid date (YYYY-MM-DD)`);
    }
  }
  res.json(findReadingsByFarm(req.farm.id, { from, to }));
});

router.post("/readings/upload", loadFarm, upload.single("file"), (req, res) => {
  if (!req.file) {
    throw new HttpError(400, "Attach a CSV file in the 'file' form field");
  }
  res.json(importReadingsCsv(req.farm.id, req.file.buffer.toString("utf-8")));
});

router.get("/summary", loadFarm, (req, res) => {
  res.json(calculateSummary(req.farm));
});

export default router;
