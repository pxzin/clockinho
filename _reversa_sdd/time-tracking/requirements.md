# Time Tracking

> Extracted by Reversa Writer from clockinho codebase
> Confidence legend: 🟢 CONFIRMED | 🟡 INFERRED | 🔴 GAP

## Overview

Core feature providing clock-in/out functionality, manual time entry CRUD, overlap detection, and duration calculations. This is the foundational feature upon which all other features depend. Entries are persisted to browser storage with a dual-mode abstraction (Chrome extension / web fallback).

## Responsibilities

- Clock in (create active entry) and clock out (complete active entry) 🟢
- Create, update, and delete manual time entries 🟢
- Enforce single-active-entry constraint 🟢
- Detect and reject overlapping time ranges 🟢
- Calculate entry durations, daily totals, and elapsed time 🟢
- Auto-close active entries after 9 hours (background worker) 🟢
- Predict clock-out time based on daily target, break, and completed entries 🟢
- Provide day-level entry aggregation (DailyRecord) 🟢
- Sort entries by startTime (descending globally, ascending within day) 🟢
- Monitor storage quota and warn at 80% 🟢

## Business Rules

- **BR-01:** Only one entry with status `active` may exist at any time. Attempting to create a second throws `ActiveEntryExistsError`. 🟢
- **BR-02:** No two entries may overlap in time. Open-ended entries (endTime=null) use `Date.now()` as effective end. Throws `OverlapError`. 🟢
- **BR-03:** Active entries older than 9 hours are auto-closed with status `incomplete` and endTime = startTime + 9h. 🟢
- **BR-04:** `calculateTotalMinutes` excludes entries with status `active` — only `complete` and `incomplete` contribute to totals. 🟢
- **BR-05:** Clock-out prediction adds break duration only when the active entry is the first of the day (no prior completed entries). 🟢
- **BR-06:** Entry IDs are UUID v4 generated via `crypto.randomUUID()`. 🟢
- **BR-07:** `createdAt` is immutable after creation; `updatedAt` refreshes on every write. 🟢
- **BR-08:** `getEntries()` sorts descending (newest first); `getEntriesByDate()` sorts ascending (oldest first within day). 🟢

## Functional Requirements

| ID | Requirement | Priority | Acceptance Criterion |
|----|------------|----------|---------------------|
| RF-01 | Clock in creates an active entry with current timestamp | Must | Entry created with status=`active`, endTime=null, startTime=now |
| RF-02 | Clock out completes the active entry | Must | Active entry updated: endTime=now, status=`complete` |
| RF-03 | Reject clock-in when active entry exists | Must | `ActiveEntryExistsError` thrown, no entry created |
| RF-04 | Reject create/update when time range overlaps | Must | `OverlapError` thrown with reference to conflicting entry |
| RF-05 | Create manual entry with start/end time | Must | Entry created with status=`complete` if endTime provided |
| RF-06 | Update entry fields (startTime, endTime, status) | Must | Entry updated, overlap re-checked, updatedAt refreshed |
| RF-07 | Delete entry by ID | Must | Entry removed, `NotFoundError` if ID doesn't exist |
| RF-08 | Calculate duration for any entry | Must | Returns floor((end - start) / 60000) minutes; uses Date.now() for active |
| RF-09 | Calculate daily total minutes | Must | Sum of durations excluding active entries |
| RF-10 | Predict clock-out time | Should | Formula: start + remaining + break (break only on first entry of day) |
| RF-11 | Auto-close entries after 9 hours | Must | Background worker marks as `incomplete`, sets endTime = start + 9h |
| RF-12 | Display real-time elapsed timer for active entry | Should | Updates every second via `calculateElapsed` |
| RF-13 | Monitor storage quota | Could | Warn at 80% of 5MB chrome.storage.local limit |

## Non-Functional Requirements

