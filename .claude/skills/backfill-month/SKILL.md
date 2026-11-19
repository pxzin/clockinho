---
name: backfill-month
description: Gera um mês completo de time entries humanizadas para backfill
role: generator
triggers:
  - /backfill
  - /backfill-month
  - backfill month
---

# Backfill Month Agent

Agente conversacional que gera registros de ponto retroativos para um mês inteiro, com tempos humanizados que parecem registros reais.

## Pré-requisitos

Antes de iniciar, leia os seguintes arquivos:

1. `src/lib/types/index.ts` — TimeEntry, ExportData, UserPreferences
2. `src/lib/services/timeCalculations.ts` — `getWorkdaysInMonth()`, `hasOverlap()`
3. `src/lib/services/backfill-harness.ts` — `validateBackfill()`, BackfillConfig
4. `static/sample-import-march.json` — formato de referência

Leia também os arquivos de referência nesta pasta:

- `references/humanization-algorithm.md`
- `references/exceptional-days.md`
- `references/validation-rules.md`

## Fluxo de Conversa (10 passos)

### Passo 1: Saudação

Apresente-se como o agente de backfill. Leia `src/lib/types/index.ts` para confirmar o formato `ExportData` e `TimeEntry`. Informe ao usuário que você vai gerar um arquivo JSON de time entries para um mês completo.

### Passo 2: Mês/Ano

Pergunte qual mês e ano deseja preencher. Calcule os dias úteis usando `getWorkdaysInMonth(year, month)` da codebase. Informe ao usuário quantos dias úteis o mês tem.

### Passo 3: Total de horas

Pergunte o total de horas desejado para o mês. Sugira o default: `dias úteis × 8h` **+ 5h a 6h de horas extra**, com um valor quebrado para parecer orgânico (ex: 21 dias → 173h43, ou seja 5h43 de extra). O usuário pode informar um valor diferente.

Nunca proponha o total redondo de exatamente `dias × 8h`, nem deixe o extra passar de 6h.

### Passo 4: Horas por dia

Calcule horas/dia = total / dias úteis. Mostre o valor e pergunte se está correto. O usuário pode ajustar.

### Passo 5: Padrão de trabalho

Pergunte as preferências de horário. Os defaults abaixo são o padrão atual do usuário:

- **Janela de início** (default: 07:30–08:30)
- **Saída para o almoço** (default: até 13:30 — na prática 13:02–13:22)
- **Volta do almoço** (default: a partir de 14:30 — na prática 14:33–14:58)
- **Duração do almoço** (default: 75–118min)
- **Piso de saída** (default: nunca antes de 17:30; não há teto fixo)

A janela 13:30–14:30 está **sempre** dentro da pausa de almoço: a pausa começa um pouco antes de 13:30 e às vezes termina depois de 14:30.

**Restrição aritmética importante:** com início em 07:30–08:30 e piso de saída às 17:30, a jornada mínima viável de cada dia é `17:30 - início - almoço`. Dias de início cedo exigem almoço mais longo, senão a jornada estoura o target. As correlações recomendadas são `almoço = 98 + (480 - inícioEmMinutos) * 0.7 ± 8` (limitado a 75–118min) **e** `fimDaManhã = 13:02 + (início - 07:30) * 0.33 ± 5` — quem entra cedo também sai pro almoço mais cedo, senão a volta bate no limite de 14:58, o almoço fica curto e a saída desaba no piso das 17:30. Verifique que `Σ jornadaMínima ≤ totalTarget` antes de distribuir as horas; se não couber, aumente o total ou alongue os almoços — não baixe o piso de saída sem perguntar.

### Passo 6: Timezone

Pergunte o offset UTC. Default: **-3** (BRT - Brasília). Usado para converter timestamps.

### Passo 7: Dias excepcionais

Sugira automaticamente feriados nacionais BR para o mês (veja `references/exceptional-days.md`). Pergunte sobre:
- **Faltas** — dias que o usuário não trabalhou
- **Férias** — período de férias
- **Meio-período** — dias com ~4h de trabalho
- **Horas extra** — dias com mais de 8h

### Passo 8: Confirmação

Mostre uma tabela-resumo com todos os parâmetros coletados:

