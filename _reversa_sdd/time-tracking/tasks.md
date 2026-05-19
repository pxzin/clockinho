# Time Tracking — Implementation Tasks

> Extracted by Reversa Writer from clockinho codebase
> Confidence legend: 🟢 CONFIRMED | 🟡 INFERRED | 🔴 GAP

## Prerequisites

- [ ] TypeScript 5.x + Svelte 5 (runes) environment configured
- [ ] Browser storage abstraction available (chrome.storage.local + localStorage fallback)
- [ ] UnoCSS + Radix colors configured for UI components

## Tasks

- [ ] **T-01:** Define `TimeEntry` interface with id, startTime, endTime, status, createdAt, updatedAt
  - Origin: `src/lib/types/index.ts:4-17`
  - Done when: Interface compiles, status is union type `'complete' | 'incomplete' | 'active'`
  - Confidence: 🟢

- [ ] **T-02:** Define error classes: `StorageError`, `OverlapError`, `ActiveEntryExistsError`, `NotFoundError`, `IncompatibleVersionError`
  - Origin: `src/lib/types/index.ts:72-117`
  - Done when: Each class extends correctly, carries domain-specific fields (conflictingEntry, entryId, etc.)
  - Confidence: 🟢

- [ ] **T-03:** Implement `DailyRecord` interface and `createDailyRecord()` function
  - Origin: `src/lib/types/index.ts:23-34`, `src/lib/services/timeCalculations.ts:63-75`
  - Done when: Filters by date, sorts ascending, calculates totalMinutes excluding active, sets hasIncomplete/hasActive flags
  - Confidence: 🟢

- [ ] **T-04:** Implement storage dual-mode detection (`isExtensionContext`)
  - Origin: `src/lib/services/storage.ts:47-54`
  - Done when: Returns true in Chrome extension context, false in web/dev; `getData()` and `setData()` use correct API per context
  - Confidence: 🟢

- [ ] **T-05:** Implement `entriesOverlap(a, b)` function
  - Origin: `src/lib/services/storage.ts:33-40`
  - Done when: Correctly handles null endTime (uses Date.now()), returns true for intersecting ranges
  - Confidence: 🟢

- [ ] **T-06:** Implement `storageService.createEntry()` with constraints
  - Origin: `src/lib/services/storage.ts:102-136`
  - Done when: (1) Generates UUID v4, (2) checks single-active constraint, (3) checks overlap with all entries, (4) persists and returns new entry
  - Confidence: 🟢

- [ ] **T-07:** Implement `storageService.updateEntry()` with self-excluding overlap check
  - Origin: `src/lib/services/storage.ts:141-167`
  - Done when: Updates entry, preserves id + createdAt, re-checks overlap excluding self (index !== i), refreshes updatedAt
  - Confidence: 🟢

- [ ] **T-08:** Implement `storageService.deleteEntry()` and remaining CRUD
  - Origin: `src/lib/services/storage.ts:172-182` (delete), `74-97` (getEntries, getEntriesByDate, getActiveEntry)
  - Done when: Delete removes by index, throws NotFoundError; getEntries sorts desc; getEntriesByDate filters + sorts asc
  - Confidence: 🟢

- [ ] **T-09:** Implement time calculation functions: `calculateDuration`, `calculateElapsed`, `formatDuration`, `formatElapsed`, `calculateTotalMinutes`
  - Origin: `src/lib/services/timeCalculations.ts:6-51`
  - Done when: Duration returns floor(minutes), elapsed returns ms, formatting zero-pads, totalMinutes excludes active
  - Confidence: 🟢

- [ ] **T-10:** Implement `entriesStore` with Svelte 5 runes
  - Origin: `src/lib/stores/entries.svelte.ts:1-155`
  - Done when: Module-level $state fields, load/clockIn/clockOut/createEntry/updateEntry/deleteEntry methods delegate to storageService, reactivity triggers via array spread
  - Confidence: 🟢