| Type | Inferred Requirement | Code Evidence | Confidence |
|------|---------------------|---------------|------------|
| Performance | Duration calculations are O(n) per entry list, no caching | `timeCalculations.ts:43-50` | 🟢 |
| Reliability | Auto-close guard runs every 15 min via Chrome alarm | `background.js:98-100` | 🟢 |
| Reliability | Auto-close sets endTime deterministically (start + 9h) | `background.js:28` | 🟢 |
| Data Integrity | Overlap check on every create and update | `storage.ts:127-131, 158-162` | 🟢 |
| Portability | Dual storage mode: chrome.storage.local / localStorage | `storage.ts:47-54` | 🟢 |

## Acceptance Criteria

```gherkin
Scenario: Successful clock-in
  Given no active entry exists
  When the user clicks Clock In
  Then a new entry is created with status "active" and endTime null
  And the entry's startTime is the current ISO timestamp

Scenario: Clock-in rejected when active entry exists
  Given an active entry already exists
  When the user attempts to clock in
  Then an ActiveEntryExistsError is thrown
  And no new entry is created

Scenario: Successful clock-out
  Given an active entry exists
  When the user clicks Clock Out
  Then the active entry is updated with endTime=now and status="complete"
  And activeEntry becomes null

Scenario: Overlap rejection on manual entry
  Given an entry exists from 09:00 to 12:00
  When the user creates a manual entry from 11:00 to 13:00
  Then an OverlapError is thrown referencing the conflicting entry
  And no new entry is created

Scenario: Auto-close after 9 hours
  Given an active entry started more than 9 hours ago
  When the background worker alarm fires
  Then the entry is updated with endTime=(startTime + 9h) and status="incomplete"

Scenario: Clock-out prediction with break
  Given an active entry is the first of the day
  And daily target is 480 min, break is 60 min, completed minutes is 0
  When prediction is calculated
  Then predicted end = startTime + 480 + 60 minutes

Scenario: Clock-out prediction without break
  Given an active entry exists and prior completed entries exist for today
  When prediction is calculated
  Then predicted end = startTime + remaining minutes (no break added)
```

## Priority (MoSCoW)

| Requirement | MoSCoW | Justification |
|------------|--------|---------------|
| Clock in/out (RF-01, RF-02) | Must | Core functionality, everything depends on it |
| Overlap detection (RF-04) | Must | Data integrity — without it, entries become unreliable |
| Single active constraint (RF-03) | Must | Fundamental business invariant |
| CRUD operations (RF-05, RF-06, RF-07) | Must | Essential user workflow |
| Duration/total calculation (RF-08, RF-09) | Must | Used by UI, monthly goals, and Beefor |
| Auto-close 9h guard (RF-11) | Must | Prevents runaway entries |
| Clock-out prediction (RF-10) | Should | Useful UX but not required for data integrity |
| Elapsed timer (RF-12) | Should | Nice UX feedback, not critical |
| Storage quota warning (RF-13) | Could | Edge case, most users won't hit 5MB |

## Code Traceability

| File | Function / Class | Coverage |
|------|-----------------|----------|
| `src/lib/stores/entries.svelte.ts` | `entriesStore` | 🟢 |
| `src/lib/services/storage.ts` | `storageService` | 🟢 |
| `src/lib/services/timeCalculations.ts` | All calculation functions | 🟢 |
| `src/lib/components/ClockInButton.svelte` | Clock UI + prediction | 🟢 |
| `src/lib/components/DayEntries.svelte` | Day entry list | 🟢 |
| `src/lib/components/EntryForm.svelte` | Manual entry form | 🟢 |
| `src/lib/components/DateSelector.svelte` | Day navigation | 🟢 |
| `src/lib/components/Clock.svelte` | Real-time clock | 🟢 |
| `src/lib/types/index.ts` | TimeEntry, DailyRecord, errors | 🟢 |
| `static/background.js` | checkAutoClose | 🟢 |
