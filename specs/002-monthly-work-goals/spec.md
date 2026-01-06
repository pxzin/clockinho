# Feature Specification: Metas Mensais de Trabalho

**Feature Branch**: `002-monthly-work-goals`
**Created**: 2026-01-06
**Status**: Draft
**Input**: User description: "Atualmente a empresa mudou sua política e exige que eu trabalhe em torno de 8 horas por dia todos os dias úteis. Portanto precisamos de algumas mudanças: Nas configs, determinar quantas horas de trabalho por dia são esperadas (default 8). Em algum lugar, determinar quantas horas devemos tentar alcançar no mês (dias úteis x horas esperadas por dia). Essa info não deve ser obrigatória, mas deve ser solicitada a cada mês onde isso ainda não está definido. Possibilidade de alterar horas trabalhadas esperadas no mês caso preenchido erroneamente. Exibir junto ao saldo mensal, quanto falta do esperado ou quando foi ultrapassado. Nas configs, determinar o inicio e o fim esperado da jornada default (horário comercial). No auto-fill diário, se basear nas configs de horário comercial e jornada diária para fazer o auto fill (com alguma aleatoriedade para parecer mais organico como já é hoje)."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Configurar Jornada Diária (Priority: P1)

Como usuário, quero configurar as horas esperadas de trabalho por dia e os horários comerciais padrão (início e fim da jornada), para que o sistema saiba qual é minha meta diária e possa usar esses valores no auto-fill.

**Why this priority**: Esta é a base para todas as outras funcionalidades. Sem a configuração da jornada diária, não é possível calcular metas mensais nem melhorar o auto-fill.

**Independent Test**: Pode ser testado acessando as configurações, alterando os valores e verificando que são persistidos corretamente.

**Acceptance Scenarios**:

1. **Given** estou nas configurações, **When** altero as horas esperadas por dia para 6 horas, **Then** o valor é salvo e exibido como 6 horas.
2. **Given** estou nas configurações, **When** defino horário comercial de 08:00 às 17:00, **Then** os valores são salvos e exibidos corretamente.
3. **Given** nunca configurei a jornada, **When** acesso as configurações, **Then** vejo os valores padrão (8 horas/dia, 09:00-18:00, randomness 30min).

---

### User Story 2 - Definir Meta Mensal de Horas (Priority: P2)

Como usuário, quero definir quantas horas espero trabalhar em um determinado mês, para poder acompanhar meu progresso em relação a essa meta.

**Why this priority**: A meta mensal é essencial para o usuário visualizar seu progresso, mas depende da configuração de jornada diária estar disponível.

**Independent Test**: Pode ser testado navegando para um mês, sendo solicitado a definir a meta (caso não exista), preenchendo o valor e verificando que foi salvo.

**Acceptance Scenarios**:

1. **Given** estou visualizando um mês sem meta definida, **When** a tela carrega, **Then** vejo um prompt solicitando a definição das horas esperadas para o mês.
2. **Given** vejo o prompt de meta mensal, **When** informo 160 horas, **Then** o valor é salvo e o prompt desaparece.
3. **Given** vejo o prompt de meta mensal, **When** clico em "Pular" ou fecho o prompt, **Then** posso continuar usando o app normalmente sem meta definida.
4. **Given** estou visualizando um mês com meta já definida, **When** a tela carrega, **Then** não vejo o prompt de definição de meta.

---

### User Story 3 - Visualizar Progresso em Relação à Meta (Priority: P2)

Como usuário, quero ver junto ao saldo mensal quanto falta para atingir a meta ou quanto já ultrapassei, para ter clareza do meu status.

**Why this priority**: Visualização do progresso é o principal benefício da funcionalidade de metas, permitindo ao usuário ajustar seu ritmo de trabalho.

**Independent Test**: Pode ser testado verificando que o indicador de progresso aparece corretamente quando há meta definida e mostra valores corretos.

**Acceptance Scenarios**:

1. **Given** o mês tem meta de 160h e trabalhei 120h, **When** visualizo o saldo mensal, **Then** vejo indicação de que faltam 40h para a meta.
2. **Given** o mês tem meta de 160h e trabalhei 170h, **When** visualizo o saldo mensal, **Then** vejo indicação de que ultrapassei a meta em 10h.
3. **Given** o mês não tem meta definida, **When** visualizo o saldo mensal, **Then** vejo apenas o total trabalhado sem referência a meta.

---

### User Story 4 - Editar Meta Mensal (Priority: P3)

Como usuário, quero poder alterar a meta de horas de um mês caso tenha preenchido incorretamente, para corrigir erros.

**Why this priority**: Correção de erros é importante mas menos frequente que a definição inicial e visualização.

**Independent Test**: Pode ser testado localizando a opção de edição, alterando o valor e verificando que foi atualizado.

**Acceptance Scenarios**:

1. **Given** estou visualizando um mês com meta de 160h, **When** clico em editar a meta, **Then** posso alterar para outro valor.
2. **Given** alterei a meta de 160h para 176h, **When** salvo, **Then** o progresso é recalculado com base na nova meta.
3. **Given** estou editando a meta, **When** apago o valor e salvo, **Then** a meta é removida para aquele mês.

---

### User Story 5 - Auto-fill Baseado em Configurações (Priority: P3)

Como usuário, quero que o auto-fill do Beefor use minhas configurações de horário comercial e jornada diária para gerar horários realistas, mantendo alguma aleatoriedade para parecer orgânico.

**Why this priority**: Melhoria de usabilidade que depende das configurações de jornada estarem disponíveis.

