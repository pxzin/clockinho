# Tasks: Metas Mensais de Trabalho

**Input**: Design documents from `/specs/002-monthly-work-goals/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/

**Tests**: Testes unitários serão incluídos conforme Constitution Check (80% coverage em critical paths).

**Organization**: Tasks são agrupadas por user story para permitir implementação e testes independentes.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Pode rodar em paralelo (arquivos diferentes, sem dependências)
- **[Story]**: Qual user story esta task pertence (e.g., US1, US2, US3)
- Paths exatos incluídos nas descrições

## Path Conventions

- **Single project**: `src/`, `tests/` no root do repositório
- Paths baseados na estrutura definida em plan.md

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Preparação de tipos e defaults para a feature

- [x] T001 [P] Extend UserPreferences interface with workStartTime, workEndTime, randomnessThresholdMinutes in src/lib/types/index.ts
- [x] T002 [P] Add MonthlyGoal interface in src/lib/types/index.ts
- [x] T003 [P] Add MonthlyGoalProgress interface in src/lib/types/index.ts
- [x] T004 Update defaultPreferences with new fields (workStartTime: '09:00', workEndTime: '18:00', randomnessThresholdMinutes: 30) in src/lib/types/index.ts
- [x] T005 [P] Export new components from src/lib/components/index.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Utilitários e funções base que DEVEM estar completos antes de qualquer user story

**⚠️ CRITICAL**: Nenhuma user story pode começar até esta fase estar completa

- [x] T006 [P] Add isValidTimeFormat(time: string) function in src/lib/services/timeCalculations.ts
- [x] T007 [P] Add compareTime(time1, time2) function in src/lib/services/timeCalculations.ts
- [x] T008 [P] Add getWorkdaysInMonth(year, month) function in src/lib/services/timeCalculations.ts
- [x] T009 [P] Add applyRandomOffset(baseTime, maxOffsetMinutes, direction) function in src/lib/services/timeCalculations.ts
- [x] T010 [P] Unit test for isValidTimeFormat in tests/unit/services/timeCalculations.test.ts
- [x] T011 [P] Unit test for compareTime in tests/unit/services/timeCalculations.test.ts
- [x] T012 [P] Unit test for getWorkdaysInMonth in tests/unit/services/timeCalculations.test.ts
- [x] T013 [P] Unit test for applyRandomOffset in tests/unit/services/timeCalculations.test.ts

**Checkpoint**: Foundation ready - user story implementation can now begin

---

## Phase 3: User Story 1 - Configurar Jornada Diária (Priority: P1) 🎯 MVP

**Goal**: Permitir que o usuário configure horas esperadas por dia, horários comerciais (início/fim) e threshold de aleatoriedade

**Independent Test**: Acessar configurações, alterar valores e verificar que são persistidos e exibidos corretamente

### Tests for User Story 1

- [x] T014 [P] [US1] Unit test for updateWorkStartTime in tests/unit/stores/preferences.test.ts
- [x] T015 [P] [US1] Unit test for updateWorkEndTime in tests/unit/stores/preferences.test.ts
- [x] T016 [P] [US1] Unit test for updateRandomnessThreshold in tests/unit/stores/preferences.test.ts
- [x] T017 [P] [US1] Unit test for validation (end > start, range 0-60) in tests/unit/stores/preferences.test.ts

### Implementation for User Story 1

- [x] T018 [US1] Add updateWorkStartTime(time: string) method to preferencesStore in src/lib/stores/preferences.svelte.ts
- [x] T019 [US1] Add updateWorkEndTime(time: string) method with validation (must be > startTime) in src/lib/stores/preferences.svelte.ts
- [x] T020 [US1] Add updateRandomnessThreshold(minutes: number) method with validation (0-60) in src/lib/stores/preferences.svelte.ts
- [x] T021 [P] [US1] Create WorkScheduleConfig.svelte component in src/lib/components/WorkScheduleConfig.svelte
- [x] T022 [US1] Implement time inputs (start/end) with validation feedback in WorkScheduleConfig.svelte
- [x] T023 [US1] Implement randomness slider/input (0-60 min) in WorkScheduleConfig.svelte
- [x] T024 [US1] Implement preview of entry/exit time ranges in WorkScheduleConfig.svelte
- [x] T025 [US1] Integrate WorkScheduleConfig in PreferencesPage.svelte in src/lib/components/PreferencesPage.svelte

**Checkpoint**: User Story 1 completa - configurações de jornada funcionais e persistentes

---

## Phase 4: User Story 2 - Definir Meta Mensal de Horas (Priority: P2)

**Goal**: Permitir que o usuário defina quantas horas espera trabalhar em um mês, com prompt automático para meses sem meta

**Independent Test**: Navegar para um mês sem meta, ver prompt, definir meta e verificar que foi salva

### Tests for User Story 2

- [x] T026 [P] [US2] Unit test for monthlyGoalsStore.load() in tests/unit/stores/monthlyGoals.test.ts
- [x] T027 [P] [US2] Unit test for monthlyGoalsStore.setGoal() in tests/unit/stores/monthlyGoals.test.ts
- [x] T028 [P] [US2] Unit test for monthlyGoalsStore.hasGoal() in tests/unit/stores/monthlyGoals.test.ts
- [x] T029 [P] [US2] Unit test for monthlyGoalsStore.calculateSuggestedGoal() in tests/unit/stores/monthlyGoals.test.ts

### Implementation for User Story 2

- [x] T030 [P] [US2] Create monthlyGoalsStore with Svelte 5 runes pattern in src/lib/stores/monthlyGoals.svelte.ts
- [x] T031 [US2] Implement load() method reading from chrome.storage.local / localStorage in monthlyGoalsStore
- [x] T032 [US2] Implement setGoal(monthKey, targetHours) with validation and persistence in monthlyGoalsStore
- [x] T033 [US2] Implement hasGoal(monthKey) and getGoal(monthKey) methods in monthlyGoalsStore
- [x] T034 [US2] Implement calculateSuggestedGoal(monthKey, dailyHours) using getWorkdaysInMonth in monthlyGoalsStore
- [x] T035 [P] [US2] Create MonthlyGoalPrompt.svelte component in src/lib/components/MonthlyGoalPrompt.svelte
- [x] T036 [US2] Implement modal overlay with numeric input pre-filled with suggested value in MonthlyGoalPrompt.svelte
- [x] T037 [US2] Implement Save/Skip/Close callbacks in MonthlyGoalPrompt.svelte
- [x] T038 [US2] Integrate MonthlyGoalPrompt in +page.svelte (show when month has no goal) in src/routes/+page.svelte
- [x] T039 [US2] Load monthlyGoalsStore on app initialization in +page.svelte

**Checkpoint**: User Story 2 completa - usuário pode definir metas mensais via prompt

---

## Phase 5: User Story 3 - Visualizar Progresso em Relação à Meta (Priority: P2)

**Goal**: Exibir junto ao saldo mensal quanto falta para atingir a meta ou quanto já ultrapassou

**Independent Test**: Definir meta de 160h, ter 120h trabalhadas, ver indicação de "faltam 40h"

### Tests for User Story 3

- [x] T040 [P] [US3] Unit test for monthlyGoalsStore.calculateProgress() in tests/unit/stores/monthlyGoals.test.ts
- [x] T041 [P] [US3] Unit test for progress status calculation (pending, achieved, exceeded) in tests/unit/stores/monthlyGoals.test.ts

### Implementation for User Story 3

- [x] T042 [US3] Implement calculateProgress(monthKey, workedMinutes) returning MonthlyGoalProgress in monthlyGoalsStore
- [x] T043 [P] [US3] Create MonthlyGoalProgress.svelte component in src/lib/components/MonthlyGoalProgress.svelte
- [x] T044 [US3] Implement progress bar with percentage visualization in MonthlyGoalProgress.svelte
- [x] T045 [US3] Implement status colors (pending: blue, achieved: green, exceeded: green highlight) in MonthlyGoalProgress.svelte
- [x] T046 [US3] Implement difference display (faltam Xh / +Xh extra) in MonthlyGoalProgress.svelte
- [x] T047 [US3] Implement "no goal" state with "Definir meta" button in MonthlyGoalProgress.svelte
- [x] T048 [US3] Integrate MonthlyGoalProgress in +page.svelte monthly summary section in src/routes/+page.svelte

**Checkpoint**: User Story 3 completa - progresso visível junto ao saldo mensal

---

## Phase 6: User Story 4 - Editar Meta Mensal (Priority: P3)

**Goal**: Permitir que o usuário edite ou remova a meta de um mês

**Independent Test**: Clicar em editar, alterar valor, salvar e ver progresso atualizado

### Tests for User Story 4

- [x] T049 [P] [US4] Unit test for monthlyGoalsStore.removeGoal() in tests/unit/stores/monthlyGoals.test.ts

### Implementation for User Story 4

- [x] T050 [US4] Implement removeGoal(monthKey) method in monthlyGoalsStore in src/lib/stores/monthlyGoals.svelte.ts
- [x] T051 [P] [US4] Create MonthlyGoalEditor.svelte component in src/lib/components/MonthlyGoalEditor.svelte
- [x] T052 [US4] Implement edit modal with current value pre-filled in MonthlyGoalEditor.svelte
- [x] T053 [US4] Implement Save/Remove/Close callbacks with confirmation for remove in MonthlyGoalEditor.svelte
- [x] T054 [US4] Add edit button to MonthlyGoalProgress.svelte that opens MonthlyGoalEditor
- [x] T055 [US4] Wire up edit/remove actions to monthlyGoalsStore in +page.svelte

**Checkpoint**: User Story 4 completa - usuário pode editar e remover metas

---

## Phase 7: User Story 5 - Auto-fill Baseado em Configurações (Priority: P3)

**Goal**: Auto-fill do Beefor usa configurações de horário comercial com aleatoriedade configurável

**Independent Test**: Configurar jornada 08:00-17:00 com randomness 30min, executar auto-fill e verificar horários dentro da faixa

### Implementation for User Story 5

- [x] T056 [US5] Read preferences (workStartTime, workEndTime, randomnessThresholdMinutes, defaultBreakMinutes) in static/content-beefor.js
- [x] T057 [US5] Generate entry time using applyRandomOffset with 'before' direction in content-beefor.js
- [x] T058 [US5] Generate exit time using applyRandomOffset with 'after' direction in content-beefor.js
- [x] T059 [US5] Calculate lunch break times based on defaultBreakMinutes in content-beefor.js
- [x] T060 [US5] Update fillAndSave function to use generated times instead of hardcoded values in content-beefor.js
- [x] T061 [US5] Ensure randomness is applied per-day (not same times every day) in content-beefor.js

**Checkpoint**: User Story 5 completa - auto-fill gera horários realistas baseados em configs

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Melhorias que afetam múltiplas user stories

- [x] T062 [P] Verify all components exported in src/lib/components/index.ts
- [x] T063 Run pnpm lint:fix to ensure code style compliance
- [x] T064 Run pnpm check to verify TypeScript types
- [x] T065 Run pnpm test:run to verify all tests pass
- [x] T066 Run pnpm build to verify production build works
- [x] T067 Manual testing following quickstart.md verification checklist
- [x] T068 Fix: Add useGeneratedTimes parameter to beefor service functions
- [x] T069 Fix: Add "Gen" checkbox UI option to enable generated times for Beefor fill

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - BLOCKS all user stories
- **User Stories (Phase 3-7)**: All depend on Foundational phase completion
  - US1 (P1): Can start after Foundational
  - US2 (P2): Can start after Foundational (independent of US1)
  - US3 (P2): Depends on US2 (uses monthlyGoalsStore)
  - US4 (P3): Depends on US2 (uses monthlyGoalsStore)
  - US5 (P3): Depends on US1 (uses preference configs)
- **Polish (Phase 8)**: Depends on all desired user stories being complete

### User Story Dependencies

```
Phase 1: Setup
    ↓
