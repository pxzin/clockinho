# Stores API Contract

**Feature**: 002-monthly-work-goals
**Date**: 2026-01-06

## 1. preferencesStore (Extended)

Extensão do store existente em `src/lib/stores/preferences.svelte.ts`.

### New Methods

```typescript
interface PreferencesStore {
  // === Métodos existentes ===
  get preferences(): UserPreferences;
  get loading(): boolean;
  load(): Promise<void>;
  save(newPrefs: UserPreferences): Promise<void>;
  updateTheme(theme: UserPreferences['theme']): Promise<void>;
  updateAutoClockIn(config: UserPreferences['autoClockIn']): Promise<void>;
  updateAutoClockOut(config: UserPreferences['autoClockOut']): Promise<void>;
  updateDailyTarget(minutes: number): Promise<void>;
  updateDefaultBreak(minutes: number): Promise<void>;

  // === Novos métodos ===

  /**
   * Atualiza horário de início da jornada comercial
   * @param time - Formato HH:MM (e.g., "09:00")
   * @throws Error se formato inválido
   */
  updateWorkStartTime(time: string): Promise<void>;

  /**
   * Atualiza horário de fim da jornada comercial
   * @param time - Formato HH:MM (e.g., "18:00")
   * @throws Error se formato inválido ou anterior a workStartTime
   */
  updateWorkEndTime(time: string): Promise<void>;

  /**
   * Atualiza limite de aleatoriedade para auto-fill
   * @param minutes - Valor entre 0 e 60
   * @throws Error se fora do range permitido
   */
  updateRandomnessThreshold(minutes: number): Promise<void>;
}
```

---

## 2. monthlyGoalsStore (New)

Novo store em `src/lib/stores/monthlyGoals.svelte.ts`.

### Interface

```typescript
interface MonthlyGoalsStore {
  /** Estado reativo: todas as metas carregadas */
  get goals(): MonthlyGoal[];

  /** Estado reativo: indica se está carregando */
  get loading(): boolean;

  /**
   * Carrega todas as metas do storage
   */
  load(): Promise<void>;

  /**
   * Obtém meta para um mês específico
   * @param monthKey - Formato "YYYY-MM"
   * @returns MonthlyGoal ou null se não existir
   */
  getGoal(monthKey: string): MonthlyGoal | null;

  /**
   * Define ou atualiza meta para um mês
   * @param monthKey - Formato "YYYY-MM"
   * @param targetHours - Horas alvo (>= 0)
   * @throws Error se monthKey inválido ou targetHours negativo
   */
  setGoal(monthKey: string, targetHours: number): Promise<void>;

  /**
   * Remove meta de um mês
   * @param monthKey - Formato "YYYY-MM"
   */
  removeGoal(monthKey: string): Promise<void>;

  /**
   * Verifica se mês tem meta definida
   * @param monthKey - Formato "YYYY-MM"
   */
  hasGoal(monthKey: string): boolean;

  /**
   * Calcula sugestão de meta baseada nas preferências
   * @param monthKey - Formato "YYYY-MM"
   * @param preferences - Preferências do usuário
   * @returns Horas sugeridas (dias úteis × horas/dia)
   */
  calculateSuggestedGoal(monthKey: string, dailyHours: number): number;

  /**
   * Calcula progresso para um mês
   * @param monthKey - Formato "YYYY-MM"
   * @param workedMinutes - Total de minutos trabalhados no mês
   * @returns Objeto MonthlyGoalProgress
   */
  calculateProgress(monthKey: string, workedMinutes: number): MonthlyGoalProgress;
}
```

### Usage Example

```typescript
import { monthlyGoalsStore } from '$lib/stores/monthlyGoals.svelte';
import { preferencesStore } from '$lib/stores/preferences.svelte';

// Carregar metas
await monthlyGoalsStore.load();

// Verificar se mês atual tem meta
const currentMonth = '2026-01';
if (!monthlyGoalsStore.hasGoal(currentMonth)) {
  // Mostrar prompt para definir meta
  const suggested = monthlyGoalsStore.calculateSuggestedGoal(
    currentMonth,
    preferencesStore.preferences.dailyTargetMinutes / 60
  );
  // suggested = 22 dias úteis × 8h = 176h
}

// Definir meta
await monthlyGoalsStore.setGoal('2026-01', 160);

// Calcular progresso
const progress = monthlyGoalsStore.calculateProgress('2026-01', 7200); // 120h em minutos
// progress.status = 'pending'
// progress.differenceHours = -40
// progress.percentComplete = 75
```

---

## 3. Utility Functions

Novas funções em `src/lib/services/timeCalculations.ts`.

```typescript
/**
 * Conta dias úteis (seg-sex) em um mês
 * @param year - Ano (e.g., 2026)
 * @param month - Mês 1-12
 * @returns Número de dias úteis
 */
function getWorkdaysInMonth(year: number, month: number): number;

/**
 * Gera horário com aleatoriedade aplicada
 * @param baseTime - Horário base no formato HH:MM
 * @param maxOffsetMinutes - Offset máximo em minutos
 * @param direction - 'before' (subtrai) ou 'after' (adiciona)
 * @returns Horário ajustado no formato HH:MM
 */
function applyRandomOffset(
  baseTime: string,
  maxOffsetMinutes: number,
  direction: 'before' | 'after'
): string;

/**
 * Valida formato de horário HH:MM
 * @param time - String a validar
 * @returns true se formato válido
 */
function isValidTimeFormat(time: string): boolean;

/**
 * Compara dois horários
 * @param time1 - Primeiro horário HH:MM
 * @param time2 - Segundo horário HH:MM
 * @returns -1 se time1 < time2, 0 se igual, 1 se time1 > time2
 */
function compareTime(time1: string, time2: string): -1 | 0 | 1;
```
