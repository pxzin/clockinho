# User Preferences — Technical Design

> Extracted by Reversa Writer from clockinho codebase
> Confidence legend: 🟢 CONFIRMED | 🟡 INFERRED | 🔴 GAP

## Interface

### preferencesStore (factory function singleton)

| Symbol | Signature | Return | Notes |
|--------|----------|--------|-------|
| `preferences` | getter | `UserPreferences` | Current reactive state |
| `loading` | getter | `boolean` | Loading state |
| `load()` | `()` | `Promise<void>` | Loads from storage, merges with defaults |
| `save()` | `(newPrefs: UserPreferences)` | `Promise<void>` | Full replace + persist |
| `updateTheme()` | `(theme)` | `Promise<void>` | Spread + save |
| `updateAutoClockIn()` | `(config)` | `Promise<void>` | Spread + save |
| `updateAutoClockOut()` | `(config)` | `Promise<void>` | Spread + save |
| `updateDailyTarget()` | `(minutes: number)` | `Promise<void>` | Spread + save |
| `updateDefaultBreak()` | `(minutes: number)` | `Promise<void>` | Spread + save |
| `updateWorkStartTime()` | `(time: string)` | `Promise<void>` | Validates HH:MM, spread + save |
| `updateWorkEndTime()` | `(time: string)` | `Promise<void>` | Validates HH:MM + end > start, spread + save |
| `updateRandomnessThreshold()` | `(minutes: number)` | `Promise<void>` | Validates 0-60, spread + save |

## Main Flow: Load Preferences

1. `preferencesStore.load()` called on app init → `+page.svelte:46` 🟢
2. Detects context: `isExtensionContext()` → `preferences.svelte.ts:6-8` 🟢
3. Reads from `chrome.storage.local.get('clockinho_preferences')` or `localStorage` 🟢
4. Merges with defaults: `{ ...defaultPreferences, ...loaded }` → `preferences.svelte.ts:26` 🟢
5. On error: falls back to `defaultPreferences` 🟢
6. `loading = false` 🟢

## Main Flow: Apply Theme

1. `$effect` watches `preferencesStore.preferences.theme` → `+page.svelte:87-89` 🟢
2. `applyTheme(theme)` called → `+page.svelte:91-99` 🟢
3. If `system`: queries `matchMedia('(prefers-color-scheme: dark)')` → `+page.svelte:94` 🟢
4. Toggles `dark` class on `document.documentElement` → `+page.svelte:97` 🟢
5. UnoCSS + Radix colors respond to the `dark` class 🟢

## Main Flow: Update Preference

All update methods follow the same pattern:
1. Validate input (for time/range fields only) 🟢
2. Spread current preferences with new value: `{ ...preferences, [field]: value }` 🟢
3. Call `save(newPrefs)` which updates reactive state + persists 🟢

## Alternative Flows

- **Invalid time format:** `updateWorkStartTime` / `updateWorkEndTime` throw `Error` with descriptive message → `preferences.svelte.ts:63-66, 70-71` 🟢
- **End <= start:** `updateWorkEndTime` throws when `compareTime(end, start) <= 0` → `preferences.svelte.ts:73-75` 🟢
- **Randomness out of range:** `updateRandomnessThreshold` throws when `< 0 || > 60` → `preferences.svelte.ts:80-82` 🟢

## Dependencies

| Component | How Used |
|-----------|----------|
| `timeCalculations.isValidTimeFormat` | Validates HH:MM input |
| `timeCalculations.compareTime` | Ensures end > start |
| `chrome.storage.local` / `localStorage` | Persistence layer |

## Design Decisions

| Decision | Code Evidence | Confidence |
|---------|---------------|------------|
| Factory function wrapping $state closure | `preferences.svelte.ts:10` | 🟢 |
| Each update is a full save (no partial writes) | All update methods call `save({ ...preferences, ... })` | 🟢 |
| Separate storage key from main data | `PREFS_KEY = 'clockinho_preferences'` | 🟢 |
| Defaults merge on load (not migration) | `preferences.svelte.ts:26` | 🟢 |
| Default theme is `dark`, not `system` | `types/index.ts:188` | 🟢 |
| Auto clock-in weekdays default Mon-Fri | `types/index.ts:189` — `[1,2,3,4,5]` | 🟢 |

## Internal State

| Field | Type | Initial | Mutated By |
|-------|------|---------|-----------|
| `preferences` | `UserPreferences` | `defaultPreferences` | load, all update methods |
| `loading` | `boolean` | `true` | load |

## Default Values

| Field | Default | Source |
|-------|---------|-------|
| theme | `'dark'` | `types/index.ts:188` |
| autoClockIn | `{ enabled: false, time: null, weekdays: [1,2,3,4,5] }` | `types/index.ts:189` |
| autoClockOut | `{ enabled: false, time: null }` | `types/index.ts:190` |
| dailyTargetMinutes | `480` (8h) | `types/index.ts:191` |
| defaultBreakMinutes | `60` (1h) | `types/index.ts:192` |
| workStartTime | `'09:00'` | `types/index.ts:193` |
| workEndTime | `'18:00'` | `types/index.ts:194` |
| randomnessThresholdMinutes | `30` | `types/index.ts:195` |

## Risks and Gaps

- 🟡 **No system theme change listener:** Theme is applied once on load and on preference change, but does not react to OS theme changes when set to `system`. A `matchMedia` change listener would be needed.
- 🟡 **Preferences read by background worker directly:** `background.js` reads `clockinho_preferences` from storage directly, not through the store. Changes in the UI are eventually consistent (next alarm cycle).
- 🟡 **No validation on dailyTarget and defaultBreak in store:** Validation (0-24h, 0-4h) is only in UI components, not in the store. Direct API calls could set invalid values.
