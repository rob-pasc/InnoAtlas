# InnoAtlas

An interactive map platform for exploring innovation projects across Austria and the surrounding region. Projects are displayed on a filterable Leaflet map with a searchable card list and a detailed side panel. The app supports German and English.

## Tech stack

- React 19 + TypeScript, built with Vite
- Leaflet / react-leaflet for the map
- Tailwind CSS for styling
- XLSX library for reading the project data from Excel at runtime

## Development

```bash
npm install
npm run dev         # dev server at http://localhost:5173 (example data)
npm run dev:live    # dev server with the real project data
npm run build       # production build → /dist (example data)
npm run build:live  # production build → /dist (real project data, live site)
npm run preview   # preview the production build locally
npm run lint      # run ESLint
```

---

## Adding or editing projects

Projects are stored in Excel. There are two workbooks with the same structure, and each build ships exactly one of them:

| File | Used by |
|------|---------|
| `src/data/InnoAtlasExampleDataSet.xlsx` | `npm run dev`, `npm run build` (example data) |
| `src/data/InnoAtlasDataSet.xlsx` | `npm run dev:live`, `npm run build:live` (actual project data) |

The choice is made by Vite's `--mode live` in `config/vite.config.ts`; a build fails if its workbook is missing.

## Deployment

There are two deployed versions:

| Version | Build | Hosted on | Config from |
|---------|-------|-----------|-------------|
| Prototype (example data, prototype banner) | `npm run build` | Render, `https://innoatlas.onrender.com` | Render **Environment** variables |
| Live (real data) | `npm run build:live`, run locally | FHV webspace, `https://innovationslandkarte-bodensee.eu` | `.env.live` (committed) |

For the live site, build locally and upload the contents of `dist/` to the webspace over ssh. `.env.live` holds the site URL and the CARTO key. Vite reads it only in `--mode live`, so it doesn't affect the Render build.

The app fetches and parses this file at runtime – no build step is needed after editing it. Just save the file and reload the browser.

### Sheets

The workbook has two sheets, one per language:

| Sheet | Language |
|-------|----------|
| `ger` | German   |
| `eng` | English  |

Edit the appropriate sheet (or both) for each project.

### Column reference

Each row is one project. The columns are:

**Required – the row is silently skipped if any of these are missing:**

| Column | Description |
|--------|-------------|
| `ID` | Unique numeric ID |
| `ProjectTitle` | Project name |
| `LocationCity` | City name shown in the detail panel |
| `LocationLatitude` | Decimal latitude (e.g. `47.4103`) |
| `LocationLongitude` | Decimal longitude (e.g. `9.7440`) |
| `ProjectWebsite` | Full URL (e.g. `https://example.com`) |
| `PartnerLeadName` | Lead organisation name |
| `PartnerLeadLink` | Lead organisation URL |
| `FilterCountry` | Country or countries (comma-separated) |
| `FilterTopic` | Topic(s) – see valid values below |
| `FilterFokus` | Fokus/Fokusse – see valid values below |
| `FilterStatus` | Status – see valid values below |

**Optional:**

| Column | Description |
|--------|-------------|
| `DisplayOrder` | Pin this project to the top of the list. Enter a positive integer (e.g. `1`, `2`, `3`). Pinned projects are shown first (lowest number first); all others follow in alphabetical order. Leave blank for alphabetical placement. |
| `ProjectSubtitle` | Short tagline shown on the project card (max. 120 characters) |
| `ProjectDescription` | Main descriptive text (max. 700 characters) |
| `ProjectObjective` | Project objectives (max. 600 characters) |
| `ProjectResults` | Results or outcomes (max. 600 characters) |
| `ContactPersonName` | Contact person's name |
| `ContactPersonOrganisation` | Contact person's organisation |
| `ContactPersonEmail` | Contact email |
| `ContactPersonPhone` | Contact phone number |
| `ProjectDurationStart` | Start date (free text, e.g. `2022`) |
| `ProjectDurationEnd` | End date |
| `ProjectDurationTime` | Total duration (e.g. `36 Monate`) |
| `Partner1Name` … `Partner5Name` | Up to 5 additional partner names |
| `Partner1Link` … `Partner5Link` | Corresponding partner URLs |
| `FilterLab` | Lab affiliation(s), comma-separated |
| `ImageLink` | Full URL to a project image |
| `ImageCredits` | Image attribution text |
| `ProjectBriefLink` | URL of the project brief as a PDF (e.g. `/briefs/01-on-demand-busse-fuer-mitarbeitende-bei-zf.pdf`). If set, the detail panel shows a "Projektsteckbrief" section between the partners and the contact that opens the PDF in a new tab. |

### Project briefs (PDF)

