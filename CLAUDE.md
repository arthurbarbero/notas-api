# notas-api

API e CLI de notas, construídas com IA.

## Stack
- Node 22 LTS; TypeScript com módulos ES (ESM) e `strict` (NodeNext: import relativo termina em `.js`).
- zod na fronteira: valida toda entrada que chega pelo HTTP ou pela CLI.
- Testes com `node:test`, rodando TypeScript pelo tsx.
- HTTP: servidor `node:http` (spec 001); axios como cliente, nos testes da API.

## Comandos
- `npm run dev` — sobe a API e a página em http://localhost:3000.
- `npm run cli` — roda a CLI (`tsx src/cli.ts`).
- `npm test` — roda os `src/**/*.spec.ts` com `node:test` + tsx.
- `npm run typecheck` — confere os tipos sem gerar arquivo (`tsc --noEmit`).

## Estrutura (inspirada em DDD)
- `src/domain/` — tipos e esquemas zod do domínio; sem IO (sem disco, rede nem console).
- `src/store/` — persistência em memória, atrás de uma interface.
- `src/service/` — regras de negócio.
- `src/controllers/` — rotas HTTP.
- `src/pagina/` — página de teste da API: HTML, CSS e TypeScript do navegador, entregues pela API.
- `src/cli.ts` — linha de comando; `src/index.ts` — sobe a API.
- `specs/` — artefatos do fluxo guiado por especificação (spec-driven).

## Convenções
- Camadas não pulam: controllers/cli → service → store.
- Entrada externa é validada com zod antes de chegar ao service.
- Erro de domínio é classe; a borda o traduz para status HTTP ou mensagem da CLI.
- Lógica nova nasce com teste; `typecheck` e `test` sempre verdes.
- Nunca commitar segredo nem ler `.env`.
- Função de reaproveitamento só para rotina grande usada em mais de um lugar; nada de função minúscula que resolve "um parafuso".
- Comentário só quando guarda o porquê de uma decisão que o código não mostra.

## Fluxo de trabalho
`/especificar` → `/planejar` → `/tarefas` → `/implementar`, com revisão humana entre as fases. Cada feature tem a pasta `specs/<NNN>-<slug>/`; antes de mexer numa feature, leia o que já existe nela.

## Constituição
Princípios não negociáveis, carregados em toda conversa: @specs/constitution.md

## Respostas: escrita técnica e objetiva (ASD-STE100, adaptado ao português)
- Frase curta: até 20 palavras em instrução e até 25 em descrição. Uma ideia por frase.
- Voz ativa e tempos verbais simples. Instrução no imperativo, com a condição antes: "Se X, faça Y".
- Um termo para cada coisa, sempre o mesmo, sem gíria. Passos em lista, um por item. Parágrafo com até 6 frases.
