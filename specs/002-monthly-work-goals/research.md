# Research: Metas Mensais de Trabalho

**Feature**: 002-monthly-work-goals
**Date**: 2026-01-06

## 1. Extensão do UserPreferences

### Decision
Estender a interface `UserPreferences` existente com novos campos para horários comerciais e threshold de aleatoriedade.

### Rationale
- A estrutura já existe e é bem estabelecida no projeto
- O padrão de storage já suporta extensão (versionamento de schema)
- Mantém consistência com a arquitetura existente

### Alternatives Considered
1. **Criar entidade separada WorkSchedulePreferences** - Rejeitado: fragmentaria as preferências sem benefício claro
2. **Usar localStorage separado** - Rejeitado: perderia sincronização com chrome.storage

### Implementation Notes
Novos campos a adicionar em `UserPreferences`:
- `workStartTime: string` (HH:MM format, default "09:00")
- `workEndTime: string` (HH:MM format, default "18:00")
- `randomnessThresholdMinutes: number` (default 30)

---

## 2. Armazenamento de Metas Mensais

### Decision
Criar nova estrutura `MonthlyGoal` armazenada em array separado no storage, indexada por `year-month`.

### Rationale
- Metas são específicas por mês e independentes das preferências globais
- Array permite histórico e consulta eficiente por período
- Separação de concerns: preferências vs dados de metas

### Alternatives Considered
1. **Embutir em UserPreferences** - Rejeitado: crescimento ilimitado, mistura concerns
2. **Uma chave por mês no storage** - Rejeitado: fragmentação, difícil listar todos
3. **Armazenar junto com TimeEntry** - Rejeitado: poluiria modelo de dados de entries

### Implementation Notes
```typescript
interface MonthlyGoal {
  /** Format: "YYYY-MM" (e.g., "2026-01") */
  monthKey: string;
  /** Target hours for the month */
  targetHours: number;
  /** ISO 8601 timestamp when goal was created */
  createdAt: string;
  /** ISO 8601 timestamp when goal was last updated */
  updatedAt: string;
}
```

Storage key: `clockinho_monthly_goals`

---

## 3. Cálculo de Dias Úteis

### Decision
Usar função utilitária simples que conta dias de semana (seg-sex) no mês, sem considerar feriados.

### Rationale
- Feriados variam por região/país e adicionam complexidade desnecessária
- Usuário pode ajustar meta manualmente se necessário
- Mantém implementação simples e previsível

### Alternatives Considered
1. **API de feriados** - Rejeitado: adiciona dependência externa, requer conexão
2. **Lista de feriados configurável** - Rejeitado: complexidade excessiva para MVP
3. **Integração com calendário do sistema** - Rejeitado: não disponível em extensão

### Implementation Notes
```typescript
function getWorkdaysInMonth(year: number, month: number): number {
  const daysInMonth = new Date(year, month, 0).getDate();
  let workdays = 0;
  for (let day = 1; day <= daysInMonth; day++) {
    const dayOfWeek = new Date(year, month - 1, day).getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) workdays++;
  }
  return workdays;
}
```

---

## 4. Algoritmo de Aleatoriedade para Auto-fill

### Decision
Gerar offset aleatório entre 0 e `randomnessThresholdMinutes`, aplicando:
- Entrada: `workStartTime - offset` (chega antes)
- Saída: `workEndTime + offset` (sai depois)

### Rationale
- Simula comportamento real de funcionário (chegar um pouco antes, sair um pouco depois)
- Threshold configurável permite controle do usuário
- Distribuição uniforme simples e previsível

### Alternatives Considered
1. **Distribuição gaussiana** - Rejeitado: complexidade desnecessária
2. **Aleatoriedade bilateral (±)** - Rejeitado: não reflete comportamento real
3. **Offset fixo por dia da semana** - Rejeitado: padrão detectável

### Implementation Notes
```typescript
function generateRandomOffset(maxMinutes: number): number {
  return Math.floor(Math.random() * (maxMinutes + 1));
}

function applyRandomness(time: string, offsetMinutes: number, subtract: boolean): string {
  const [hours, minutes] = time.split(':').map(Number);
  const totalMinutes = hours * 60 + minutes + (subtract ? -offsetMinutes : offsetMinutes);
  const newHours = Math.floor(totalMinutes / 60);
  const newMins = totalMinutes % 60;
  return `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`;
}
```

---

## 5. Comunicação entre Extension e Content Script

### Decision
Usar `chrome.runtime.sendMessage` para obter configurações do storage no content script do Beefor.

### Rationale
- Padrão já estabelecido no projeto para comunicação
- Content script já usa chrome.storage.local diretamente
- Não requer mudança arquitetural

### Alternatives Considered
1. **Passar configs via URL params** - Rejeitado: expõe dados, complexo
2. **Criar service worker intermediário** - Rejeitado: overhead desnecessário

### Implementation Notes
O content-beefor.js já acessa `chrome.storage.local` diretamente. Basta ler as preferências junto com as entries.

---

## 6. UI Pattern para Prompt de Meta Mensal

### Decision
Modal/dialog overlay não-bloqueante que aparece ao navegar para mês sem meta, com opções:
- Campo numérico pré-preenchido com sugestão (dias úteis × horas/dia)
- Botão "Salvar"
- Botão "Pular este mês"

### Rationale
- Não-bloqueante permite uso do app mesmo sem definir meta
- Sugestão acelera input do usuário
- Padrão de modal já existe no projeto

### Alternatives Considered
1. **Banner inline** - Rejeitado: menos visível, fácil ignorar acidentalmente
2. **Página dedicada** - Rejeitado: fricção excessiva
3. **Configuração obrigatória** - Rejeitado: contra requisito de ser opcional

### Implementation Notes
Usar componente Card existente com layout de formulário simples. Controle de visibilidade via estado local do componente pai.