Phase 2: Foundational (BLOCKING)
    ↓
    ├── Phase 3: US1 (P1) ─────────────────┐
    │                                       │
    ├── Phase 4: US2 (P2) ──┬───────────── │ ──→ Phase 7: US5 (P3)
    │                       │               │
    │                       ↓               │
    │                Phase 5: US3 (P2)      │
    │                       │               │
    │                       ↓               │
    │                Phase 6: US4 (P3)      │
    │                                       │
    └───────────────────────────────────────┘
                            ↓
                    Phase 8: Polish
```

### Parallel Opportunities

- All Setup tasks marked [P] can run in parallel
- All Foundational tasks marked [P] can run in parallel
- US1 and US2 can run in parallel after Foundational
- Within each story, tests marked [P] can run in parallel
- Components creation marked [P] can run in parallel with store work

---

## Parallel Example: Foundational Phase

```bash
# Launch all utility functions in parallel:
Task: "Add isValidTimeFormat function in src/lib/services/timeCalculations.ts"
Task: "Add compareTime function in src/lib/services/timeCalculations.ts"
Task: "Add getWorkdaysInMonth function in src/lib/services/timeCalculations.ts"
Task: "Add applyRandomOffset function in src/lib/services/timeCalculations.ts"

# After functions complete, launch all tests in parallel:
Task: "Unit test for isValidTimeFormat in tests/unit/services/timeCalculations.test.ts"
Task: "Unit test for compareTime in tests/unit/services/timeCalculations.test.ts"
Task: "Unit test for getWorkdaysInMonth in tests/unit/services/timeCalculations.test.ts"
Task: "Unit test for applyRandomOffset in tests/unit/services/timeCalculations.test.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup (types)
2. Complete Phase 2: Foundational (utility functions)
3. Complete Phase 3: User Story 1 (work schedule config)
4. **STOP and VALIDATE**: Test US1 independently - configs persist?
5. Deploy/demo if ready

### Incremental Delivery

1. Complete Setup + Foundational → Foundation ready
2. Add User Story 1 → Test independently → Deploy (MVP!)
3. Add User Story 2 → Test independently → Deploy
4. Add User Story 3 → Test independently → Deploy (complete goals feature)
5. Add User Story 4 → Test independently → Deploy
6. Add User Story 5 → Test independently → Deploy

### Task Summary

| Phase | User Story | Task Count |
|-------|-----------|------------|
| 1 | Setup | 5 |
| 2 | Foundational | 8 |
| 3 | US1 - Configurar Jornada | 12 |
| 4 | US2 - Definir Meta Mensal | 14 |
| 5 | US3 - Visualizar Progresso | 9 |
| 6 | US4 - Editar Meta | 7 |
| 7 | US5 - Auto-fill Configurável | 6 |
| 8 | Polish | 6 |
| **Total** | | **67 tasks** |

---

## Notes

- [P] tasks = arquivos diferentes, sem dependências
- [Story] label mapeia task para user story específica
- Cada user story deve ser completável e testável independentemente
- Verificar que testes falham antes de implementar
- Commit após cada task ou grupo lógico
- Parar em qualquer checkpoint para validar story independentemente
