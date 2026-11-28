---
name: planejar
description: Gera o plano técnico (COMO) a partir de uma spec existente.
argument-hint: "[número ou caminho da spec]"
disable-model-invocation: true
---

Gere o PLANO TÉCNICO da feature indicada a seguir (número ou caminho):

$ARGUMENTS

- Leia o `spec.md` da feature e o `specs/constitution.md`.
- Crie `plan.md` na mesma pasta da spec, contendo:
  1. Arquitetura - camadas/arquivos criados ou alterados (http/cli -> service -> store).
  2. Modelo de dados - tipos e schemas do zod.
  3. Contratos - rotas HTTP e/ou comandos de CLI, com entrada/saída.
  4. Decisões e trade-offs.
  5. Estratégia de testes (node:test).
- Não implemente nada ainda. Aponte riscos e pontos que precisam de decisão humana.
