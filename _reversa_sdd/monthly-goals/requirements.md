# Monthly Goals

> Extracted by Reversa Writer from clockinho codebase
> Confidence legend: 🟢 CONFIRMED | 🟡 INFERRED | 🔴 GAP

## Overview

Allows users to set monthly work hour targets and track progress against them. Goals are stored per month key (YYYY-MM), with system-calculated suggestions based on workdays and daily target. Includes a calendar view with entry indicators and a progress bar.

## Responsibilities

- Set, update, and remove monthly hour targets 🟢
- Calculate suggested goal from workdays × daily target hours 🟢
- Track progress: worked hours vs target, status, percentage 🟢
- Display month calendar with entry indicators 🟢
- Prompt user to set goal when viewing a month without one 🟢
- Allow skipping goal prompt (ephemeral, per session) 🟢

## Business Rules

- **BR-01:** Month key must match `/^\d{4}-(0[1-9]|1[0-2])$/` format. 🟢
- **BR-02:** Target hours must be >= 0 (can be decimal, e.g., 160.5). 🟢
- **BR-03:** Workdays = Monday–Friday only. No holidays or custom days. 🟢
- **BR-04:** Suggested goal = `getWorkdaysInMonth(year, month) × (dailyTargetMinutes / 60)`. 🟢
- **BR-05:** Progress status: `no_goal` (no goal set), `pending` (under target), `achieved` (exact), `exceeded` (over). 🟢
- **BR-06:** Percentage can exceed 100% when hours surpass target. 🟢
- **BR-07:** Goal prompt appears when viewing month view without a goal; skipped months are stored in session-only Set. 🟢 [Reviewer: current behavior confirmed, but user wants skip to be persisted — see GAP-13 / new RF-10]
- **BR-09:** *(NEW — user validated)* Goal prompt skip should be persisted to storage and editable (re-enable prompt). Current ephemeral behavior is an oversight. 🔴
- **BR-08:** Goals are persisted independently from entries (separate storage key `clockinho_monthly_goals`). 🟢

## Functional Requirements

| ID | Requirement | Priority | Acceptance Criterion |
|----|------------|----------|---------------------|
| RF-01 | Set a monthly goal with target hours | Must | Goal persisted with monthKey, targetHours, timestamps |
| RF-02 | Update an existing goal's target hours | Must | updatedAt refreshed, targetHours changed |
| RF-03 | Remove a monthly goal | Must | Goal removed from array, storage updated |
| RF-04 | Calculate suggested goal from workdays × daily hours | Must | Correct workday count (Mon-Fri), multiplied by daily target |
| RF-05 | Calculate progress (worked hours, difference, status, %) | Must | workedMinutes / 60, correct status derivation |
| RF-06 | Display month calendar with day indicators | Should | Grid shows days with data highlighted |
| RF-07 | Prompt to set goal when viewing month without one | Should | Modal with suggestion, save/skip/close options |
| RF-08 | Navigate between months (year/month selector) | Must | Year and month changeable, UI updates accordingly |
| RF-09 | Edit existing goal via editor modal | Should | Shows current value, allows save or remove |

## Non-Functional Requirements

| Type | Inferred Requirement | Code Evidence | Confidence |
|------|---------------------|---------------|------------|
| Performance | Progress recalculated on every render via $derived | `+page.svelte:279-281` | 🟢 |
| Data size | Goals array grows linearly (one per month used) | `monthlyGoals.svelte.ts:16` | 🟢 |

## Acceptance Criteria

```gherkin
Scenario: Set a new monthly goal
  Given no goal exists for "2026-01"
  When the user sets a goal of 160 hours for "2026-01"
  Then a MonthlyGoal is created with monthKey="2026-01" and targetHours=160
  And it is persisted to storage

Scenario: Suggested goal calculation
  Given January 2026 has 22 workdays and daily target is 8 hours
  When suggested goal is calculated for "2026-01"
  Then the result is 176 hours

Scenario: Progress tracking — pending
  Given a goal of 160 hours for "2026-01"
  And the user has worked 4800 minutes (80 hours) in January
  When progress is calculated
  Then workedHours=80, differenceHours=-80, status="pending", percentComplete=50

Scenario: Progress tracking — exceeded
  Given a goal of 160 hours and 10200 minutes (170 hours) worked
  When progress is calculated
  Then status="exceeded", percentComplete=106

Scenario: Remove goal
  Given a goal exists for "2026-01"
  When the user removes the goal
  Then the goal is deleted from storage
  And progress status becomes "no_goal"

Scenario: Goal prompt skip is ephemeral
  Given no goal for "2026-02" and the user skips the prompt
  When the user navigates away and back to "2026-02"
  Then the prompt does NOT reappear in this session
  But if the extension is restarted, the prompt appears again

Scenario: Invalid month key rejected
  Given the user attempts to set a goal with monthKey "2026-13"
  When setGoal is called
  Then an error is thrown with "Invalid month key format"
```

## Priority (MoSCoW)

| Requirement | MoSCoW | Justification |
|------------|--------|---------------|
| Set/update/remove goal (RF-01-03) | Must | Core CRUD for the feature |
| Suggested goal calculation (RF-04) | Must | Key UX — guides user to reasonable targets |
| Progress calculation (RF-05) | Must | Primary value of the feature |
| Month navigation (RF-08) | Must | Required to access different months |
| Calendar view (RF-06) | Should | Visual aid, but progress bar is primary |
| Goal prompt (RF-07) | Should | Encourages goal setting, but optional |
| Goal editor modal (RF-09) | Should | Edit existing, could use prompt modal instead |

## Code Traceability

| File | Function / Class | Coverage |
|------|-----------------|----------|
| `src/lib/stores/monthlyGoals.svelte.ts` | `monthlyGoalsStore` | 🟢 |
| `src/lib/services/timeCalculations.ts` | `getWorkdaysInMonth`, `getDaysWithData`, `getEntriesForMonth` | 🟢 |
| `src/lib/components/MonthlyGoalProgress.svelte` | Progress bar + stats | 🟢 |
| `src/lib/components/MonthlyGoalPrompt.svelte` | New goal suggestion modal | 🟢 |
| `src/lib/components/MonthlyGoalEditor.svelte` | Edit/remove goal modal | 🟢 |
| `src/lib/components/MonthCalendar.svelte` | Calendar grid | 🟢 |
| `src/lib/components/MonthSelector.svelte` | Year/month navigation | 🟢 |
| `src/lib/types/index.ts` | MonthlyGoal, MonthlyGoalProgress | 🟢 |
