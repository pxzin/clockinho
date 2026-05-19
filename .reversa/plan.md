# Plano de Exploração — clockinho

> Criado pelo Reversa em 2026-05-19
> Marque cada tarefa com ✅ quando concluída.
> Você pode editar este plano antes de iniciar: adicione, remova ou reordene tarefas conforme necessário.

---

## Fase 1: Reconhecimento 🔍

- [x] **Scout** — Mapeamento de estrutura de pastas e tecnologias ✅
- [x] **Scout** — Análise de dependências e gerenciadores de pacotes ✅
- [x] **Scout** — Identificação de entry points, CI/CD e configurações ✅

## Decisão de organização das specs 🗂️

> Entre o Scout e o Arqueólogo, o Reversa pergunta como você quer organizar as specs (por módulo, caso de uso, endpoint, híbrida, por features ou customizada). A escolha fica persistida em `.reversa/config.toml` na seção `[specs]` e não será reperguntada em execuções futuras. Para reapresentar o menu, remova manualmente a seção.

## Fase 2: Escavação 🏗️

> O Reversa preenche esta seção com os módulos reais após o Scout concluir o reconhecimento.

- [x] **Arqueólogo** — Análise da feature `time-tracking` (components, stores/entries, services/storage, services/timeCalculations) ✅
- [x] **Arqueólogo** — Análise da feature `monthly-goals` (stores/monthlyGoals, MonthlyGoal* components) ✅
- [x] **Arqueólogo** — Análise da feature `user-preferences` (stores/preferences, PreferencesPage, AutoClockConfig, DailyTargetConfig, WorkScheduleConfig) ✅
- [x] **Arqueólogo** — Análise da feature `beefor-integration` (services/beefor, content-beefor.js, background.js) ✅
- [x] **Arqueólogo** — Análise da feature `data-import-export` (storage import/export, sample JSON files) ✅

## Fase 3: Interpretação 🧠

- [x] **Detetive** — Arqueologia Git e ADRs retroativos ✅
- [x] **Detetive** — Regras de negócio implícitas e máquinas de estado ✅
- [x] **Detetive** — Matriz de permissões (RBAC/ACL) ✅
- [x] **Arquiteto** — Diagramas C4 (Contexto, Containers, Componentes) ✅
- [x] **Arquiteto** — ERD completo e integrações externas ✅
- [x] **Arquiteto** — Spec Impact Matrix ✅

## Fase 4: Geração 📝

- [x] **Redator** — Specs SDD por feature (5 units × 3 arquivos = 15 specs) ✅
- [x] ~~**Redator** — OpenAPI~~ (não aplicável — sem endpoints HTTP) ✅
- [x] **Redator** — User Stories (8 user stories em main-flows.md) ✅
- [x] **Redator** — Code/Spec Matrix (94% cobertura de domínio) ✅

## Fase 5: Revisão ✅

- [x] **Revisor** — Revisão cruzada de specs (15 specs revisadas, 1 reclassificação) ✅
- [x] **Revisor** — Resolução de lacunas com o usuário (5 perguntas geradas, aguardando respostas) ✅
- [x] **Revisor** — Relatório de confiança final (93.4% confiança geral) ✅

---

## Agentes Independentes

> Execute estes agentes quando os recursos estiverem disponíveis — podem rodar em qualquer fase.

- [ ] **Visor** — Análise de interface via screenshots
- [ ] **Data Master** — Análise completa do banco de dados
- [ ] **Design System** — Extração de tokens de design
- [ ] **Tracer** — Análise dinâmica (requer sistema acessível)

---

## Próximo passo

Após o Time de Descoberta concluir e o `_reversa_sdd/` estar populado, você pode disparar um dos fluxos seguintes:

- `/reversa-migrate`: orquestrador do **Time de Migração** (Paradigm Advisor → Curator → Strategist → Designer → Screen Translator → Inspector). Gera as specs do sistema novo. Saída em `_reversa_sdd/migration/` e `_reversa_sdd/screens/`.
- `/reversa-reconstructor`: gera plano bottom-up para reimplementar o software a partir das specs do legado (uma tarefa por sessão).
