---
name: especificar
description: Cria a especificação (o QUE e por quê) de uma feature, sem código.
argument-hint: "[descrição da feature]"
disable-model-invocation: true
---

Escreva uma ESPECIFICAÇÃO para a feature descrita a seguir:

$ARGUMENTS

Regras:

- Leia `specs/constitution.md` e respeite todos os princípios.
- Não escreva código nem decisões de implementação.
- Crie `specs/<NNN>-<slug>/spec.md` (próximo número livre) com:
  1. Contexto/problema.
  2. User Stories ("Como <papel>, quero <objetivo>, para <benefício>").
  3. Requisitos funcionais numerados (RF-1...).
  4. Critérios de aceite em EARS ("Quando <evento>, o sistema <resposta>").
  5. Fora do escopo.
  6. Questões em aberto.
- Se tiver algo ambíguo, pergunte antes de inferir ou finalizar.