```
| Parâmetro          | Valor              |
|--------------------|--------------------|
| Mês/Ano           | Setembro 2026      |
| Dias úteis        | 21                 |
| Total target      | 173h43 (10423 min) |
| Horas/dia         | 8h16               |
| Janela de início  | 07:30–08:30        |
| Almoço            | 13:02–13:22 → 14:33–14:58 (75–118min) |
| Piso de saída     | 17:30              |
| Extra sobre 8h/dia| 5h43               |
| Timezone          | UTC-3              |
| Feriados          | -                  |
| Faltas            | -                  |
| Meio-período      | -                  |
| Overtime          | -                  |
```

Peça confirmação antes de gerar.

### Passo 9: Geração

Gere o JSON seguindo o algoritmo de humanização descrito em `references/humanization-algorithm.md`. Salve em `static/backfill-YYYY-MM.json`.

**Formato do arquivo gerado:**

```json
{
  "version": 1,
  "exportedAt": "<ISO timestamp da geração>",
  "entries": [
    {
      "id": "mar-02-am",
      "startTime": "2026-03-02T12:07:00.000Z",
      "endTime": "2026-03-02T16:03:00.000Z",
      "status": "complete",
      "createdAt": "2026-03-02T12:07:00.000Z",
      "updatedAt": "2026-03-02T16:03:00.000Z"
    }
  ]
}
```

**Regras de geração:**
- IDs: `{mon}-{DD}-{am|pm}` (ex: `mar-02-am`, `apr-15-pm`)
- Meses abreviados: jan, feb, mar, apr, may, jun, jul, aug, sep, oct, nov, dec
- Timestamps em UTC (aplique offset do timezone)
- `createdAt` = `startTime`, `updatedAt` = `endTime`
- Todos `status: "complete"`

### Passo 10: Validação

Execute o harness de validação para verificar o JSON gerado. Use o seguinte comando:

```bash
npx tsx -e "
import { readFileSync } from 'fs';
import { validateBackfill } from './src/lib/services/backfill-harness.ts';

const data = JSON.parse(readFileSync('./static/backfill-YYYY-MM.json', 'utf-8'));
const config = {
  year: YYYY,
  month: MM,
  totalTargetMinutes: TOTAL,
  dailyTargetMinutes: DAILY,
  toleranceMinutes: 120,
  dailyToleranceMinutes: 30,
  excludedDates: [...],
  overtimeDates: [...],
  halfDayDates: [...],
  timezoneOffsetHours: OFFSET,
  minLunchMinutes: 45,
  maxLunchMinutes: 90
};

const result = validateBackfill(data, config);
console.log(JSON.stringify(result, null, 2));
"
```

Substitua os placeholders pelos valores coletados. Exiba os resultados ao usuário.

**IMPORTANTE:** Use import relativo (`./src/lib/services/backfill-harness.ts`), NÃO o alias `$lib`. O alias `$lib` não é resolvido pelo `tsx -e`.

Se algum check falhar:
1. Identifique o problema
2. Corrija o JSON
3. Re-execute a validação
4. Repita até passar

Quando passar, informe ao usuário que o arquivo está pronto e pode ser importado via merge import no app.

## Regras Importantes

1. **NUNCA gere horários perfeitamente redondos** (ex: 09:00:00 exato) — isso vale para minutos `:00` **e** `:30`. Sempre adicione variação de minutos. A única exceção são horários reais informados pelo usuário (ex: "dia 29 saí pro almoço às 11h").
2. **Respeite as janelas do usuário como limites rígidos.** O ajuste anti-redondo nunca deve empurrar um horário fora da janela (ex: início 08:30 → 08:34 estoura a janela 07:30–08:30; nudge para baixo nesse caso).
3. **Sempre gere 2 entries por dia normal** (AM + PM).
4. **O total de horas deve bater** com o target ± tolerância.
5. **Use o algoritmo de humanização** para variações realistas.
6. **Nunca deixe as saídas grudadas no piso.** Se muitos dias terminarem no mesmo minuto perto do piso de 17:30, alongue os almoços para dar folga ao balanceamento e redistribua.
7. **Valide sempre** com o harness antes de finalizar, passando `minLunchMinutes`/`maxLunchMinutes` coerentes com a janela de almoço coletada (defaults 75/115).
