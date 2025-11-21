# Tasks: Clock-In Tracker

**Branch**: `001-clock-in-tracker` | **Generated**: 2025-11-21 | **Spec**: [spec.md](./spec.md)

## Implementation Strategy

**MVP Scope**: User Stories 1 & 2 (P1) - Clock-in/out + View daily records
**Incremental Delivery**: Each user story phase is independently testable and deployable

## Dependencies

```mermaid
graph TD
    Setup[Phase 1: Setup] --> Foundation[Phase 2: Foundation]
    Foundation --> US1[Phase 3: US1 Clock-In/Out]
    Foundation --> US2[Phase 4: US2 View Records]
    US1 --> US3[Phase 5: US3 Extension]
    US2 --> US3
    US1 --> US4[Phase 6: US4 Edit Entries]
    US2 --> US4
    US3 --> US5[Phase 7: US5 Beefor]
    US4 --> US5
    US5 --> Polish[Phase 8: Polish]
```

---

## Phase 1: Setup

Project initialization and tooling configuration.

- [x] T001 Initialize SvelteKit project with TypeScript in repository root
- [x] T002 [P] Configure UnoCSS with Radix preset in `uno.config.ts`
- [x] T003 [P] Configure ESLint + Prettier in `eslint.config.js` and `.prettierrc`
- [x] T004 [P] Configure Vitest in `vite.config.ts`
- [x] T005 Create TypeScript interfaces in `src/lib/types/index.ts` per data-model.md
- [x] T006 Create Chrome extension manifest v3 in `static/manifest.json`
- [x] T007 Configure SvelteKit static adapter in `svelte.config.js`

---

## Phase 2: Foundation

Blocking prerequisites for all user stories.

- [x] T008 Implement storage service in `src/lib/services/storage.ts` per storage-api.md contract
- [x] T009 [P] Implement time calculation utilities in `src/lib/services/timeCalculations.ts`
- [x] T010 [P] Implement date formatting utilities in `src/lib/utils/formatDate.ts`
- [x] T011 [P] Create Button primitive component in `src/lib/components/primitives/Button.svelte`
- [x] T012 [P] Create Card primitive component in `src/lib/components/primitives/Card.svelte`
- [x] T013 [P] Create Input primitive component in `src/lib/components/primitives/Input.svelte`
- [x] T014 [P] Create Icon primitive component in `src/lib/components/primitives/Icon.svelte`
- [x] T015 Create primitives barrel export in `src/lib/components/primitives/index.ts`
- [x] T016 [P] Create EmptyState component in `src/lib/components/EmptyState.svelte`
- [x] T017 [P] Create LoadingState component in `src/lib/components/LoadingState.svelte`
- [x] T018 [P] Create ErrorState component in `src/lib/components/ErrorState.svelte`
- [x] T019 Create global styles with Radix tokens in `src/app.css`
- [x] T020 Create entries store with Svelte 5 runes in `src/lib/stores/entries.svelte.ts`
- [x] T021 Create UI state store in `src/lib/stores/ui.svelte.ts`

---

## Phase 3: User Story 1 - Quick Clock-In/Out (P1)

**Goal**: Users can quickly record when they start and stop working.

**Independent Test**: Open app → Click "Clock In" → Wait → Click "Clock Out" → Verify entry recorded with correct timestamps.

- [x] T022 [US1] Create Clock component (live time display) in `src/lib/components/Clock.svelte`
- [x] T023 [US1] Create ClockInButton component in `src/lib/components/ClockInButton.svelte`
- [x] T024 [US1] Create Header component in `src/lib/components/Header.svelte`
- [x] T025 [US1] Implement clock-in action in entries store `src/lib/stores/entries.svelte.ts`
- [x] T026 [US1] Implement clock-out action in entries store `src/lib/stores/entries.svelte.ts`
- [x] T027 [US1] Implement active entry elapsed time calculation in `src/lib/services/timeCalculations.ts`
- [x] T028 [US1] Create main page layout with clock-in UI in `src/routes/+page.svelte`
- [x] T029 [US1] Add visual indicator for clocked-in state in ClockInButton component
- [x] T030 [US1] Write unit tests for clock-in/out logic in `tests/unit/stores/entries.test.ts`

---

## Phase 4: User Story 2 - View Daily Time Records (P1)

**Goal**: Users can view time entries for any given day with totals.

**Independent Test**: Navigate to different dates → Verify entries display correctly with accurate totals.

- [x] T031 [US2] Create DateSelector component in `src/lib/components/DateSelector.svelte`
- [x] T032 [US2] Create DayEntries component in `src/lib/components/DayEntries.svelte`
- [x] T033 [US2] Implement getEntriesByDate in storage service `src/lib/services/storage.ts`
- [x] T034 [US2] Implement daily total calculation in `src/lib/services/timeCalculations.ts`
- [x] T035 [US2] Add selected date state to UI store `src/lib/stores/ui.svelte.ts`
- [x] T036 [US2] Integrate DateSelector and DayEntries into main page `src/routes/+page.svelte`
- [x] T037 [US2] Add empty state when no entries for selected date
- [x] T038 [US2] Write unit tests for date filtering in `tests/unit/services/storage.test.ts`

### Phase 4b: Month Calendar Navigation

**Goal**: Users can navigate months and see calendar with days that have data highlighted.

- [x] T078 [US2] Create MonthCalendar component in `src/lib/components/MonthCalendar.svelte`
- [x] T079 [US2] Create MonthSelector component for navigating between months `src/lib/components/MonthSelector.svelte`
- [x] T080 [US2] Implement getEntriesForMonth in storage service to get all entries for a month
- [x] T081 [US2] Create getDaysWithData utility to identify which days have entries
- [x] T082 [US2] Add month view toggle to UI store `src/lib/stores/ui.svelte.ts`
- [x] T083 [US2] Style calendar days with data distinct from empty days
- [x] T084 [US2] Add click handler to navigate from calendar day to day view
- [x] T085 [US2] Integrate MonthCalendar into main page with view toggle

