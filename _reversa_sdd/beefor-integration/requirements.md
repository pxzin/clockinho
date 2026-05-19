# Beefor Integration

> Extracted by Reversa Writer from clockinho codebase
> Confidence legend: 🟢 CONFIRMED | 🟡 INFERRED | 🔴 GAP

## Overview

Chrome extension content script that auto-fills the Beefor timesheet (app.beefor.io) from Clockinho entries or generated random times. Communication between extension popup and content script via `chrome.tabs.sendMessage`. Also includes auto clock-in/out via the background service worker.

## Responsibilities

- Detect Beefor timesheet page availability 🟢
- Auto-fill a single day's row from Clockinho entries 🟢
- Auto-fill an entire month from entries + optionally generated times 🟢
- Generate realistic randomized work times from user preferences 🟢
- Translate date formats (YYYY-MM-DD ↔ DD/MM/YYYY) 🟢
- Dispatch Angular-compatible DOM events for input detection 🟢
- Auto clock-in at configured time on configured weekdays 🟢
- Auto clock-out at configured time 🟢

## Business Rules

- **BR-01:** Only entries with `status === 'complete'` AND non-null `endTime` are sent to Beefor. 🟢
- **BR-02:** Date format conversion: Clockinho uses YYYY-MM-DD, Beefor uses DD/MM/YYYY. 🟢
- **BR-03:** DOM timing: 500ms focus delay, 1000ms clear delay, 1s between saves — required for Angular Material. 🟢
- **BR-04:** Input events dispatched: `input`, `change`, `blur` for framework detection. 🟢
- **BR-05:** 9-hour auto-close guard marks active entries as `incomplete` (endTime = start + 9h). 🟢
- **BR-06:** Auto clock-in triggers on exact HH:MM match, only on enabled weekdays, only if no active entry. 🟢
- **BR-07:** Auto clock-out triggers on exact HH:MM match, any day, only if active entry exists. 🟢
- **BR-08:** Beefor row has 6 input fields: [Entrada, Int1, Ret1, Int2, Ret2, Saída]. 🟢
- **BR-09:** Generated times: entrada = workStart - random(0..threshold), saída = workEnd + random(0..threshold), lunch ~12:00 ± 15min. 🟢
- **BR-10:** Month passed from UI is 0-indexed (JS Date), converted to 1-indexed for Beefor. 🟢

## Functional Requirements

| ID | Requirement | Priority | Acceptance Criterion |
|----|------------|----------|---------------------|
| RF-01 | Check if Beefor page is active | Must | Returns true when tab URL matches app.beefor.io/time-sheet-beefor |
| RF-02 | Auto-fill single day row from entries | Must | Correct times placed in correct input fields |
| RF-03 | Auto-fill entire month | Must | Iterates all rows, fills from entries or generates times |
| RF-04 | Generate randomized work times | Must | Uses prefs: workStart, workEnd, threshold, break |
| RF-05 | Handle 2-entry and 1-entry fill patterns | Must | 2 entries → 4 fields; 1 entry → 2 fields |
| RF-06 | Auto clock-in at scheduled time | Should | Background worker creates active entry on match |
| RF-07 | Auto clock-out at scheduled time | Should | Background worker completes active entries on match |
| RF-08 | Auto-close 9h guard | Must | Marks stale active entries as incomplete |
| RF-09 | Support "Use generated times" option for days without data | Should | Checkbox toggle, fills with randomized times |

## Non-Functional Requirements

| Type | Inferred Requirement | Code Evidence | Confidence |
|------|---------------------|---------------|------------|
| Reliability | DOM timing delays ensure Angular Material detects input | `content-beefor.js:340-355` | 🟢 |
| Reliability | Auto-close checked every 15 min, auto-clock every 1 min | `background.js:98-105` | 🟢 |
| Compatibility | Content script targets Manifest V3 content_scripts | `static/manifest.json` | 🟢 |

## Acceptance Criteria

```gherkin
Scenario: Auto-fill day with 2 entries
  Given entries exist for 2026-01-15: [09:00-12:00, 13:00-18:00]
  And Beefor page is open on the timesheet
  When triggerAutoFillDay("2026-01-15") is called
  Then Beefor row for 15/01/2026 is filled with [09:00, 12:00, 13:00, 18:00]

Scenario: Auto-fill day with generated times
  Given no entries exist for 2026-01-16
  And useGeneratedTimes is true
  And preferences: workStart=09:00, workEnd=18:00, threshold=30, break=60
  When autoFillDay is called for 2026-01-16
  Then Beefor row is filled with randomized times around 09:00/12:00/13:00/18:00

Scenario: Auto clock-in on weekday
  Given autoClockIn enabled, time=09:00, weekdays=[1,2,3,4,5]
  And current time is 09:00 on a Monday
  And no active entry exists
  When checkAutoClock runs
  Then a new active entry is created

Scenario: Auto clock-in skipped on weekend
  Given autoClockIn enabled, time=09:00, weekdays=[1,2,3,4,5]
  And current time is 09:00 on Saturday
  When checkAutoClock runs
  Then no entry is created

Scenario: Auto-close after 9 hours
  Given an active entry started at 08:00
  And current time is 17:01
  When checkAutoClose runs
  Then entry updated: endTime=17:00, status="incomplete"
```

## Priority (MoSCoW)

| Requirement | MoSCoW | Justification |
|------------|--------|---------------|
| Auto-fill day (RF-02) | Must | Primary value of Beefor integration |
| Auto-fill month (RF-03) | Must | Power user workflow |
| Generate times (RF-04) | Must | Required for days without data |
| 9h auto-close (RF-08) | Must | Safety net for forgotten clock-outs |
| Beefor page detection (RF-01) | Must | UI gating for fill buttons |
| Fill patterns (RF-05) | Must | Correct Beefor row structure |
| Auto clock-in/out (RF-06, RF-07) | Should | Convenience automation |
| Generated times option (RF-09) | Should | Opt-in behavior |

## Code Traceability

| File | Function / Class | Coverage |
|------|-----------------|----------|
| `src/lib/services/beefor/index.ts` | `checkBeeforPage`, `triggerAutoFillDay`, `triggerAutoFillMonth` | 🟢 |
| `static/content-beefor.js` | `autoFillDay`, `autoFillMonth`, `generateWorkTimes`, DOM helpers | 🟢 |
| `static/background.js` | `checkAutoClose`, `checkAutoClock`, alarm setup | 🟢 |