- [ ] **T-11:** Implement `ClockInButton` component with prediction logic
  - Origin: `src/lib/components/ClockInButton.svelte`
  - Done when: Shows Clock In/Out toggle, displays elapsed timer for active entry, calculates predicted clock-out (break only on first entry of day)
  - Confidence: 🟢

- [ ] **T-12:** Implement `DayEntries` component with edit/delete actions
  - Origin: `src/lib/components/DayEntries.svelte`
  - Done when: Lists entries for selected day, shows duration per entry, total at bottom, edit and delete buttons
  - Confidence: 🟢

- [ ] **T-13:** Implement `EntryForm` for manual create/edit
  - Origin: `src/lib/components/EntryForm.svelte`
  - Done when: Start/end time inputs, pre-fills when editing, save/cancel actions, error display for overlap
  - Confidence: 🟢

- [ ] **T-14:** Implement `DateSelector` with day navigation
  - Origin: `src/lib/components/DateSelector.svelte`
  - Done when: Previous/next day buttons, "Today" shortcut, displays relative label + day of week
  - Confidence: 🟢

- [ ] **T-15:** Implement `Clock` real-time display
  - Origin: `src/lib/components/Clock.svelte`
  - Done when: Shows current HH:MM:SS, updates every second
  - Confidence: 🟢

- [ ] **T-16:** Implement background service worker auto-close (9h guard)
  - Origin: `static/background.js:11-43, 97-117`
  - Done when: Alarm fires every 15 min, scans for active entries > 9h, sets endTime=start+9h and status='incomplete'
  - Confidence: 🟢

- [ ] **T-17:** Implement `getStorageQuota()` with 80% warning threshold
  - Origin: `src/lib/services/storage.ts:294-319`
  - Done when: Returns usedBytes, quotaBytes (5MB), percentage, warning flag; works in both extension and web contexts
  - Confidence: 🟢

- [ ] **T-18:** Implement auto-fill day (generate morning + afternoon entries)
  - Origin: `src/routes/+page.svelte:166-224`
  - Done when: Uses workStartTime, workEndTime, randomness, break; generates 2 entries; confirms if day has existing entries
  - Confidence: 🟢

## Test Tasks

- [ ] **TT-01:** Test clock-in creates active entry, rejects when active exists
- [ ] **TT-02:** Test clock-out completes entry, returns null when no active
- [ ] **TT-03:** Test overlap detection: overlapping ranges rejected, non-overlapping accepted, open-ended entries handled
- [ ] **TT-04:** Test duration calculations: complete entry, active entry (uses Date.now()), zero-length entry
- [ ] **TT-05:** Test totalMinutes excludes active entries
- [ ] **TT-06:** Test createDailyRecord aggregation: filters by date, sorts ascending, computes flags
- [ ] **TT-07:** Test auto-close: entries > 9h marked incomplete, entries < 9h untouched

## Suggested Order

1. **T-01, T-02** — Types and errors (foundation, no dependencies)
2. **T-04, T-05** — Storage detection and overlap logic
3. **T-09** — Time calculations (pure functions, easily testable)
4. **T-03** — DailyRecord (depends on T-09)
5. **T-06, T-07, T-08** — storageService CRUD (depends on T-04, T-05)
6. **T-17** — Storage quota (extends storageService)
7. **T-10** — entriesStore (depends on storageService)
8. **TT-01 through TT-07** — Unit tests
9. **T-15, T-14, T-13, T-12, T-11** — UI components (depends on store)
10. **T-16** — Background worker (independent)
11. **T-18** — Auto-fill day (depends on store + preferences)

## Gaps Pending (🔴)

- No mechanism to sync background worker changes to UI store in real-time — user must reload to see auto-closed entries
- No undo/redo for entry operations
- No confirmation before auto-fill overwrites existing entries (besides browser `confirm()` dialog)