---

## Phase 5: User Story 3 - Chrome Extension (P2)

**Goal**: App runs as Chrome extension popup with shared storage.

**Independent Test**: Load extension in Chrome → Clock in → Close popup → Reopen → Verify state persisted.

- [x] T039 [US3] Update manifest.json with popup configuration in `static/manifest.json`
- [x] T040 [US3] Add extension icons (16, 48, 128px) to `static/icons/`
- [x] T041 [US3] Configure build output for extension in `svelte.config.js`
- [x] T042 [US3] Test storage persistence across popup open/close cycles
- [x] T043 [US3] Add responsive styles for popup dimensions (320-400px width) in `src/app.css`
- [x] T044 [US3] Create service worker for 9-hour auto-close in `static/background.js`
- [x] T045 [US3] Register alarm for auto-close check in background service worker

---

## Phase 6: User Story 4 - Edit Time Entries (P2)

**Goal**: Users can manually create, edit, and delete time entries.

**Independent Test**: Create entry → Edit times → Verify changes persist and totals recalculate.

- [x] T046 [US4] Create EntryForm component in `src/lib/components/EntryForm.svelte`
- [x] T047 [US4] Implement entry validation (overlap detection) in `src/lib/services/storage.ts`
- [x] T048 [US4] Add edit action to DayEntries component
- [x] T049 [US4] Add delete action with confirmation to DayEntries component
- [x] T050 [US4] Implement manual entry creation flow in main page
- [x] T051 [US4] Add overlap error handling and user alert
- [x] T052 [US4] Write unit tests for overlap detection in `tests/unit/services/storage.test.ts`

---

## Phase 7: User Story 5 - Beefor Auto-Fill (P3)

**Goal**: Extension auto-fills recorded hours into Beefor timesheet.

**Independent Test**: Navigate to app.beefor.io → Trigger auto-fill → Verify fields populated correctly.

- [x] T053 [US5] Research Beefor form structure and submission endpoints
- [x] T054 [US5] Create Beefor service module in `src/lib/services/beefor/index.ts`
- [x] T055 [US5] Implement page detection for app.beefor.io in content script
- [x] T056 [US5] Create content script for Beefor injection in `static/content-beefor.js`
- [x] T057 [US5] Add host permission for app.beefor.io in `static/manifest.json`
- [x] T058 [US5] Implement data mapping from TimeEntry to Beefor fields
- [x] T059 [US5] Add "Auto-fill Beefor" button to popup when on Beefor page
- [x] T060 [US5] Handle auto-fill errors and show user feedback

---

## Phase 8: Polish & Cross-Cutting

Final refinements and export functionality.

- [x] T061 Implement JSON export functionality in `src/lib/services/storage.ts`
- [x] T062 Add export button to Header component
- [x] T063 Add storage quota warning when approaching limit
- [x] T064 Review and document all components in `src/lib/components/`
- [x] T065 Run full lint and type check, fix any issues
- [x] T066 Create README.md with setup and usage instructions

---

## Phase 9: User Story 6 - User Preferences (P2)

**Goal**: Users can configure theme and auto clock-in/out schedules.

**Independent Test**: Configure preferences → Verify theme changes → Verify auto clock-in triggers on schedule.

- [x] T067 [US6] Add UserPreferences interface to `src/lib/types/index.ts`
- [x] T068 [US6] Create preferences store in `src/lib/stores/preferences.svelte.ts`
- [x] T069 [US6] Update storage service to handle preferences in `src/lib/services/storage.ts`
- [x] T070 [US6] Create PreferencesPage component in `src/lib/components/PreferencesPage.svelte`
- [x] T071 [US6] [P] Create ThemeSelector component in `src/lib/components/ThemeSelector.svelte`
- [x] T072 [US6] [P] Create AutoClockConfig component in `src/lib/components/AutoClockConfig.svelte`
- [x] T073 [US6] [P] Create WeekdaySelector component in `src/lib/components/WeekdaySelector.svelte`
- [x] T074 [US6] Implement theme switching (light/dark/system) with CSS variables
- [x] T075 [US6] Add settings button to Header component
- [x] T076 [US6] Update background.js with auto clock-in/out alarm logic
- [x] T077 [US6] Write unit tests for preferences store in `tests/unit/stores/preferences.test.ts`

---

## Parallel Execution Opportunities

**Phase 2** (Foundation):
- T011, T012, T013, T014 (primitives) can run in parallel
- T016, T017, T018 (state components) can run in parallel
- T009, T010 (utilities) can run in parallel

**Phase 3 & 4** (US1 & US2):
- Can start in parallel after Foundation completes
- T022, T023, T024 (US1 components) independent of T031, T032 (US2 components)

**Phase 5 & 6** (US3 & US4):
- Can start in parallel after US1 & US2 complete

---

## Summary

| Phase | User Story | Task Count |
|-------|------------|------------|
| 1 | Setup | 7 |
| 2 | Foundation | 14 |
| 3 | US1: Clock-In/Out | 9 |
| 4 | US2: View Records | 8 |
| 5 | US3: Extension | 7 |
| 6 | US4: Edit Entries | 7 |
| 7 | US5: Beefor | 8 |
| 8 | Polish | 6 |
| **Total** | | **66** |

**MVP**: Phases 1-4 (38 tasks) delivers core clock-in/out with daily view
**Full Feature**: All 66 tasks including Beefor integration
