# Beefor Integration — Implementation Tasks

> Extracted by Reversa Writer from clockinho codebase
> Confidence legend: 🟢 CONFIRMED | 🟡 INFERRED | 🔴 GAP

## Prerequisites

- [ ] Chrome extension Manifest V3 configured with `storage`, `alarms`, `tabs` permissions
- [ ] Host permission for `https://app.beefor.io/*`
- [ ] `TimeEntry`, `UserPreferences` types available
- [ ] `applyRandomOffset()` from timeCalculations available

## Tasks

- [ ] **T-01:** Define `BeeforFillResult` type
  - Origin: `.reversa/context/modules.json` (beefor-integration entity)
  - Done when: Type has filled, skipped, total, generated?, error? fields
  - Confidence: 🟢

- [ ] **T-02:** Implement `checkBeeforPage()` — detect active Beefor tab
  - Origin: `src/lib/services/beefor/index.ts`
  - Done when: Returns true when active tab URL matches `app.beefor.io/time-sheet-beefor`
  - Confidence: 🟢

- [ ] **T-03:** Implement `triggerAutoFillDay()` — extension-side day fill
  - Origin: `src/lib/services/beefor/index.ts`
  - Done when: Sends `beefor-autofill-day` message to content script with date and useGeneratedTimes flag
  - Confidence: 🟢

- [ ] **T-04:** Implement `triggerAutoFillMonth()` — extension-side month fill with index conversion
  - Origin: `src/lib/services/beefor/index.ts:77-100`
  - Done when: Converts 0-indexed month to 1-indexed before sending message to content script
  - Confidence: 🟢

- [ ] **T-05:** Implement content script DOM helpers (focus, clear, fill, event dispatch)
  - Origin: `static/content-beefor.js:162-172, 309-364`
  - Done when: Focus waits 500ms, clear waits 1000ms, dispatches input+change+blur events per field
  - Confidence: 🟢

- [ ] **T-06:** Implement `autoFillDay()` in content script — single row fill
  - Origin: `static/content-beefor.js:309-364`
  - Done when: Finds target row by date, applies correct fill pattern (2-entry: 4 fields, 1-entry: 2 fields)
  - Confidence: 🟢

- [ ] **T-07:** Implement `autoFillMonth()` in content script — iterate all rows
  - Origin: `static/content-beefor.js:406-487`
  - Done when: Iterates month rows, fills from entries or generates times, 1s delay between rows, returns aggregate result
  - Confidence: 🟢

- [ ] **T-08:** Implement `generateWorkTimes()` in content script
  - Origin: `static/content-beefor.js:83-99`
  - Done when: entrada = workStart - random offset, saida = workEnd + random offset, lunch ~12:00±15min, lunchEnd = lunchStart + break
  - Confidence: 🟢

- [ ] **T-09:** Implement content script message handler (`chrome.runtime.onMessage`)
  - Origin: `static/content-beefor.js`
  - Done when: Routes `beefor-autofill-day` and `beefor-autofill-month` actions to correct functions
  - Confidence: 🟢

- [ ] **T-10:** Implement background service worker alarm setup
  - Origin: `static/background.js:97-117`
  - Done when: Two alarms created: `clockinho-auto-close` (15min), `clockinho-auto-clock` (1min); listener routes correctly
  - Confidence: 🟢

- [ ] **T-11:** Implement `checkAutoClose()` — 9-hour guard
  - Origin: `static/background.js:11-43`
  - Done when: Active entries > 9h get endTime=start+9h, status=incomplete
  - Confidence: 🟢

- [ ] **T-12:** Implement `checkAutoClock()` — auto clock-in/out
  - Origin: `static/background.js:46-95`
  - Done when: Clock-in: exact time + weekday + no active → creates entry; Clock-out: exact time + active → completes all
  - Confidence: 🟢

- [ ] **T-13:** Configure Chrome manifest content_scripts for Beefor URL pattern
  - Origin: `static/manifest.json`
  - Done when: Content script injected on `app.beefor.io/time-sheet-beefor*` pages
  - Confidence: 🟢

## Test Tasks

- [ ] **TT-01:** Test generateWorkTimes produces valid HH:MM times within expected ranges
- [ ] **TT-02:** Test month index conversion (0→1 indexed)
- [ ] **TT-03:** Test auto-close: entries > 9h marked, entries < 9h untouched
- [ ] **TT-04:** Test auto-clock: correct weekday filtering, exact time matching

## Suggested Order

1. **T-01** — Types
2. **T-13** — Manifest configuration
3. **T-10** — Alarm setup (background worker skeleton)
4. **T-11, T-12** — Background worker logic
5. **T-05** — DOM helpers (content script foundation)
6. **T-08** — generateWorkTimes
7. **T-09** — Message handler
8. **T-06, T-07** — Fill day, fill month
9. **T-02, T-03, T-04** — Extension-side API
10. **TT-01 through TT-04** — Tests

## Gaps Pending (🔴)

- Beefor DOM selectors not documented — must reverse-engineer from content script or live inspection
- No retry on missed auto-clock minute
- No adaptive timing for slow machines
- Content script and background are plain JS — no type safety, no import system
