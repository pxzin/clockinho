# Perguntas para Validação — clockinho

> Gerado pelo Revisor em 2026-05-19
> Responda cada pergunta e me avise quando terminar.

---

## Pergunta 1

**Contexto:** Módulo `beefor-integration` — função `checkAutoClock()` em `static/background.js:78`
**Spec afetada:** [`_reversa_sdd/beefor-integration/requirements.md`], [`_reversa_sdd/domain.md` — R10]
**Pergunta:** O auto clock-out dispara em qualquer dia da semana (incluindo finais de semana), ao contrário do auto clock-in que respeita o array de weekdays. Isso é intencional (como rede de segurança para fechar entries esquecidas) ou é uma falha que deveria respeitar os mesmos weekdays?
**Impacto:** Se intencional, a spec permanece 🟢 com nota explicativa. Se for falha, a spec precisa ser atualizada para incluir filtro de weekday no clock-out, e um item de correção deve ser adicionado ao tasks.md.

✅ Respondida

**Resposta:** Intencional. Caso tenha que trabalhar no fim de semana, o clock-in é feito manual e o clock-out é automático. Design teórico — nunca usado na prática.

---

## Pergunta 2

**Contexto:** Módulo `monthly-goals` — `goalPromptSkipped` em `src/routes/+page.svelte:40`
**Spec afetada:** [`_reversa_sdd/monthly-goals/requirements.md` — BR-07], [`_reversa_sdd/domain.md` — R11]
**Pergunta:** Quando o usuário pula o prompt de goal, o skip é armazenado apenas em memória (Set em $state) e se perde ao reabrir a extensão. Isso é intencional para incentivar o usuário a definir uma meta todo mês, ou deveria ser persistido para não incomodar repetidamente?
**Impacto:** Se intencional, a spec permanece como está. Se deveria ser persistido, um novo requisito (RF-10) e tarefa devem ser adicionados.

✅ Respondida

**Resposta:** Deveria persistir, podendo editar (re-habilitar o prompt). Comportamento atual efemero e um oversight.

---

## Pergunta 3

**Contexto:** Módulo `data-import-export` — `storageService.mergeImport()` em `src/lib/services/storage.ts:226-261`
**Spec afetada:** [`_reversa_sdd/data-import-export/requirements.md`], [`_reversa_sdd/monthly-goals/design.md`]
**Pergunta:** O export/import cobre apenas entries (TimeEntry[]), mas goals e preferences ficam de fora. Um usuário que troca de dispositivo ou reinstala a extensão perde suas metas e configurações. Isso é uma simplificação aceita ou deveria ser implementado no futuro?
**Impacto:** Se aceito, a spec ganha uma nota explícita "out of scope by design". Se deve ser implementado, novos requisitos (RF-07/RF-08) para exportar goals e preferences devem ser adicionados ao data-import-export.

✅ Respondida

**Resposta:** Pode ser implementado no futuro. Simplificação aceita por agora, mas não descartada.

---

## Pergunta 4

**Contexto:** Módulo `data-import-export` — `storageService.mergeImport()` em `src/lib/services/storage.ts:238-253`
**Spec afetada:** [`_reversa_sdd/data-import-export/design.md`]
**Pergunta:** O import não valida a estrutura das entries importadas (campos obrigatórios, tipos, formato de datas). Um arquivo JSON com a versão correta mas entries malformadas poderia corromper o storage. Isso é um risco aceito ou deveria haver validação?
**Impacto:** Se aceito, a spec ganha nota de risco. Se deve ser corrigido, uma task de validação de schema deve ser adicionada (ex: verificar que cada entry tem id, startTime, status válidos).

✅ Respondida

**Resposta:** Risco aceito por agora. Validação de entries importadas é feature futura.

---

## Pergunta 5

**Contexto:** Módulo `beefor-integration` — `content-beefor.js`
**Spec afetada:** [`_reversa_sdd/beefor-integration/design.md`], [`_reversa_sdd/beefor-integration/tasks.md`]
**Pergunta:** Os seletores CSS usados pelo content script para encontrar linhas e inputs do Beefor não estão documentados na spec. Se o Beefor atualizar seu markup, identificar o que quebrou exige ler o content script. Vale a pena documentar esses seletores na spec ou a fragilidade é aceita como inerente a content scripts?
**Impacto:** Se documentar, uma seção "DOM Contract" deve ser adicionada ao design.md. Se não, a spec ganha nota de que seletores são implícitos no código.

✅ Respondida

**Resposta:** Vale documentar. Usuário quer a documentação mas precisa de orientação sobre como estruturá-la.
