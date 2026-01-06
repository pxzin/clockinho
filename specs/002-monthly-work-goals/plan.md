# Implementation Plan: Metas Mensais de Trabalho

**Branch**: `002-monthly-work-goals` | **Date**: 2026-01-06 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/002-monthly-work-goals/spec.md`

## Summary

Implementar sistema de metas mensais de trabalho com configurações de jornada diária (horas esperadas, horários comerciais) e integração com auto-fill do Beefor. O sistema permitirá ao usuário definir/editar metas mensais, visualizar progresso em relação à meta, e gerar horários de entrada/saída com aleatoriedade configurável baseada nos horários comerciais definidos.

## Technical Context

**Language/Version**: TypeScript 5.x
**Primary Dependencies**: Svelte 5 (runes), SvelteKit (static adapter), UnoCSS, date-fns-tz
**Storage**: chrome.storage.local (extensão) / localStorage (fallback web)
**Testing**: Vitest + jsdom
**Target Platform**: Chrome Extension + Web fallback
**Project Type**: Single project (SvelteKit static site como Chrome Extension)
**Performance Goals**: Interações < 100ms, persistência instantânea
**Constraints**: Offline-capable, sem backend, dados locais apenas
**Scale/Scope**: Single user, ~12 meses de metas armazenadas

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | Notes |
|-----------|--------|-------|
| I. Code Quality | ✅ PASS | Seguir padrões existentes de formatação e linting |
| II. Testing Standards | ✅ PASS | Testes unitários para novos stores e serviços |
| III. User Experience Consistency | ✅ PASS | Usar componentes primitivos existentes (Button, Card, Input) |
| IV. Performance Requirements | ✅ PASS | Operações locais, sem latência de rede |

**Quality Gates**:
- ✅ Linting e formatação automatizados (ESLint + Prettier)
- ✅ Suite de testes com Vitest
- ✅ Build verification com SvelteKit

## Project Structure

### Documentation (this feature)

```text
specs/002-monthly-work-goals/
├── plan.md              # This file
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
└── tasks.md             # Phase 2 output (/speckit.tasks)
```

### Source Code (repository root)

```text
src/
├── lib/
│   ├── components/
│   │   ├── primitives/      # Button, Card, Input, Icon (existentes)
│   │   ├── DailyTargetConfig.svelte    # Existente - será estendido
│   │   ├── PreferencesPage.svelte      # Existente - será estendido
│   │   ├── MonthlyGoalPrompt.svelte    # NOVO - prompt para definir meta
│   │   ├── MonthlyGoalProgress.svelte  # NOVO - exibição de progresso
│   │   └── WorkScheduleConfig.svelte   # NOVO - config horário comercial
│   ├── services/
│   │   ├── storage.ts           # Existente - será estendido para MonthlyGoal
│   │   └── timeCalculations.ts  # Existente - será estendido
│   ├── stores/
│   │   ├── preferences.svelte.ts  # Existente - será estendido
│   │   └── monthlyGoals.svelte.ts # NOVO - store para metas mensais
│   ├── types/
│   │   └── index.ts             # Existente - será estendido
│   └── utils/
│       └── formatDate.ts        # Existente
├── routes/
│   └── +page.svelte             # Existente - integrará progresso
└── static/
    └── content-beefor.js        # Existente - será atualizado para usar configs

tests/
├── unit/
│   ├── services/storage.test.ts      # Existente - expandir
│   ├── stores/preferences.test.ts    # Existente - expandir
│   └── stores/monthlyGoals.test.ts   # NOVO
└── integration/                       # Futuro
```

**Structure Decision**: Projeto single SvelteKit mantendo estrutura existente. Novos componentes seguem padrão de nomenclatura PascalCase. Novos stores usam padrão `.svelte.ts` com runes do Svelte 5.

## Complexity Tracking

> Nenhuma violação de constitution identificada. Implementação segue padrões existentes.
