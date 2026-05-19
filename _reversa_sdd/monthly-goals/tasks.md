# Monthly Goals — Implementation Tasks

> Extracted by Reversa Writer from clockinho codebase
> Confidence legend: 🟢 CONFIRMED | 🟡 INFERRED | 🔴 GAP

## Prerequisites

- [ ] `TimeEntry` type and `entriesStore` available (time-tracking unit)
- [ ] `timeCalculations` functions available: `getWorkdaysInMonth`, `getDaysWithData`, `getEntriesForMonth`, `calculateTotalMinutes`
- [ ] `preferencesStore` available for `dailyTargetMinutes`

## Tasks

- [ ] **T-01:** Define `MonthlyGoal` and `MonthlyGoalProgress` interfaces
  - Origin: `src/lib/types/index.ts:154-182`
  - Done when: MonthlyGoal has monthKey, targetHours, createdAt, updatedAt; Progress has monthKey, goal, workedHours, differenceHours, status, percentComplete
  - Confidence: 🟢

- [ ] **T-02:** Implement `isValidMonthKey()` validation
  - Origin: `src/lib/stores/monthlyGoals.svelte.ts:10-13`
  - Done when: Regex `/^\d{4}-(0[1-9]|1[0-2])$/` correctly validates YYYY-MM format
  - Confidence: 🟢

- [ ] **T-03:** Implement `monthlyGoalsStore` with factory function pattern
  - Origin: `src/lib/stores/monthlyGoals.svelte.ts:15-148`
  - Done when: load/save/getGoal/hasGoal/setGoal/removeGoal all work; goals persisted to `clockinho_monthly_goals` key; dual-mode storage detection
  - Confidence: 🟢

- [ ] **T-04:** Implement `calculateSuggestedGoal(monthKey, dailyHours)`
  - Origin: `src/lib/stores/monthlyGoals.svelte.ts:88-96`
  - Done when: Splits monthKey, calls `getWorkdaysInMonth(year, month)` (1-indexed), multiplies by dailyHours
  - Confidence: 🟢

- [ ] **T-05:** Implement `calculateProgress(monthKey, workedMinutes)`
  - Origin: `src/lib/stores/monthlyGoals.svelte.ts:98-133`
  - Done when: Returns correct status (`no_goal`/`pending`/`achieved`/`exceeded`), percentComplete rounds correctly, handles zero targetHours (returns 100%)
  - Confidence: 🟢

- [ ] **T-06:** Implement `MonthCalendar` component with grid generation
  - Origin: `src/lib/components/MonthCalendar.svelte`
  - Done when: Grid starts on correct weekday, shows daysInMonth, highlights days with data, click navigates to day view
  - Confidence: 🟢

- [ ] **T-07:** Implement `MonthSelector` component
  - Origin: `src/lib/components/MonthSelector.svelte`
  - Done when: Previous/next month navigation, year wrapping, displays month/year label
  - Confidence: 🟢

- [ ] **T-08:** Implement `MonthlyGoalPrompt` modal
  - Origin: `src/lib/components/MonthlyGoalPrompt.svelte`
  - Done when: Shows suggested hours, workday count, daily target info; save/skip/close actions
  - Confidence: 🟢

- [ ] **T-09:** Implement `MonthlyGoalProgress` component
  - Origin: `src/lib/components/MonthlyGoalProgress.svelte`
  - Done when: Progress bar, worked/target hours, difference, status indicator; edit and set-goal action buttons
  - Confidence: 🟢

- [ ] **T-10:** Implement `MonthlyGoalEditor` modal
  - Origin: `src/lib/components/MonthlyGoalEditor.svelte`
  - Done when: Shows current target, allows editing value, save and remove actions
  - Confidence: 🟢

- [ ] **T-11:** Wire goal prompt logic in page orchestrator
  - Origin: `src/routes/+page.svelte:284-295`
  - Done when: Prompt shows when viewMode=month, no goal, not skipped; `goalPromptSkipped` Set tracks skips per session
  - Confidence: 🟢

## Test Tasks

- [ ] **TT-01:** Test setGoal: create new, update existing, reject invalid monthKey, reject negative hours
- [ ] **TT-02:** Test removeGoal: removes correctly, no-op for non-existent
- [ ] **TT-03:** Test calculateSuggestedGoal: correct workday count for various months
- [ ] **TT-04:** Test calculateProgress: no_goal, pending, achieved, exceeded scenarios; zero target edge case
- [ ] **TT-05:** Test isValidMonthKey: valid and invalid formats

## Suggested Order

1. **T-01** — Types (foundation)
2. **T-02** — Validation
3. **T-03** — Store (CRUD + persistence)
4. **T-04, T-05** — Calculations
5. **TT-01 through TT-05** — Tests
6. **T-07, T-06** — Month navigation + calendar
7. **T-08, T-09, T-10** — Modals (prompt, progress, editor)
8. **T-11** — Page orchestration

## Gaps Pending (🔴)

- Goals are not included in data export/import — no backup path
- No way to set goals for past months from the prompt (only via manual navigation)
- Workday calculation ignores holidays
