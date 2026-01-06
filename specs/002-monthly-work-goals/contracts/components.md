# Components Contract

**Feature**: 002-monthly-work-goals
**Date**: 2026-01-06

## 1. WorkScheduleConfig

Componente para configuração de horários comerciais e aleatoriedade.

**Location**: `src/lib/components/WorkScheduleConfig.svelte`

### Props

```typescript
interface WorkScheduleConfigProps {
  /** Horário de início atual */
  startTime: string;
  /** Horário de fim atual */
  endTime: string;
  /** Limite de aleatoriedade atual */
  randomnessMinutes: number;
  /** Callback quando valores mudam */
  onUpdate: (values: {
    startTime: string;
    endTime: string;
    randomnessMinutes: number;
  }) => void;
  /** Se o componente está desabilitado */
  disabled?: boolean;
}
```

### Behavior

- Exibe dois inputs de tempo (início e fim)
- Exibe slider ou input numérico para randomness (0-60 min)
- Valida que fim > início antes de chamar onUpdate
- Mostra erro inline se validação falhar
- Exibe preview do range de horários com randomness aplicada

### Visual Structure

```
┌─────────────────────────────────────────┐
│ Horário Comercial                       │
├─────────────────────────────────────────┤
│ Início: [09:00]  Fim: [18:00]          │
│                                         │
│ Aleatoriedade: [──●──────] 30 min       │
│                                         │
│ Preview: Entrada 08:30-09:00            │
│          Saída   18:00-18:30            │
└─────────────────────────────────────────┘
```

---

## 2. MonthlyGoalPrompt

Modal/prompt para definição de meta mensal.

**Location**: `src/lib/components/MonthlyGoalPrompt.svelte`

### Props

```typescript
interface MonthlyGoalPromptProps {
  /** Mês no formato "YYYY-MM" */
  monthKey: string;
  /** Nome do mês para exibição (e.g., "Janeiro 2026") */
  monthLabel: string;
  /** Valor sugerido baseado em dias úteis × horas/dia */
  suggestedHours: number;
  /** Callback quando meta é definida */
  onSave: (targetHours: number) => void;
  /** Callback quando usuário pula */
  onSkip: () => void;
  /** Callback quando modal é fechado (X ou clique fora) */
  onClose: () => void;
}
```

### Behavior

- Exibe como overlay semi-transparente
- Campo numérico pré-preenchido com suggestedHours
- Botão primário "Salvar" chama onSave
- Botão secundário "Pular este mês" chama onSkip
- Clique fora ou botão X chama onClose
- Valida que valor >= 0 antes de salvar

### Visual Structure

```
┌─────────────────────────────────────────┐
│                                    [X]  │
│  Definir meta para Janeiro 2026         │
│                                         │
│  Quantas horas você planeja trabalhar?  │
│                                         │
│  Horas: [176]                           │
│  (22 dias úteis × 8h sugerido)          │
│                                         │
│  [Pular este mês]        [Salvar]       │
└─────────────────────────────────────────┘
```

---

## 3. MonthlyGoalProgress

Exibição do progresso em relação à meta mensal.

**Location**: `src/lib/components/MonthlyGoalProgress.svelte`

### Props

```typescript
interface MonthlyGoalProgressProps {
  /** Dados de progresso calculados */
  progress: MonthlyGoalProgress;
  /** Callback para editar meta */
  onEdit: () => void;
  /** Se deve exibir botão de edição */
  showEditButton?: boolean;
}
```

### Behavior

- Exibe barra de progresso visual
- Mostra horas trabalhadas / meta
- Indica diferença (faltam X horas ou +X horas extra)
- Cores diferentes para cada status:
  - `no_goal`: cinza (sem indicador)
  - `pending`: azul
  - `achieved`: verde
  - `exceeded`: verde com destaque
- Botão de edição (ícone lápis) quando showEditButton=true

### Visual Structure

```
# Com meta definida (pending)
┌─────────────────────────────────────────┐
│ Meta do mês                        [✏️] │
│ ████████████░░░░░░░░ 75%                │
│ 120h / 160h  •  Faltam 40h              │
└─────────────────────────────────────────┘

# Meta atingida/ultrapassada
┌─────────────────────────────────────────┐
│ Meta do mês                        [✏️] │
│ ████████████████████ 106%               │
│ 170h / 160h  •  +10h extra ✓            │
└─────────────────────────────────────────┘

# Sem meta
┌─────────────────────────────────────────┐
│ Total do mês                            │
│ 120h trabalhadas                        │
│ [Definir meta]                          │
└─────────────────────────────────────────┘
```

---

## 4. MonthlyGoalEditor

Modal para editar meta existente.

**Location**: `src/lib/components/MonthlyGoalEditor.svelte`

### Props

```typescript
interface MonthlyGoalEditorProps {
  /** Mês no formato "YYYY-MM" */
  monthKey: string;
  /** Nome do mês para exibição */
  monthLabel: string;
  /** Valor atual da meta */
  currentHours: number;
  /** Callback quando meta é atualizada */
  onSave: (targetHours: number) => void;
  /** Callback quando meta é removida */
  onRemove: () => void;
  /** Callback quando modal é fechado */
  onClose: () => void;
}
```

### Behavior

- Similar ao MonthlyGoalPrompt mas para edição
- Campo pré-preenchido com valor atual
- Botão "Remover meta" com confirmação
- Validação de valor >= 0

### Visual Structure

```
┌─────────────────────────────────────────┐
│                                    [X]  │
│  Editar meta - Janeiro 2026             │
│                                         │
│  Horas: [160]                           │
│                                         │
│  [Remover meta]              [Salvar]   │
└─────────────────────────────────────────┘
```

---

## Component Hierarchy

```
+page.svelte
├── Header
├── MonthSelector
├── MonthlyGoalProgress (exibe progresso)
│   └── MonthlyGoalEditor (modal de edição)
├── MonthlyGoalPrompt (modal quando sem meta)
├── DayEntries
└── PreferencesPage (expandido)
    ├── ThemeSelector
    ├── DailyTargetConfig
    ├── WorkScheduleConfig (novo)
    └── AutoClockConfig
```
