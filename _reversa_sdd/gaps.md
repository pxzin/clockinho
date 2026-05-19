# Gaps — clockinho

> Gerado pelo Revisor em 2026-05-19
> Lacunas que permaneceram sem confirmação após a revisão.

---

## Crítico

| # | Gap | Spec Afetada | Impacto |
|---|-----|-------------|---------|
| GAP-01 | Imported entries não são validados structuralmente (apenas version check) | data-import-export | Risco aceito por agora — validação é feature futura |
| GAP-02 | Background worker e UI compartilham `clockinho_data` sem locking | time-tracking | Race condition teórica se auto-close dispara durante write do UI |

## Moderado

| # | Gap | Spec Afetada | Impacto |
|---|-----|-------------|---------|
| GAP-03 | Goals e preferences não incluídos no export/import | data-import-export, monthly-goals | Simplificação aceita por agora — feature futura planejada |
| ~~GAP-04~~ | ~~Auto clock-out sem filtro de weekday~~ | ~~beefor-integration~~ | ✅ Resolvido — confirmado intencional (safety net para trabalho no fds) |
| GAP-05 | Sem listener para mudança de tema do OS quando theme=system | user-preferences | Tema não reage em tempo real a mudança de preferência do OS |
| GAP-06 | Validação de dailyTarget e break apenas no UI, não no store | user-preferences | Chamadas programáticas podem definir valores inválidos |
| GAP-07 | Month index mismatch (1-indexed vs 0-indexed) entre funções | monthly-goals | Já causou bug (ADR-002), risco de regressão |
| GAP-08 | Auto clock trigger por exact-minute match sem retry | beefor-integration | Trigger perdido se service worker atrasar |

## Cosmético

| # | Gap | Spec Afetada | Impacto |
|---|-----|-------------|---------|
| GAP-09 | Workday calculation ignora feriados | monthly-goals | Suggested goal impreciso em meses com feriados |
| GAP-10 | Sem undo/redo para operações de entry | time-tracking | UX limitada, mas padrão em apps simples |
| GAP-11 | Timing hardcoded do content script (500ms/1000ms) | beefor-integration | Pode ser insuficiente em máquinas lentas |
| GAP-12 | Content script e background em plain JS sem type safety | beefor-integration | Menor manutenibilidade, sem checagem de tipos |
| GAP-13 | Goal prompt skip não é persistido | monthly-goals | 🔴 Confirmado como oversight — deve ser persistido com opção de editar/re-habilitar |
| GAP-14 | Sem preview de import antes de confirmar | data-import-export | Usuário não sabe o que será substituído |
| GAP-15 | Data migration stub (no-op) para futuras versões | data-import-export | Não é problema hoje, precisa ser planejado antes de schema v2 |
| ~~GAP-16~~ | ~~Beefor DOM selectors não documentados na spec~~ | ~~beefor-integration~~ | ✅ Resolvido — seção "DOM Contract" adicionada ao design.md com todos os seletores, patterns de fill e timing |
