# Quickstart: Metas Mensais de Trabalho

**Feature**: 002-monthly-work-goals
**Date**: 2026-01-06

## Prerequisites

- Node.js 18+ instalado
- pnpm instalado
- Chrome browser (para testar extensão)

## Setup

```bash
# Clone e instale dependências
cd clockinho
pnpm install

# Inicie o servidor de desenvolvimento
pnpm dev
```

## Key Files to Modify

### 1. Types (Primeiro)

**File**: `src/lib/types/index.ts`

Adicionar ao `UserPreferences`:
```typescript
workStartTime: string;
workEndTime: string;
randomnessThresholdMinutes: number;
```

Adicionar nova interface:
```typescript
interface MonthlyGoal {
  monthKey: string;
  targetHours: number;
  createdAt: string;
  updatedAt: string;
}
```

### 2. Preferences Store

**File**: `src/lib/stores/preferences.svelte.ts`

Atualizar defaults e adicionar métodos:
- `updateWorkStartTime(time: string)`
- `updateWorkEndTime(time: string)`
- `updateRandomnessThreshold(minutes: number)`

### 3. Monthly Goals Store (Novo)

**File**: `src/lib/stores/monthlyGoals.svelte.ts`

Criar store completo seguindo contrato em `contracts/stores-api.md`.

### 4. Time Calculations

**File**: `src/lib/services/timeCalculations.ts`

Adicionar funções:
- `getWorkdaysInMonth(year, month)`
- `applyRandomOffset(baseTime, maxOffset, direction)`

### 5. Componentes (Novos)

Criar em `src/lib/components/`:
- `WorkScheduleConfig.svelte`
- `MonthlyGoalPrompt.svelte`
- `MonthlyGoalProgress.svelte`
- `MonthlyGoalEditor.svelte`

### 6. Integração na Página Principal

**File**: `src/routes/+page.svelte`

- Importar e usar `MonthlyGoalProgress`
- Detectar mês sem meta e mostrar `MonthlyGoalPrompt`

### 7. Preferences Page

**File**: `src/lib/components/PreferencesPage.svelte`

- Adicionar `WorkScheduleConfig`

### 8. Beefor Auto-fill

**File**: `static/content-beefor.js`

- Ler `workStartTime`, `workEndTime`, `randomnessThresholdMinutes`
- Aplicar aleatoriedade aos horários gerados

## Testing

```bash
# Rodar testes unitários
pnpm test:run

# Rodar com watch
pnpm test

# Verificar tipos
pnpm check

# Linting
pnpm lint
```

## Build & Deploy

```bash
# Build para produção
pnpm build

# Carregar extensão no Chrome:
# 1. chrome://extensions
# 2. Developer mode ON
# 3. Load unpacked -> selecionar pasta 'build'
```

## Verification Checklist

- [ ] Preferências de horário comercial persistem
- [ ] Prompt de meta aparece para mês sem meta
- [ ] Progresso exibe corretamente após definir meta
- [ ] Edição de meta funciona
- [ ] Remoção de meta funciona
- [ ] Auto-fill do Beefor usa configurações
- [ ] Aleatoriedade respeita threshold configurado
- [ ] Testes passando
- [ ] Lint sem erros

## Common Issues

### Storage não persiste
Verificar se está no contexto de extensão (chrome.storage) ou web (localStorage).

### Preferências resetam
Verificar versionamento do schema e migrações em `storage.ts`.

### Auto-fill não usa novas configs
Content script precisa ser recarregado após mudanças. Recarregue a extensão no Chrome.
