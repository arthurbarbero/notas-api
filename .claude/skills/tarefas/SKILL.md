---
name: tarefas
description: Quebra o plano em tarefas pequenas, ordenadas e testáveis.
argument-hint: "[número ou caminho da spec]"
disable-model-invocation: true
---

Gere o `tasks.md` da feature indicada a seguir (número ou caminho):

$ARGUMENTS

- Leia `spec.md` e `plan.md` da feature.
- Faça uma lista numerada, em que cada tarefa:
  - é pequena o suficiente para um único commit;
  - tem critério claro de "pronto" (ex.: teste X passa);
  - declara dependências, quando houver;
  - começa com o emoji de status, para marcarmos o progresso (ex.: `3. ⬜ <tarefa>`).
- Abra o arquivo com a legenda: ⬜ pendente · 🚧 em andamento · ✅ pronta · ⛔ bloqueada. Toda tarefa nasce ⬜.
- Ordene por dependência. Não implemente nada.
