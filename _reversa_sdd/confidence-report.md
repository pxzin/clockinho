# Relatório de Confiança — clockinho

> Gerado pelo Revisor em 2026-05-19

---

## Resumo Geral

| Nível | Quantidade | Percentual |
|-------|-----------|------------|
| 🟢 CONFIRMADO | 337 | 91.6% |
| 🟡 INFERIDO   | 16 | 4.3% |
| 🔴 LACUNA     | 15 | 4.1% |
| **Total**     | **368** | 100% |

**Confiança geral:** 94.2% `(337 + 16 × 0.5) / 368` *(atualizado após respostas do usuário)*

---

## Por Spec

| Spec | 🟢 | 🟡 | 🔴 | Confiança |
|------|----|----|-----|-----------|
| `time-tracking/requirements.md` | 33 | 0 | 0 | 100% |
| `time-tracking/design.md` | 36 | 3 | 0 | 96.2% |
| `time-tracking/tasks.md` | 18 | 0 | 3 | 85.7% |
| `monthly-goals/requirements.md` | 24 | 0 | 0 | 100% |
| `monthly-goals/design.md` | 25 | 3 | 0 | 94.6% |
| `monthly-goals/tasks.md` | 11 | 0 | 3 | 78.6% |
| `user-preferences/requirements.md` | 27 | 0 | 0 | 100% |
| `user-preferences/design.md` | 23 | 3 | 0 | 94.2% |
| `user-preferences/tasks.md` | 11 | 0 | 2 | 84.6% |
| `beefor-integration/requirements.md` | 24 | 0 | 0 | 100% |
| `beefor-integration/design.md` | 37 | 4 | 1 | 92.9% |
| `beefor-integration/tasks.md` | 13 | 0 | 4 | 76.5% |
| `data-import-export/requirements.md` | 18 | 0 | 0 | 100% |
| `data-import-export/design.md` | 29 | 5 | 0 | 92.6% |
| `data-import-export/tasks.md` | 6 | 0 | 3 | 66.7% |

---

## Lacunas Pendentes 🔴

Itens que permaneceram sem confirmação após a revisão:

### time-tracking
- **Background → UI sync gap** — sem mecanismo de notificação em tempo real do worker para o UI store
  - Pergunta correspondente: não aplicável (gap técnico, não incerteza de spec)
- **No undo/redo** — operações de entry são definitivas
- **Auto-fill sem preview** — `confirm()` do browser é a única proteção

### monthly-goals
- **Goals fora do export/import** — perda silenciosa ao migrar
  - Pergunta correspondente: `questions.md#pergunta-3`
- **Workday sem feriados** — imprecisão em meses com feriados
- **Goal prompt não persistido** — UX trade-off não confirmado
  - Pergunta correspondente: `questions.md#pergunta-2`

### user-preferences
- **Tema system sem listener** — não reage a mudança de OS em tempo real
- **Validação só no UI** — store aceita valores fora do range

### beefor-integration
- **DOM selectors não documentados** — fragilidade inerente a content scripts
  - Pergunta correspondente: `questions.md#pergunta-5`
- **Auto clock-out sem weekday filter** — possível oversight
  - Pergunta correspondente: `questions.md#pergunta-1`
- **Exact-minute match sem retry** — trigger pode ser perdido
- **Plain JS sem type safety** — gap de manutenibilidade
- **Timing hardcoded** — 500ms/1000ms pode ser insuficiente

### data-import-export
- **Sem validação de entries importadas** — risco de corrupção
  - Pergunta correspondente: `questions.md#pergunta-4`
- **Sem preview de import** — substituição cega de dias
- **Migration stub** — v2 vai precisar de lógica real

---

## Recomendações

- [ ] **beefor-integration** tem o maior número de 🔴 (5 lacunas) — priorizar validação com stakeholder, especialmente auto clock-out weekday filter e DOM selectors
- [ ] **data-import-export** tem a menor confiança proporcional nos tasks (66.7%) — considerar adicionar validação de entries no import
- [ ] **Risco cross-cutting**: O dual-writer race condition (UI + background.js no mesmo storage key) é teórico mas real — considerar mecanismo de versioning ou locking no futuro
- [ ] Os 4 requisitos de teste marcados na spec-impact-matrix como 🔴 (background.js, content-beefor.js, beefor/index.ts, +page.svelte) representam uma lacuna significativa de cobertura

---

## Histórico de Reclassificações

| De | Para | Afirmação | Evidência |
|----|------|-----------|-----------|
| 🟡 | 🟢 | Auto-Close: UI is NOT notified — store will pick up changes on next `load()` | `background.js:37-42` — only writes to `chrome.storage.local.set` + `console.log`, no `chrome.runtime.sendMessage` or equivalent notification |
| 🟡 | 🟢 | Auto clock-out has no weekday filter (domain.md R10) | User confirmed: intentional safety net for manual weekend work |
| 🔴 | 🟢 | Beefor DOM selectors not documented (beefor-integration) | DOM Contract section added to design.md with all selectors extracted from `content-beefor.js` |

---

## Validação de Matrizes

### code-spec-matrix.md
- **Completude:** 42 arquivos mapeados, cobrindo 100% dos arquivos do projeto ✅
- **Cobertura de domínio:** 31/33 arquivos de domínio cobertos (94%) ✅
- **Parciais (🟡):** `ui.svelte.ts` e `formatDate.ts` — justificativas válidas (cross-cutting UI e utility) ✅
- **Não-mapeados (n/a):** 11 arquivos de infraestrutura — corretamente excluídos ✅

### spec-impact-matrix.md
- **Feature × Component:** Mapeamento consistente com dependências reais no código ✅
- **Component × Component:** Impact paths verificados (types/index.ts corretamente como highest impact com 9 dependentes) ✅
- **Test Coverage Map:** 5 módulos com testes confirmados, 4 módulos + 26 UI components sem testes — corresponde aos arquivos em `tests/` ✅
- **Feature Coupling:** Análise coerente — "Monthly Goals ↔ Beefor = None" e "Monthly Goals ↔ Import/Export = None" confirmados no código ✅

---

## Revisão Cruzada

- Engine externa consultada: nenhuma (Codex não disponível)
- Apontamentos recebidos: 0
- Aceitos: 0 | Rejeitados: 0 | Pendentes: 0