The PDF versions of the partner briefs live in `public/briefs/` and are copied to `dist/briefs/` unchanged. Name each file `<ID>-<slug>.pdf`: the two-digit project ID, then the German project title in lower case, with umlauts written out (`ä` → `ae`, `ß` → `ss`) and every run of other characters replaced by one hyphen, e.g. `13-gueterverkehr-auf-dem-bodensee.pdf`. Prefer the final PDF a partner publishes on the project website; otherwise export the brief's `.docx` (Word: *File → Export → PDF*). Then enter the file's path in `ProjectBriefLink` in both sheets. The briefs are in German only, so the English sheet links to the same file. Publish a brief only once the partner has agreed and the template placeholders are filled in or removed.

### Valid filter values

These values must match exactly (they drive the filter chips and map pin colours):

| Filter | Valid values |
|--------|-------------|
| `FilterTopic` | `Mobilität`, `Energieeffizienz`, `Kreislaufwirtschaft`, `Technik` |
| `FilterFokus` | `Forschung`, `Unternehmen`, `Gemeinde & Städte`, `Bürger:innen-Beteiligung` |
| `FilterStatus` | `Abgeschlossen`, `Laufend`, `Geplant` |

Multiple values are supported in any filter column – separate them with commas (e.g. `Wirtschaft, Umwelt`).

The **first** value in `FilterTopic` determines the colour of the project's map pin.

### Text length limits

The free-text columns have a maximum length, set in `src/config/textLimits.ts`:

| Column | Max. characters |
|--------|-----------------|
| `ProjectSubtitle` | 120 |
| `ProjectDescription` | 700 |
| `ProjectObjective` | 600 |
| `ProjectResults` | 600 |

Texts are never cut off in the app. A text over its limit is still shown, but the browser console warns about it, the dev server prints a warning, and **`npm run build` / `npm run build:live` fail** with a list of the offending rows. Shorten the text in the workbook; the panel shows each text as a single paragraph, so line breaks are lost anyway.

### Data cleaning rules

- Cells left **blank** or containing the word `MISSING` (any casing) are treated as empty.
- Trailing `#` characters are stripped automatically.
- Whitespace is trimmed from all values.

### Pinning projects to the top of the list

The left-hand project list shows **pinned projects first** (sorted by `DisplayOrder` ascending), followed by all remaining projects **alphabetically by title**.

To pin a project, set its `DisplayOrder` cell to a positive integer in both the `ger` and `eng` sheets:

| DisplayOrder | Effect |
|---|---|
| `1` | Appears first in the list |
| `2` | Appears second |
| *(blank)* | Sorted alphabetically after all pinned entries |

Keep the numbers gapless (1, 2, 3 …) to avoid confusion, though gaps are harmless. Changing or clearing a value takes effect on the next browser reload.

### Step-by-step: adding a new project

1. Open the workbook (`InnoAtlasDataSet.xlsx` for real data, `InnoAtlasExampleDataSet.xlsx` for the example set).
2. Go to the `ger` sheet (and `eng` if you have an English version).
3. Add a new row at the bottom. Give it a unique `ID` (continue the existing numbering).
4. Fill in all required columns. Leave optional columns blank if you don't have the data.
5. For filter columns, use the exact values from the table above.
6. Optionally set `DisplayOrder` to pin the project to the top of the list.
7. Save the file.
8. Reload the app in your browser – the new project will appear on the map immediately.

### Step-by-step: editing an existing project

1. Open the Excel file and find the row with the matching `ID`.
2. Edit the relevant cells.
3. Save and reload the browser.

---

## Map basemap (CARTO API key)

The map uses CARTO's light raster basemap, which shows an "API KEY REQUIRED" watermark without a key. The key is read from `VITE_CARTO_KEY` at build time. It ships in the JS bundle anyway, so it is protected by CARTO's domain restriction, not by secrecy:

- **Render:** **Environment** → `VITE_CARTO_KEY` = the production key, then rebuild. That key is restricted to `innoatlas.onrender.com` and `innovationslandkarte-bodensee.eu`, so it is safe to ship to the browser but does not work on localhost.
- **Live build:** the same key, committed in `.env.live`.
- **Local development:** the domain restriction blocks localhost, so the map shows the watermark locally; everything else works.

Keys are managed at [carto.com/basemaps/apikey](https://carto.com/basemaps/apikey) (free for non-commercial use up to 5M requests a month).

---

## Link preview image

`public/og-image.jpg` (1200 × 630) is shown when the site is shared in Teams, Slack, LinkedIn etc. Link-preview scrapers need an absolute image URL, so set the `VITE_SITE_URL` environment variable to the deployed origin (no trailing slash) at build time. On Render: **Environment** → `VITE_SITE_URL` = `https://innoatlas.onrender.com`, then rebuild. The live build takes it from the committed `.env.live`. If unset, the image URL stays relative and most previews show no image.

**Photo credit:** [“Lake Constance in Lindau, Germany, 20250502 0908 8490”](https://commons.wikimedia.org/wiki/File:Lake_Constance_in_Lindau,_Germany,_20250502_0908_8490.jpg) by Jakub Hałun, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Cropped and overlaid with title text; the credit is also printed in the image.
