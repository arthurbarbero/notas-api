---
name: implementar
description: Implementa as tarefas pendentes uma a uma, com testes.
argument-hint: "[número ou caminho da spec]"
disable-model-invocation: true
---

Implemente as tarefas do `tasks.md` da feature indicada a seguir (número ou caminho):

$ARGUMENTS

Status das tarefas: ⬜ pendente · 🚧 em andamento · ✅ pronta · ⛔ bloqueada.

Uma tarefa por vez:

1. Escolha a próxima tarefa ⬜ cujas dependências já estão ✅. Marque-a com 🚧.
2. Implemente seguindo o `plan.md`, o `CLAUDE.md`, as regras de `.claude/rules/` e a constituição (`specs/constitution.md`).
3. Escreva/atualize testes e rode `npm run test` e `npm run typecheck`.
4. Só marque ✅ quando estiver verde.
5. Pare ao concluir uma fatia coesa e peça a revisão.

Nunca desative testes/tipos para "passar". Se a spec estiver errada, marque a tarefa com ⛔, pare e avise.
