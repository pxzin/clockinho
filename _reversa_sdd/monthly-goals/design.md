# Monthly Goals — Technical Design

> Extracted by Reversa Writer from clockinho codebase
> Confidence legend: 🟢 CONFIRMED | 🟡 INFERRED | 🔴 GAP

## Interface

### monthlyGoalsStore (factory function singleton)

| Symbol | Signature | Return | Notes |
|--------|----------|--------|-------|
| `goals` | getter | `MonthlyGoal[]` | All persisted goals |
| `loading` | getter | `boolean` | Loading state |
| `load()` | `()` | `Promise<void>` | Loads from storage, ensures array |
| `getGoal()` | `(monthKey: string)` | `MonthlyGoal \| null` | Lookup by key |
| `hasGoal()` | `(monthKey: string)` | `boolean` | Existence check |
| `setGoal()` | `(monthKey: string, targetHours: number)` | `Promise<void>` | Create or update |
| `removeGoal()` | `(monthKey: string)` | `Promise<void>` | Delete |
| `calculateSuggestedGoal()` | `(monthKey: string, dailyHours: number)` | `number` | workdays × dailyHours |
| `calculateProgress()` | `(monthKey: string, workedMinutes: number)` | `MonthlyGoalProgress` | Full progress object |

## Main Flow: Set Goal

1. User navigates to month view → `+page.svelte:457` 🟢
2. If no goal for current month and not skipped → shows `MonthlyGoalPrompt` → `+page.svelte:284-295` 🟢
3. Prompt displays suggested goal: `workdays × dailyTargetMinutes / 60` → `+page.svelte:263-268` 🟢
4. User accepts or modifies value → `handleGoalSave(targetHours)` → `+page.svelte:297` 🟢
5. `monthlyGoalsStore.setGoal(monthKey, targetHours)` validates key and value → `monthlyGoals.svelte.ts:54-81` 🟢
6. If goal exists: updates in-place; if new: appends to array → `monthlyGoals.svelte.ts:65-78` 🟢
7. `save()` persists to storage → `monthlyGoals.svelte.ts:38-44` 🟢

## Main Flow: View Progress

1. `currentMonthKey` derived: `YYYY-${(month+1).padStart(2,'0')}` → `+page.svelte:255-257` 🟢
2. `monthTotalMinutes` derived from `calculateTotalMinutes(getEntriesForMonth(...))` → `+page.svelte:238-240` 🟢
3. `monthProgress` derived from `calculateProgress(monthKey, monthTotalMinutes)` → `+page.svelte:279-281` 🟢
4. Progress calculation: `workedHours = minutes / 60`, `difference = worked - target`, status derived → `monthlyGoals.svelte.ts:98-133` 🟢
5. `MonthlyGoalProgress` component renders bar + stats → `+page.svelte:475-479` 🟢

## Main Flow: Calendar Generation

1. `MonthCalendar` receives year, month (0-indexed), daysWithData, totalMinutes → `+page.svelte:466-473` 🟢
2. Calculates grid: `startDayOfWeek` blank cells + 1..daysInMonth → `MonthCalendar.svelte:17-36` 🟢
3. Days with entries highlighted via `daysWithData` Set → `getDaysWithData()` in `timeCalculations.ts:97-108` 🟢
4. Click on day → `selectDayFromCalendar(date)` → switches to day view → `ui.svelte.ts:104-107` 🟢

## Alternative Flows

- **Skip prompt:** User clicks skip → monthKey added to `goalPromptSkipped` Set (session-only) → `+page.svelte:302-305` 🟢
- **Edit goal:** User clicks edit on progress bar → opens `MonthlyGoalEditor` modal → `+page.svelte:530-538` 🟢
- **Remove goal:** From editor, user clicks remove → `monthlyGoalsStore.removeGoal()` → `+page.svelte:324-327` 🟢

## Dependencies

| Component | How Used |
|-----------|----------|
| `timeCalculations.getWorkdaysInMonth` | Suggested goal calculation (1-indexed month) |
| `timeCalculations.getDaysWithData` | Calendar day highlighting (0-indexed month) |
| `timeCalculations.getEntriesForMonth` | Month total minutes (0-indexed month) |
| `timeCalculations.calculateTotalMinutes` | Sum worked minutes for progress |
| `preferencesStore.preferences.dailyTargetMinutes` | Daily target for suggested goal |
| `entriesStore.entries` | Source data for month totals and calendar |

## Design Decisions

| Decision | Code Evidence | Confidence |
|---------|---------------|------------|
| Factory function pattern (closure over $state) | `monthlyGoals.svelte.ts:15` | 🟢 |
| Separate storage key from entries | `GOALS_KEY = 'clockinho_monthly_goals'` | 🟢 |
| Goals not included in export/import | `storage.ts:187-261` — only entries exported | 🟢 |
| Month key 1-indexed in storage, 0-indexed in JS Date | `+page.svelte:256` — `month + 1` conversion | 🟢 |
| Progress is computed, never persisted | `monthlyGoals.svelte.ts:98` — calculated on call | 🟢 |
| Goal prompt skip is ephemeral (not persisted) | `+page.svelte:40` — `$state<Set<string>>` | 🟢 |

## Internal State

| Field | Type | Initial | Mutated By |
|-------|------|---------|-----------|
| `goals` | `MonthlyGoal[]` | `[]` | load, setGoal, removeGoal |
| `loading` | `boolean` | `true` | load |

## Risks and Gaps

- 🟡 **Month index mismatch:** `getWorkdaysInMonth` expects 1-indexed month, `getDaysWithData` and `getEntriesForMonth` expect 0-indexed. Callers must know which convention to use. This has already caused a bug (ADR-002).
- 🟡 **Goals not in export/import:** If user exports and imports data, goals are NOT transferred. This may surprise users.
- 🟡 **No goal history:** When a goal is updated, the previous value is overwritten. No audit trail.
