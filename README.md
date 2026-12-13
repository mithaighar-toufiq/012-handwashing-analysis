# #012 Handwashing Analysis — Intermediate

An analysis dashboard over a **fictional SAMPLE dataset** (8 weeks x 4 settings: School, Clinic, Home, Office), generated deterministically in the page so results are reproducible. It is not real health/survey data.

## Features
- 32 sample observation rows: observed washes, average duration, soap-use %, before-meal %
- Filters by setting and week range, with validation (from-week must not exceed to-week)
- Event-weighted statistics: total washes, average duration, soap %, before-meal %, groups averaging at least 20s
- Canvas bar chart (average duration by week vs 20-second guideline reference) and line chart (soap-use % by week)
- Computed insights (best/worst setting, trend across selected weeks, gap to guideline)
- Weekly summary table and CSV download of the filtered sample rows

## How to run
Open `index.html` in any browser (double-click). No server, install, or internet needed.

## Tech
Three files (index.html, style.css, script.js): vanilla JavaScript, hand-drawn canvas charts, inline SVG logo. No external fonts, images, libraries, or APIs.

## Honest limits
- All data is invented sample data with a built-in upward trend; findings describe the sample only and must not guide health decisions.
- The 20-second line is a commonly cited guideline reference shown for context.

Built by MITHAIGHAR TOUFIQ
