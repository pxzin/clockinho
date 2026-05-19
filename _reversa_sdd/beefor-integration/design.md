# Beefor Integration — Technical Design

> Extracted by Reversa Writer from clockinho codebase
> Confidence legend: 🟢 CONFIRMED | 🟡 INFERRED | 🔴 GAP

## Interface

### Extension-Side API (beefor/index.ts)

| Symbol | Signature | Return | Notes |
|--------|----------|--------|-------|
| `checkBeeforPage()` | `()` | `Promise<boolean>` | Checks active tab URL for Beefor pattern |
| `triggerAutoFillDay()` | `(date, useGeneratedTimes?)` | `Promise<BeeforFillResult>` | Sends message to content script |
| `triggerAutoFillMonth()` | `(year, month, useGeneratedTimes?)` | `Promise<BeeforFillResult>` | Month is 0-indexed, converted to 1-indexed |

### Content Script (content-beefor.js)

| Symbol | Signature | Return | Notes |
|--------|----------|--------|-------|
| `autoFillDay()` | `(targetDate, useGeneratedTimes?)` | `Promise<BeeforFillResult>` | Single row fill |
| `autoFillMonth()` | `(year, month, useGeneratedTimes)` | `Promise<BeeforFillResult>` | Iterates month rows |
| `generateWorkTimes()` | `(prefs)` | `{ entrada, saidaAlmoco, voltaAlmoco, saida }` | Randomized times |

### Background Worker (background.js)

| Symbol | Signature | Return | Notes |
|--------|----------|--------|-------|
| `checkAutoClose()` | `()` | `Promise<void>` | 9h guard, every 15 min |
| `checkAutoClock()` | `()` | `Promise<void>` | Auto clock-in/out, every 1 min |

## Main Flow: Auto-Fill Day

1. User clicks "Fill Day" → `handleBeeforFillDay()` → `+page.svelte:62` 🟢
2. `triggerAutoFillDay(date, useGeneratedTimes)` sends Chrome message → `beefor/index.ts` 🟢
3. Content script receives `beefor-autofill-day` action → `content-beefor.js` 🟢
4. Reads entries + preferences from `chrome.storage.local` 🟢
5. Groups entries by DD/MM/YYYY date format → `beefor/index.ts:48` 🟢
6. Finds target row in Beefor DOM by date match 🟢
7. Fill sequence per row:
   - Focus row → wait 500ms 🟢
   - Clear existing values → wait 1000ms 🟢
   - Focus again → fill input values 🟢
   - Dispatch `input`, `change`, `blur` events per field → `content-beefor.js:162-172` 🟢
   - Save row → wait 1000ms before next 🟢
8. Fill pattern (6 inputs: Entrada, Int1, Ret1, Int2, Ret2, Saída):
   - **2 entries:** `[entry1.start, entry1.end, entry2.start, entry2.end, _, _]` 🟢
   - **1 entry:** `[entry.start, _, _, _, _, entry.end]` 🟢

## Main Flow: Auto-Fill Month

1. User clicks "Fill Month" → `handleBeeforFillMonth()` → `+page.svelte:73` 🟢
2. `triggerAutoFillMonth(year, month, useGeneratedTimes)` → month converted from 0-indexed to 1-indexed → `beefor/index.ts:93` 🟢
3. Content script iterates all rows for the month → `content-beefor.js:406-487` 🟢
4. For each row: if hasData OR useGeneratedTimes → fill using `autoFillDay` logic 🟢
5. Wait 1000ms between rows 🟢
6. Returns aggregate result: `{ filled, skipped, total, generated }` 🟢

## Main Flow: Generate Times

1. `generateWorkTimes(prefs)` reads preferences → `content-beefor.js:83-99` 🟢
2. entrada = `applyRandomOffset(workStartTime, threshold, 'before')` 🟢
3. saida = `applyRandomOffset(workEndTime, threshold, 'after')` 🟢
4. lunchStart = 12:00 + random(-15..+15) minutes 🟢
5. lunchEnd = lunchStart + defaultBreakMinutes 🟢
6. Returns `{ entrada, saidaAlmoco, voltaAlmoco, saida }` 🟢

## Main Flow: Auto Clock-In/Out (Background)

1. `checkAutoClock()` fires every 1 minute → `background.js:46-95` 🟢
2. Reads preferences from `chrome.storage.local` 🟢
3. Formats current time as HH:MM → `background.js:52` 🟢
4. **Auto clock-in check:**
   - `autoClockIn.enabled` AND `time === currentTime` AND `weekdays.includes(currentDay)` AND no active entry 🟢
   - Creates new active entry directly in storage 🟢
5. **Auto clock-out check:**
   - `autoClockOut.enabled` AND `time === currentTime` AND active entry exists 🟢
   - Maps all active entries to complete (endTime=now) 🟢

## Dependencies

