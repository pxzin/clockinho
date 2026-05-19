# Time Tracking — Technical Design

> Extracted by Reversa Writer from clockinho codebase
> Confidence legend: 🟢 CONFIRMED | 🟡 INFERRED | 🔴 GAP

## Interface

### entriesStore (Svelte 5 runes singleton)

| Symbol | Signature | Return | Notes |
|--------|----------|--------|-------|
| `entriesStore.entries` | getter | `TimeEntry[]` | Reactive, sorted descending by startTime |
| `entriesStore.activeEntry` | getter | `TimeEntry \| null` | Current active entry or null |
| `entriesStore.loading` | getter | `boolean` | True during async load |
| `entriesStore.error` | getter | `string \| null` | Last error message |
| `entriesStore.load()` | `()` | `Promise<void>` | Loads entries + activeEntry from storage |
| `entriesStore.clockIn()` | `()` | `Promise<TimeEntry>` | Creates active entry at now |
| `entriesStore.clockOut()` | `()` | `Promise<TimeEntry \| null>` | Completes active entry, returns null if none |
| `entriesStore.createEntry()` | `(startTime, endTime, status?)` | `Promise<TimeEntry>` | Manual entry, defaults to 'complete' |
| `entriesStore.updateEntry()` | `(id, updates)` | `Promise<TimeEntry>` | Partial update |
| `entriesStore.deleteEntry()` | `(id)` | `Promise<void>` | Hard delete |
| `entriesStore.clearError()` | `()` | `void` | Resets error to null |

### storageService

| Symbol | Signature | Return | Notes |
|--------|----------|--------|-------|
| `getEntries()` | `()` | `Promise<TimeEntry[]>` | Sorted descending by startTime |
| `getEntriesByDate()` | `(date: string)` | `Promise<TimeEntry[]>` | Filtered by YYYY-MM-DD, sorted ascending |
| `getActiveEntry()` | `()` | `Promise<TimeEntry \| null>` | First entry with status='active' |
| `createEntry()` | `(entry: Omit<TimeEntry, 'id'\|'createdAt'\|'updatedAt'>)` | `Promise<TimeEntry>` | Validates constraints, generates ID |
| `updateEntry()` | `(id, updates)` | `Promise<TimeEntry>` | Preserves id + createdAt, re-checks overlap |
| `deleteEntry()` | `(id)` | `Promise<void>` | Throws NotFoundError |
| `getStorageQuota()` | `()` | `Promise<{usedBytes, quotaBytes, percentage, warning}>` | 5MB limit, 80% threshold |

### timeCalculations (pure functions)

| Symbol | Signature | Return | Notes |
|--------|----------|--------|-------|
| `calculateDuration()` | `(entry)` | `number` (minutes) | floor((end-start)/60000), Date.now() for active |
| `calculateElapsed()` | `(entry)` | `number` (ms) | Date.now() - start |
| `formatDuration()` | `(minutes)` | `string` (HH:MM) | Zero-padded |
| `formatElapsed()` | `(ms)` | `string` (HH:MM:SS) | Zero-padded |
| `calculateTotalMinutes()` | `(entries)` | `number` | Excludes status='active' |
| `getLocalDate()` | `(isoString)` | `string` (YYYY-MM-DD) | Uses `toLocaleDateString('en-CA')` |
| `createDailyRecord()` | `(date, entries)` | `DailyRecord` | Filters, sorts, aggregates |
| `hasOverlap()` | `(s1, e1, s2, e2)` | `boolean` | Open-ended uses Date.now() |

## Main Flow: Clock In

1. User clicks "Clock In" button → `handleClockIn()` in `+page.svelte:105` 🟢
2. `entriesStore.clockIn()` called → `entries.svelte.ts:49` 🟢
3. Creates entry via `storageService.createEntry({ startTime: now, endTime: null, status: 'active' })` 🟢
4. storageService checks for existing active entry → `storage.ts:109-116` 🟢
5. storageService checks for overlaps with all entries → `storage.ts:127-131` 🟢
6. Entry persisted to browser storage with generated UUID 🟢
7. Store updates local state: `activeEntry = entry`, prepends to `entries` array 🟢
8. UI reacts: ClockInButton shows "Clock Out" mode + elapsed timer 🟢

## Main Flow: Clock Out

1. User clicks "Clock Out" → `handleClockOut()` in `+page.svelte:113` 🟢
2. `entriesStore.clockOut()` called → `entries.svelte.ts:67` 🟢
3. Guard: if no activeEntry, sets error and returns null 🟢
4. `storageService.updateEntry(id, { endTime: now, status: 'complete' })` 🟢
5. storageService re-checks overlaps excluding self → `storage.ts:158-162` 🟢
6. Store updates: replaces entry in array via spread, sets `activeEntry = null` 🟢
7. UI reacts: ClockInButton shows "Clock In" mode, DayEntries updates totals 🟢

