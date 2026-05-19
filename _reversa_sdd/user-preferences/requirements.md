# User Preferences

> Extracted by Reversa Writer from clockinho codebase
> Confidence legend: 🟢 CONFIRMED | 🟡 INFERRED | 🔴 GAP

## Overview

Manages user configuration: UI theme (light/dark/system), auto clock-in/out scheduling, daily work target, break duration, work schedule hours, and randomness threshold for Beefor time generation. Preferences are loaded with forward-compatible defaults merging.

## Responsibilities

- Persist and load user preferences (dual-mode storage) 🟢
- Apply UI theme (light/dark/system with OS detection) 🟢
- Configure auto clock-in schedule (time + weekdays) 🟢
- Configure auto clock-out schedule (time only) 🟢
- Set daily work target (minutes) and default break duration 🟢
- Set work schedule start/end times with validation 🟢
- Set randomness threshold for generated times 🟢
- Forward-compatible loading: merge saved prefs over defaults 🟢

## Business Rules

- **BR-01:** Time format must be HH:MM, validated by `/^([01]\d|2[0-3]):([0-5]\d)$/`. 🟢
- **BR-02:** Work end time must be strictly after start time (`compareTime(end, start) > 0`). 🟢
- **BR-03:** Randomness threshold clamped to 0–60 minutes. 🟢
- **BR-04:** Daily target UI clamps 0–24 hours (0–1440 minutes). 🟢
- **BR-05:** Break duration UI clamps 0–4 hours (0–240 minutes). 🟢
- **BR-06:** Default theme is `dark`. Default weekdays are Mon–Fri `[1,2,3,4,5]`. 🟢
- **BR-07:** Loading merges saved values over defaults: `{ ...defaultPreferences, ...loaded }`. New fields added in future versions get defaults automatically. 🟢
- **BR-08:** Auto clock-in weekdays use JS Date convention: 0=Sunday, 6=Saturday. 🟢

## Functional Requirements

| ID | Requirement | Priority | Acceptance Criterion |
|----|------------|----------|---------------------|
| RF-01 | Update theme (light/dark/system) | Must | Theme applied via CSS class toggle on `<html>` |
| RF-02 | Configure auto clock-in (enabled, time, weekdays) | Must | Preferences saved, background worker reads on next alarm |
| RF-03 | Configure auto clock-out (enabled, time) | Must | Preferences saved, background worker reads on next alarm |
| RF-04 | Set daily target minutes | Must | Value persisted, used by prediction + suggested goals |
| RF-05 | Set default break minutes | Must | Value persisted, used by prediction + auto-fill |
| RF-06 | Set work start time (HH:MM validated) | Must | Throws on invalid format |
| RF-07 | Set work end time (HH:MM, must be > start) | Must | Throws on invalid format or end <= start |
| RF-08 | Set randomness threshold (0–60 min) | Should | Throws if outside range |
| RF-09 | Load preferences with defaults merge | Must | New fields get defaults; existing fields preserved |

## Non-Functional Requirements

| Type | Inferred Requirement | Code Evidence | Confidence |
|------|---------------------|---------------|------------|
| Forward compatibility | Merge with defaults ensures new fields exist | `preferences.svelte.ts:26` | 🟢 |
| Responsiveness | Theme toggled via CSS class, no page reload | `+page.svelte:91-99` | 🟢 |

## Acceptance Criteria

```gherkin
Scenario: Apply dark theme
  Given preferences.theme is "dark"
  When applyTheme is called
  Then document.documentElement has class "dark"

Scenario: Apply system theme (dark OS)
  Given preferences.theme is "system" and OS prefers dark
  When applyTheme is called
  Then document.documentElement has class "dark"

Scenario: Reject invalid time format
  Given the user enters "25:00" as work start time
  When updateWorkStartTime is called
  Then an error is thrown "Invalid time format"

Scenario: Reject end time before start
  Given work start time is "09:00"
  When the user sets work end time to "08:00"
  Then an error is thrown "End time must be after start time"

Scenario: Forward-compatible loading
  Given stored preferences lack "randomnessThresholdMinutes" field
  When preferences are loaded
  Then randomnessThresholdMinutes defaults to 30
  And all other stored values are preserved
```

## Priority (MoSCoW)

| Requirement | MoSCoW | Justification |
|------------|--------|---------------|
| Theme (RF-01) | Must | Core UX, dark mode is default |
| Auto clock config (RF-02, RF-03) | Must | Key automation feature |
| Daily target + break (RF-04, RF-05) | Must | Used by prediction, goals, and Beefor |
| Work schedule times (RF-06, RF-07) | Must | Used by auto-fill and Beefor generation |
| Randomness threshold (RF-08) | Should | Beefor-specific, power user setting |
| Defaults merge (RF-09) | Must | Required for forward compatibility |

## Code Traceability

| File | Function / Class | Coverage |
|------|-----------------|----------|
| `src/lib/stores/preferences.svelte.ts` | `preferencesStore` (factory) | 🟢 |
| `src/lib/services/timeCalculations.ts` | `isValidTimeFormat`, `compareTime` | 🟢 |
| `src/lib/components/PreferencesPage.svelte` | Settings page layout | 🟢 |
| `src/lib/components/AutoClockConfig.svelte` | Auto clock-in/out toggle | 🟢 |
| `src/lib/components/DailyTargetConfig.svelte` | Target + break config | 🟢 |
| `src/lib/components/WorkScheduleConfig.svelte` | Work hours + randomness | 🟢 |
| `src/lib/components/ThemeSelector.svelte` | Light/dark/system toggle | 🟢 |
| `src/lib/components/WeekdaySelector.svelte` | Day-of-week multi-select | 🟢 |
| `src/lib/types/index.ts` | UserPreferences, defaultPreferences | 🟢 |