| Component | How Used |
|-----------|----------|
| `chrome.tabs` API | Send messages to content script |
| `chrome.storage.local` | Content script reads entries + prefs; background reads/writes entries + prefs |
| `chrome.alarms` API | Schedule periodic checks |
| `chrome.runtime.onMessage` | Content script message handler |
| `timeCalculations.applyRandomOffset` | Randomized time generation |
| Beefor DOM | Direct manipulation of Angular Material inputs |

## Design Decisions

| Decision | Code Evidence | Confidence |
|---------|---------------|------------|
| Plain JS for content script and background (not TypeScript) | `static/content-beefor.js`, `static/background.js` | 🟢 |
| Content script accesses storage directly (no storageService) | `content-beefor.js` uses `chrome.storage.local.get` | 🟢 |
| Background worker accesses storage directly (no storageService) | `background.js` uses `chrome.storage.local.get/set` | 🟢 |
| Month index conversion at service boundary | `beefor/index.ts:93` — `month: month + 1` | 🟢 |
| Event dispatch sequence for Angular Material | `input → change → blur` per field | 🟢 |
| Hardcoded timing delays | 500ms, 1000ms, 1000ms intervals | 🟢 |

## Internal State

Content script and background worker are stateless — they read from storage on every invocation. No persistent in-memory state.

## Observability

| Event | Mechanism | Location |
|-------|-----------|----------|
| Auto clock-in triggered | `console.log('[Clockinho] Auto clock-in triggered')` | `background.js:73` |
| Auto clock-out triggered | `console.log('[Clockinho] Auto clock-out triggered')` | `background.js:92` |
| Auto-close triggered | `console.log('[Clockinho] Auto-closed entries after 9 hours')` | `background.js:41` |

## DOM Contract — Beefor Timesheet Selectors

> Extracted by Reviewer from `static/content-beefor.js`
> These selectors are the integration surface with Beefor's Angular Material UI.
> If Beefor changes its markup, these are the points that will break.

| Selector / Pattern | Purpose | Source Line | Fragility |
|-------------------|---------|-------------|-----------|
| `.row-apontamento` | Find all day rows in the timesheet | `content-beefor.js:137` | High — class name is Beefor-specific |
| `input[type="time"]` | Find 6 time input fields within a row | `content-beefor.js:156` | Medium — standard HTML input type |
| `mat-icon` + `textContent === 'save'` | Find save button by Angular Material icon text | `content-beefor.js:178-180` | High — depends on Angular Material icon naming |
| `icon.closest('button')` | Navigate from icon to clickable button parent | `content-beefor.js:181` | Medium — standard DOM traversal |
| `row.querySelector('input')` | Focus first input to activate row | `content-beefor.js:218` | Low — generic |
| `row.textContent` + regex `/(\d{2}\/\d{2}\/\d{4})/` | Extract date (DD/MM/YYYY) from row text content | `content-beefor.js:145-147` | Medium — depends on date format in Beefor UI |
| `window.location.href.includes('time-sheet-beefor/lancamentos')` | Page detection (is Beefor timesheet active?) | `content-beefor.js:521` | Medium — depends on Beefor URL structure |

### Input Field Order (6 fields per row)

```
Index: [0]       [1]     [2]     [3]     [4]     [5]
Name:  Entrada   Int1    Ret1    Int2    Ret2    Saída
       (Entry)   (Break1)(Ret1)  (Break2)(Ret2)  (Exit)
```

### Fill Patterns

| Entries | Fields Used | Mapping |
|---------|------------|---------|
| 2 entries (morning + afternoon) | [0], [1], [2], [5] | entry1.start → [0], entry1.end → [1], entry2.start → [2], entry2.end → [5] |
| 1 entry (no break) | [0], [5] | entry.start → [0], entry.end → [5] |
| Generated times | [0], [1], [2], [5] | entrada → [0], saidaAlmoco → [1], voltaAlmoco → [2], saida → [5] |

### Timing Sequence

```
focusRow() → sleep(500ms) → clearAndSave() → sleep(1000ms) → focusRow() → sleep(500ms) → fillAndSave()
                                                                                          ↓
                                                                              setInputValue() per field:
                                                                                input.value = value
                                                                                dispatch('input')
                                                                                dispatch('change')
                                                                                dispatch('blur')
                                                                              ↓
                                                                              clickSaveButton()
                                                                              ↓
                                                                              sleep(1000ms) between rows
```

---

## Risks and Gaps

- 🟡 **Beefor DOM structure fragile:** Content script depends on specific DOM selectors and Angular Material's event handling. Any Beefor UI update could break auto-fill.
- 🟡 **Hardcoded timing delays:** 500ms/1000ms may be insufficient on slow machines or excessive on fast ones. No adaptive timing.
- 🟡 **Auto clock exact-minute match:** If service worker wakes up late and misses the minute, the trigger is lost. No retry or catch-up.
- 🟡 **No error recovery in month fill:** If one row fails during autoFillMonth, subsequent rows may be affected by DOM state.
- 🔴 **Beefor DOM selectors not documented:** The specific CSS selectors used to find timesheet rows and inputs are in code but not documented — if Beefor changes its markup, identifying what broke requires reading the content script.
