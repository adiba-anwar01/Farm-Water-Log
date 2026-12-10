# Farm Water Log

A small full-stack app that records a farm's daily water use and calculates how much water
it saved after irrigation automation was installed.

You can register farms, log daily meter readings (one at a time or by CSV upload) and see a
summary of baseline use, post-automation use, water saved and credits earned.

| Part        | Stack                                                       |
| ----------- | ----------------------------------------------------------- |
| `backend/`  | Node.js + Express, SQLite (Node's built-in `node:sqlite`)    |
| `frontend/` | React (JavaScript) + Vite, Tailwind CSS, shadcn/ui, Recharts |

### Why Node.js + Express

The brief prefers FastAPI but allows Node/Express. I chose Node because it is the stack I work
in most and can deliver with the most confidence in the time available. It also suits this
project well:

- **One language end to end.** The backend and frontend are both JavaScript, so conventions
  such as date handling (`YYYY-MM-DD` strings) and validation rules read the same on both sides.
- **Zero-setup database.** Node 22+ ships with SQLite built in (`node:sqlite`), so there is no
  database server or native driver to install, and the app runs from a fresh clone with
  `npm install`.
- **Small and explicit.** Express keeps the request flow easy to follow: route → service →
  model, with validation in one service and errors turned into JSON in one handler.

The frontend uses plain JavaScript rather than TypeScript to keep a single, simple toolchain
across the project.

---

## Setup and run

**Requirement:** [Node.js](https://nodejs.org/) **22.13 or newer** (it includes the built-in
SQLite module, so there is no database to install).

Open two terminals from the project root.

**1. Backend** (runs on http://localhost:8000)

```bash
cd backend
npm install
npm start
```

The SQLite database file `backend/farm_water_log.db` is created automatically on first run.
Delete it to start again with an empty database.

**2. Frontend** (runs on http://localhost:5173)

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 in the browser.

To check the frontend code for problems, run `npm run lint` inside `frontend/`.

### Try it with the sample data

1. Click **Add farm** and enter: Green Acres · R. Sharma · 4.5 ha · sugarcane · drip ·
   automation installed on 2026-09-01.
2. Open the farm, click **Add readings** and upload `sample-data/green_acres_readings.csv`.
3. Go back to the farm to see the summary, chart and readings.

### Optional settings

| Variable       | Where    | Default                        |
| -------------- | -------- | ------------------------------ |
| `PORT`         | backend  | `8000`                         |
| `DB_PATH`      | backend  | `backend/farm_water_log.db`    |
| `VITE_API_URL` | frontend | `http://localhost:8000`        |

---

## Project structure

```
backend/src/
├── server.js                  # starts the HTTP server
├── app.js                     # Express app, routes, single JSON error handler
├── db/database.js             # opens SQLite and creates the tables
├── models/                    # all SQL queries (farmModel, readingModel)
├── middleware/loadFarm.js     # finds the farm from :id or returns 404
├── routes/                    # farmRoutes, readingRoutes (HTTP only, no business logic)
├── services/
│   ├── readingService.js      # ALL reading validation and flag rules (one place)
│   ├── csvImportService.js    # row-by-row CSV import
│   └── summaryService.js      # baseline, savings and credits maths
├── validators/farmValidator.js
└── utils/                     # HttpError, date helpers

frontend/src/
├── api/client.js              # every call to the backend
├── hooks/useAsync.js          # loading / error / data state for API calls
├── lib/                       # formatting, date and form validation helpers
├── pages/                     # FarmsListPage, FarmDetailPage, AddReadingsPage
└── components/
    ├── farms/                 # farms table, crop filter, Add farm dialog
    ├── farm-detail/           # summary cards, chart, readings table
    ├── add-readings/          # single reading form, CSV upload and result
    └── ui/                    # shadcn/ui components (generated)
```

---

## Data model

**Farm**

| Field                     | Type    | Rules                                  |
| ------------------------- | ------- | -------------------------------------- |
| `id`                      | integer | primary key                            |
| `name`                    | text    | required                               |
| `owner_name`              | text    | required                               |
| `area_hectares`           | real    | must be > 0                            |
| `crop`                    | text    | required, free text (e.g. wheat)       |
| `irrigation_type`         | text    | `flood`, `drip` or `sprinkler`         |
| `automation_installed_on` | date    | `YYYY-MM-DD`                           |

**MeterReading**

| Field          | Type    | Rules                                       |
| -------------- | ------- | ------------------------------------------- |
| `id`           | integer | primary key                                 |
| `farm_id`      | integer | references `farms.id`                       |
| `reading_date` | date    | `YYYY-MM-DD`, unique per farm               |
| `volume_m3`    | real    | cubic metres used that day, must be ≥ 0     |
| `source`       | text    | `manual` or `csv`                           |
| `is_flagged`   | boolean | true when the volume looks suspicious       |
| `flag_reason`  | text    | readable reason, `null` when not flagged    |

A `UNIQUE (farm_id, reading_date)` constraint also stops duplicates at the database level.

---

## API

| Method | Path                           | Purpose                                   | Status codes          |
| ------ | ------------------------------ | ----------------------------------------- | --------------------- |
| POST   | `/farms`                       | Create a farm                             | 201, 400, 422         |
| GET    | `/farms?crop=`                 | List farms (crop filter, case-insensitive)| 200                   |
| GET    | `/farms/{id}`                  | Farm details                              | 200, 404              |
| PATCH  | `/farms/{id}`                  | Update any farm fields                    | 200, 400, 404, 422    |
| POST   | `/farms/{id}/readings`         | Add one reading                           | 201, 404, 409, 422    |
| GET    | `/farms/{id}/readings?from=&to=` | List readings sorted by date            | 200, 404, 422         |
| POST   | `/farms/{id}/readings/upload`  | Upload a CSV (`file` form field)          | 200, 400, 404         |
| GET    | `/farms/{id}/summary`          | Baseline, savings and credits             | 200, 404              |

Every error has the same shape, so the frontend can show it directly:

```json
{ "error": "Duplicate date 2026-07-15" }
```

### Reading rules

**Rejected** (not stored):
- `volume_m3` is negative or not a number (422)
- `reading_date` is not a valid `YYYY-MM-DD` date or is in the future (422)
- a reading already exists for that farm and date (**409**)

**Flagged** (stored, but excluded from the summary):
- `volume_m3` is more than 3× the median of the farm's stored readings. The check is skipped
  while the farm has fewer than 5 readings. During a CSV upload, rows saved earlier in the same
  file count as stored. Example reason: `Over 3× farm median (395.0 m³ vs median 119.3 m³)`.

### Summary

Uses unflagged readings only. Baseline = readings before `automation_installed_on`;
post = readings on or after it.

```
baseline_daily    = mean(baseline volumes)
post_daily        = mean(post volumes)
reduction_percent = (baseline_daily − post_daily) / baseline_daily × 100
water_saved_m3    = max(0, Σ (baseline_daily − volume) over post readings)
credits           = floor(water_saved_m3 / 1000)
```

If either period has no readings, the response is
`{ "status": "insufficient_data", ... }` with the reading counts instead of numbers.
Numbers in the response are rounded to 2 decimals; credits are calculated before rounding.

---

## What the app found in the sample CSV

Uploading `green_acres_readings.csv` (126 data rows) to Green Acres gives:

```json
{ "saved": 122, "flagged": 2, "rejected": [ ...4 rows... ] }
```

**Rejected rows** (row numbers are file line numbers; the header is row 1):

| Row | Value                | Reason                                   |
| --- | -------------------- | ---------------------------------------- |
| 22  | `2026-07-15,118.0`   | Duplicate date 2026-07-15                |
| 47  | `2026-08-12x,101.0`  | Invalid date "2026-08-12x"               |
| 62  | `2026-08-28,-14.0`   | Negative volume -14 m³                   |
| 92  | `2027-01-15,80.0`    | Date 2027-01-15 is in the future         |

**Flagged readings** (saved, excluded from the summary):

| Date       | Volume   | Reason                                            |
| ---------- | -------- | ------------------------------------------------- |
| 2026-08-20 | 395.0 m³ | Over 3× farm median (395.0 m³ vs median 119.3 m³) |
| 2026-10-05 | 365.0 m³ | Over 3× farm median (365.0 m³ vs median 113.7 m³) |

**Summary**

| Field             | Value        |
| ----------------- | ------------ |
| baseline readings | 60           |
| post readings     | 60           |
| baseline_daily    | 119.57 m³    |
| post_daily        | 82.03 m³     |
| reduction_percent | 31.39 %      |
| water_saved_m3    | 2252.2 m³    |
| credits           | 2            |

The formulas were also checked against the worked example in the brief
(baseline 100/110/90, post 70/80 → 100, 75, 25 %, 50 m³, 0 credits).

---

## Assumptions

- **"Future"** means after today's date on the server (local time). The sample row dated
  2027-01-15 is rejected for that reason; after that date passes it would be accepted.
- **CSV row numbers** match the line numbers in the file, with the header as row 1, so they
  match what you see in a spreadsheet or text editor.
- **`saved` includes flagged rows**, because flagged readings are stored. `flagged` is the
  subset of saved rows that were flagged.
- **The median for flagging** uses every stored reading for the farm, flagged ones included
  (the brief says "readings already stored").
- **Rows with unreadable dates or volumes** (like `2026-08-12x`) are rejected with a clear
  reason, although the brief only lists negative, future and duplicate rows.
- **The CSV header** must be `reading_date,volume_m3`; otherwise the whole file is refused with
  a 400. Blank lines are ignored.
- **Crop** is free text. The `?crop=` filter is case-insensitive.
- **Changing `automation_installed_on`** with PATCH does not change stored flags. The summary is
  calculated on every request, so it updates straight away.
- Readings cannot be edited or deleted, and there is no login, because the brief does not ask
  for them.

---

## What I would improve with another week

- **Automated tests** for the summary maths and validation rules (the numbers above were
  checked by hand and with scripts).
- **Edit and delete readings**, with flags re-checked afterwards.
- **Re-check flags** for later readings when an earlier one is added, since the median changes.
- **Pagination** for the readings table and API for farms with years of data.
- **Database migrations** instead of `CREATE TABLE IF NOT EXISTS`, so the schema can change safely.
- **Code-split the chart** library to make the first page load smaller.
