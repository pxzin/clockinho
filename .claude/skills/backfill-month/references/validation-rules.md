# Regras de Validação (Harness)

O harness em `src/lib/services/backfill-harness.ts` executa 15 checks no JSON gerado.

## Checks

| # | ID | Descrição | Severidade |
|---|-----|-----------|-----------|
| 1 | `schema-valid` | ExportData tem version:1, exportedAt válido, entries não vazio | fail |
| 2 | `entries-complete` | Todos status:'complete', endTime não null | fail |
| 3 | `time-ranges-valid` | startTime < endTime em todas entries | fail |
| 4 | `no-overlaps` | Nenhum par se sobrepõe (usa `hasOverlap`) | fail |
| 5 | `no-weekend-entries` | Nenhuma entry em sáb/dom | fail |
| 6 | `no-excluded-day-entries` | Nenhuma entry em datas excluídas | fail |
| 7 | `two-entries-per-day` | Dias normal/overtime têm exatamente 2 entries | fail |
| 8 | `one-entry-half-day` | Meio-períodos têm exatamente 1 entry | fail |
| 9 | `lunch-break-reasonable` | Gap AM→PM entre minLunch e maxLunch | fail |
| 10 | `daily-hours-in-range` | Dias normais dentro de dailyTarget ± tolerância | fail |
| 11 | `overtime-days-exceeded` | Dias overtime excedem dailyTarget | fail |
| 12 | `half-days-reduced` | Meio-períodos ≈ metade do target | fail |
| 13 | `total-hours-match` | Soma total dentro de totalTarget ± tolerância | fail |
| 14 | `ids-unique` | Todos os IDs únicos | fail |
| 15 | `month-boundary` | Todas entries pertencem ao mês especificado | fail |

## Config Default

```typescript
{
  toleranceMinutes: 120,        // ±2h para total
  dailyToleranceMinutes: 45,    // ±45min por dia
  minLunchMinutes: 75,          // almoço mínimo (padrão atual)
  maxLunchMinutes: 118          // almoço máximo (padrão atual)
}
```

`dailyTargetMinutes` deve ser `totalTarget / diasÚteis` (ex: 10423 / 21 = 496), não 480 fixo — o mês inclui 5h a 6h de extra.

Os limites de almoço precisam refletir a janela coletada no Passo 5; os valores antigos (45/90) reprovam o padrão atual.

O harness **não** cobre duas invariantes do padrão atual — confira à mão antes de entregar: (1) nenhuma saída antes do piso e nenhum bolo de saídas coladas nele, (2) toda pausa cobrindo integralmente a janela 13:30–14:30.

## Resultado

```typescript
interface BackfillValidationResult {
  passed: boolean;              // true se nenhum check falhou
  checks: BackfillCheck[];      // 15 checks com severity
  summary: {
    totalChecks: number;        // sempre 15
    passed: number;
    failed: number;
    warnings: number;
  }
}
```

## Execução

O agente executa o harness via:

```bash
npx tsx -e "
import { readFileSync } from 'fs';
import { validateBackfill } from './src/lib/services/backfill-harness.ts';
const data = JSON.parse(readFileSync('./static/backfill-YYYY-MM.json', 'utf-8'));
const config = { /* ... valores coletados ... */ };
const result = validateBackfill(data, config);
console.log(JSON.stringify(result, null, 2));
"
```

## Interpretação

- **passed: true** → JSON pronto para importação
- **passed: false** → Agente deve corrigir o JSON e re-validar
- **warnings** → Informativos, não bloqueiam

## Correção Automática

Quando um check falha, o agente deve:
1. Identificar qual check falhou pela mensagem
2. Corrigir o JSON correspondente
3. Reescrever o arquivo
4. Re-executar a validação
5. Repetir até todos passarem