**Independent Test**: Pode ser testado verificando que o auto-fill gera horários dentro da faixa configurada e com variação.

**Acceptance Scenarios**:

1. **Given** configurei jornada de 08:00 às 17:00 com 8h de trabalho, 1h de intervalo e randomness de 30min, **When** executo auto-fill para um dia, **Then** os horários de entrada são gerados entre 07:30-08:00 e saída entre 17:00-17:30.
2. **Given** executo auto-fill múltiplas vezes, **When** comparo os horários gerados, **Then** há variação aleatória dentro do limite de `randomnessThresholdMinutes`.
3. **Given** configurei jornada de 10:00 às 19:00 com randomness de 15min, **When** executo auto-fill, **Then** entrada é gerada entre 09:45-10:00 e saída entre 19:00-19:15.
4. **Given** configurei randomness de 0min, **When** executo auto-fill, **Then** os horários são exatamente os configurados sem variação.

---

### Edge Cases

- O que acontece se o usuário definir meta de 0 horas? Sistema deve aceitar como válido (mês de férias).
- O que acontece se o horário de fim for anterior ao de início? Sistema deve validar e impedir.
- O que acontece se as horas esperadas por dia forem maiores que 24? Sistema deve validar e impedir (máximo 24h).
- O que acontece se o usuário mudar a meta mensal no meio do mês? O progresso é recalculado imediatamente.
- O que acontece se o mês tiver dados mas não tiver meta? Sistema mostra apenas o total trabalhado.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Sistema DEVE permitir configurar horas esperadas de trabalho por dia (default: 8 horas).
- **FR-002**: Sistema DEVE permitir configurar horário de início da jornada comercial (default: 09:00).
- **FR-003**: Sistema DEVE permitir configurar horário de fim da jornada comercial (default: 18:00).
- **FR-004**: Sistema DEVE validar que horário de fim seja posterior ao de início.
- **FR-005**: Sistema DEVE validar que horas esperadas por dia estejam entre 0 e 24.
- **FR-006**: Sistema DEVE exibir prompt solicitando meta mensal ao visualizar mês sem meta definida.
- **FR-007**: Sistema DEVE permitir pular/ignorar a definição de meta mensal.
- **FR-008**: Sistema DEVE sugerir meta mensal baseada em (dias úteis do mês × horas esperadas por dia).
- **FR-009**: Sistema DEVE armazenar meta mensal por mês específico (ano/mês).
- **FR-010**: Sistema DEVE permitir editar meta mensal a qualquer momento.
- **FR-011**: Sistema DEVE permitir remover meta mensal.
- **FR-012**: Sistema DEVE exibir diferença entre horas trabalhadas e meta junto ao saldo mensal.
- **FR-013**: Sistema DEVE indicar visualmente se a meta foi atingida, ultrapassada ou está pendente.
- **FR-014**: Sistema DEVE usar configurações de horário comercial no auto-fill do Beefor.
- **FR-015**: Sistema DEVE usar `defaultBreakMinutes` existente para calcular a duração do intervalo de almoço no auto-fill.
- **FR-016**: Sistema DEVE permitir configurar `randomnessThresholdMinutes` que define o limite máximo de variação aleatória para horários de entrada/saída (default: 30 minutos).
- **FR-017**: Sistema DEVE gerar horários de entrada ligeiramente antes do horário comercial configurado (ex: 07:38 se comercial é 08:00), respeitando o limite de `randomnessThresholdMinutes`.
- **FR-018**: Sistema DEVE gerar horários de saída ligeiramente após o horário comercial configurado, respeitando o limite de `randomnessThresholdMinutes`.
- **FR-019**: Sistema DEVE persistir todas as configurações localmente.

### Key Entities

- **UserPreferences (extensão)**: Entidade existente que será estendida com novos campos para horas esperadas por dia, horários comerciais (início/fim) e `randomnessThresholdMinutes`.
- **MonthlyGoal**: Nova entidade representando a meta de horas para um mês específico. Contém ano, mês e total de horas esperadas.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Usuário consegue configurar jornada diária em menos de 30 segundos.
- **SC-002**: Usuário consegue definir meta mensal em menos de 15 segundos quando solicitado.
- **SC-003**: Diferença entre horas trabalhadas e meta é exibida com precisão de minutos.
- **SC-004**: Auto-fill gera horários dentro da faixa configurada em 100% das execuções.
- **SC-005**: Auto-fill apresenta variação aleatória de até `randomnessThresholdMinutes` (default 30min) para horários de entrada/saída.
- **SC-006**: Todas as configurações persistem entre sessões do navegador.

## Clarifications

### Session 2026-01-06

- Q: Como o sistema deve tratar a duração do intervalo de almoço no auto-fill? → A: Usar `defaultBreakMinutes` existente (default 60min) para calcular o intervalo de almoço.
- Q: Como controlar a aleatoriedade do auto-fill? → A: Criar parâmetro `randomnessThresholdMinutes` nas configs (default: 30min) que define o limite máximo de variação para entrada/saída em relação ao horário comercial configurado.

## Assumptions

- O sistema já possui infraestrutura de preferências do usuário que pode ser estendida.
- O auto-fill do Beefor já existe e funciona com horários fixos/aleatórios.
- Dias úteis para sugestão de meta mensal serão calculados como dias de semana (seg-sex), excluindo feriados (feriados não são considerados automaticamente).
- A variação de aleatoriedade do auto-fill será controlada por `randomnessThresholdMinutes` (default 30min), permitindo horários de entrada antes e saída após o horário comercial.
