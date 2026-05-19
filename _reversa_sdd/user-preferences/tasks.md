# User Preferences — Implementation Tasks

> Extracted by Reversa Writer from clockinho codebase
> Confidence legend: 🟢 CONFIRMED | 🟡 INFERRED | 🔴 GAP

## Prerequisites

- [ ] `isValidTimeFormat()` and `compareTime()` from timeCalculations available
- [ ] Dual-mode storage detection available

## Tasks

- [ ] **T-01:** Define `UserPreferences`, `AutoClockInConfig`, `AutoClockOutConfig` interfaces and `defaultPreferences` constant
  - Origin: `src/lib/types/index.ts:122-196`
  - Done when: All fields typed, defaults match documented values (dark theme, 480 min target, etc.)
  - Confidence: 🟢

- [ ] **T-02:** Implement `preferencesStore` with factory function pattern
  - Origin: `src/lib/stores/preferences.svelte.ts:10-102`
  - Done when: load merges with defaults, save persists to correct key, all update methods work
  - Confidence: 🟢

- [ ] **T-03:** Implement time validation in `updateWorkStartTime` and `updateWorkEndTime`
  - Origin: `src/lib/stores/preferences.svelte.ts:62-76`
  - Done when: Invalid format throws, end <= start throws, valid values saved
  - Confidence: 🟢

- [ ] **T-04:** Implement range validation in `updateRandomnessThreshold`
  - Origin: `src/lib/stores/preferences.svelte.ts:79-83`
  - Done when: Values outside 0-60 throw, valid values saved
  - Confidence: 🟢

- [ ] **T-05:** Implement `applyTheme()` function with system detection
  - Origin: `src/routes/+page.svelte:91-99`
  - Done when: Dark/light applies correct class, system queries OS preference
  - Confidence: 🟢

- [ ] **T-06:** Implement `PreferencesPage` settings layout
  - Origin: `src/lib/components/PreferencesPage.svelte`
  - Done when: Renders all config sub-components, close button works
  - Confidence: 🟢

- [ ] **T-07:** Implement `ThemeSelector` component (light/dark/system)
  - Origin: `src/lib/components/ThemeSelector.svelte`
  - Done when: Three toggle options, calls updateTheme on selection
  - Confidence: 🟢

- [ ] **T-08:** Implement `AutoClockConfig` component
  - Origin: `src/lib/components/AutoClockConfig.svelte`
  - Done when: Enable toggle, time picker, weekday selector for clock-in; enable toggle + time for clock-out
  - Confidence: 🟢

- [ ] **T-09:** Implement `DailyTargetConfig` component
  - Origin: `src/lib/components/DailyTargetConfig.svelte`
  - Done when: Target hours input (0-24 clamped), break hours input (0-4 clamped)
  - Confidence: 🟢

- [ ] **T-10:** Implement `WorkScheduleConfig` component
  - Origin: `src/lib/components/WorkScheduleConfig.svelte`
  - Done when: Start/end time inputs with validation, randomness slider 0-60
  - Confidence: 🟢

- [ ] **T-11:** Implement `WeekdaySelector` multi-select component
  - Origin: `src/lib/components/WeekdaySelector.svelte`
  - Done when: 7 toggleable day buttons (Sun-Sat), emits selected weekday array
  - Confidence: 🟢

## Test Tasks

- [ ] **TT-01:** Test load: empty storage returns defaults, partial storage merges correctly
- [ ] **TT-02:** Test updateWorkStartTime/EndTime: valid accepted, invalid rejected, end > start enforced
- [ ] **TT-03:** Test updateRandomnessThreshold: 0 and 60 accepted, -1 and 61 rejected
- [ ] **TT-04:** Test save persists to correct storage key

## Suggested Order

1. **T-01** — Types + defaults
2. **T-02** — Store core (load, save)
3. **T-03, T-04** — Validation methods
4. **TT-01 through TT-04** — Tests
5. **T-05** — Theme application
6. **T-11** — WeekdaySelector (primitive, reused)
7. **T-07, T-08, T-09, T-10** — Config components
8. **T-06** — PreferencesPage (assembles sub-components)

## Gaps Pending (🔴)

- No system theme change listener (OS changes not detected in real-time)
- dailyTarget and break validation only in UI, not in store layer
