# Data Model: Metas Mensais de Trabalho

**Feature**: 002-monthly-work-goals
**Date**: 2026-01-06

## Entities

### 1. UserPreferences (Extended)

Extensão da interface existente com novos campos para configuração de jornada.

```typescript
interface UserPreferences {
  // === Campos existentes (não modificar) ===
  theme: 'light' | 'dark' | 'system';
  autoClockIn: {
    enabled: boolean;
    time: string | null;      // HH:MM format
    weekdays: number[];       // 0=Sunday, 6=Saturday
  };
  autoClockOut: {
    enabled: boolean;
    time: string | null;      // HH:MM format
  };
  dailyTargetMinutes: number;    // default: 480 (8h)
  defaultBreakMinutes: number;   // default: 60 (1h)

  // === Novos campos ===

  /** Horário de início da jornada comercial (HH:MM format) */
  workStartTime: string;         // default: "09:00"

  /** Horário de fim da jornada comercial (HH:MM format) */
  workEndTime: string;           // default: "18:00"

  /** Limite máximo de aleatoriedade em minutos para auto-fill */
  randomnessThresholdMinutes: number;  // default: 30
}
```

**Validation Rules**:
- `workStartTime` deve ser formato HH:MM válido (00:00 - 23:59)
- `workEndTime` deve ser formato HH:MM válido (00:00 - 23:59)
- `workEndTime` deve ser posterior a `workStartTime`
- `randomnessThresholdMinutes` deve estar entre 0 e 60

**Default Values**:
```typescript
const defaultPreferences: UserPreferences = {
  // ... campos existentes ...
  workStartTime: '09:00',
  workEndTime: '18:00',
  randomnessThresholdMinutes: 30
};
```

---

### 2. MonthlyGoal (New)

Nova entidade para armazenar metas mensais de horas trabalhadas.

```typescript
interface MonthlyGoal {
  /** Identificador único no formato "YYYY-MM" (e.g., "2026-01") */
  monthKey: string;

  /** Meta de horas para o mês (pode ser decimal, e.g., 160.5) */
  targetHours: number;

  /** ISO 8601 UTC timestamp de criação */
  createdAt: string;

  /** ISO 8601 UTC timestamp da última atualização */
  updatedAt: string;
}
```

**Validation Rules**:
- `monthKey` deve ser formato YYYY-MM válido
- `targetHours` deve ser >= 0 (0 é válido para mês de férias)
- `targetHours` deve ser <= 744 (31 dias × 24 horas, limite teórico)

**Identity & Uniqueness**:
- `monthKey` é a chave primária (única por mês)
- Não podem existir duas metas para o mesmo mês

**Lifecycle**:
```
[não existe] --criar--> [ativa] --editar--> [ativa] --remover--> [não existe]
```

---

### 3. MonthlyGoalProgress (Computed)

Agregação derivada, não persistida. Calculada em runtime.

```typescript
interface MonthlyGoalProgress {
  /** Referência ao mês */
  monthKey: string;

  /** Meta definida (null se não houver) */
  goal: MonthlyGoal | null;

  /** Total de horas trabalhadas no mês */
  workedHours: number;

  /** Diferença: workedHours - targetHours (positivo = acima da meta) */
  differenceHours: number;

  /** Status do progresso */
  status: 'no_goal' | 'pending' | 'achieved' | 'exceeded';

  /** Percentual de conclusão (0-100+) */
  percentComplete: number;
}
```

**Status Calculation**:
- `no_goal`: goal é null
- `pending`: workedHours < targetHours
- `achieved`: workedHours === targetHours (com tolerância de 1 minuto)
- `exceeded`: workedHours > targetHours

---

## Storage Schema

### chrome.storage.local Keys

| Key | Type | Description |
|-----|------|-------------|
| `clockinho_data` | StorageSchema | Entries e versão (existente) |
| `clockinho_preferences` | UserPreferences | Preferências do usuário (existente, estender) |
| `clockinho_monthly_goals` | MonthlyGoal[] | Array de metas mensais (novo) |

### Storage Schema Extension

```typescript
// Arquivo: src/lib/types/index.ts

interface MonthlyGoalsStorage {
  goals: MonthlyGoal[];
  version: number;  // Para migrações futuras
}
```

---

## Relationships

```
┌─────────────────────┐
│   UserPreferences   │
│  (configurações)    │
└─────────────────────┘
         │
         │ informa defaults para
         ▼
┌─────────────────────┐       ┌─────────────────────┐
│    MonthlyGoal      │◄──────│   TimeEntry[]       │
│  (meta por mês)     │       │  (horas trabalhadas)│
└─────────────────────┘       └─────────────────────┘
         │                             │
         │                             │
         ▼                             ▼
┌─────────────────────────────────────────────────┐
│            MonthlyGoalProgress                   │
│     (agregação calculada em runtime)             │
└─────────────────────────────────────────────────┘
```

---

## Data Volume Estimates

| Entity | Expected Volume | Growth Rate |
|--------|-----------------|-------------|
| UserPreferences | 1 registro | Estático |
| MonthlyGoal | ~12-24 registros | 1/mês |
| TimeEntry | ~500-1000/ano | ~2-4/dia útil |

**Storage Impact**: < 100KB adicional por ano de uso.