## Main Flow: Manual Entry Create

1. User opens form → `showAddForm = true` in `+page.svelte:506` 🟢
2. User fills start/end times, submits → `handleSaveEntry()` in `+page.svelte:137` 🟢
3. Status derived from endTime: `endTime ? 'complete' : 'active'` → `+page.svelte:144` 🟢
4. `entriesStore.createEntry(startTime, endTime, status)` 🟢
5. On OverlapError: form shows "This entry overlaps with an existing entry" 🟢
6. On success: form closes, entries re-sorted 🟢

## Main Flow: Auto-Close (Background)

1. Chrome alarm `clockinho-auto-close` fires every 15 minutes → `background.js:98` 🟢
2. `checkAutoClose()` reads all entries from `chrome.storage.local` 🟢
3. For each entry with status `active`: calculates age = now - startTime 🟢
4. If age >= 9 hours: sets `endTime = startTime + 9h`, `status = 'incomplete'` 🟢
5. Writes updated entries back to storage 🟢
6. Note: UI is NOT notified — store will pick up changes on next `load()` 🟢 [Reviewer: upgraded from 🟡 — `background.js:37-42` only writes to `chrome.storage.local.set` and `console.log`, no `chrome.runtime.sendMessage` or equivalent]

## Alternative Flows

- **Delete entry:** Confirmation dialog → `entriesStore.deleteEntry(id)` → removes from array, clears activeEntry if matched → `+page.svelte:127-135` 🟢
- **Edit entry:** Opens EntryForm with existing entry data → `handleSaveEntry` calls `updateEntry` instead of `createEntry` → `+page.svelte:140-141` 🟢
- **Auto-fill day:** Generates two entries (morning + afternoon) using preferences → `+page.svelte:166-224` 🟢

## Dependencies

| Component | How Used |
|-----------|----------|
| `storageService` | All persistence operations (CRUD, overlap check, quota) |
| `timeCalculations` | Duration, formatting, daily records, overlap check |
| `preferencesStore` | Daily target + break for clock-out prediction |
| `uiStore` | Selected date for filtering entries |
| `background.js` | 9-hour auto-close (independent writer to same storage key) |

## Design Decisions

| Decision | Code Evidence | Confidence |
|---------|---------------|------------|
| Module-level `$state` runes (not factory function) | `entries.svelte.ts:5-8` | 🟢 |
| Optimistic UI update (local state first, persist async) | `entries.svelte.ts:57-58` | 🟢 |
| Array spread for reactivity trigger | `entries.svelte.ts:84` — `entries = [...entries]` | 🟢 |
| Error state per-store, not global | `entries.svelte.ts:8` — `let error = $state<string \| null>(null)` | 🟢 |
| Date localization via `en-CA` locale for YYYY-MM-DD | `storage.ts:27`, `timeCalculations.ts:57` | 🟢 |
| UUID v4 via Web Crypto API | `storage.ts:20` — `crypto.randomUUID()` | 🟢 |

## Internal State

| Field | Type | Initial | Mutated By |
|-------|------|---------|-----------|
| `entries` | `TimeEntry[]` | `[]` | load, clockIn, clockOut, createEntry, updateEntry, deleteEntry |
| `activeEntry` | `TimeEntry \| null` | `null` | load, clockIn, clockOut, updateEntry, deleteEntry |
| `loading` | `boolean` | `true` | load |
| `error` | `string \| null` | `null` | All mutation methods, clearError |

## Observability

| Event | Mechanism | Location |
|-------|-----------|----------|
| Auto-close triggered | `console.log('[Clockinho] Auto-closed entries after 9 hours')` | `background.js:41` |
| Clock-in failed | `console.error('Clock in failed:', e)` | `+page.svelte:109` |
| Clock-out failed | `console.error('Clock out failed:', e)` | `+page.svelte:117` |
| Delete failed | `console.error('Delete failed:', e)` | `+page.svelte:132` |

## Risks and Gaps

- 🟡 **Dual-writer race condition:** UI (via storageService) and background.js both write to `clockinho_data` independently. No locking or versioning mechanism. Theoretical risk if auto-close fires during a UI write.
- 🟡 **Background → UI sync gap:** After auto-close modifies storage, the UI store is not notified. Changes only appear after next `entriesStore.load()` (page reload or navigation).
- 🟡 **Date boundary edge case:** `getLocalDate()` uses browser's local timezone. An entry started at 23:59 may appear on a different day depending on timezone, affecting daily aggregation.
