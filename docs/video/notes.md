# Notas para o vídeo "DDD nesse projeto codado com IA"

Material bruto para o roteiro. Cada episódio do diário guarda o pedido, o que a IA fez, o que a revisão humana mudou e a prova. No fim do projeto, estas notas viram o pedido do vídeo.

## Como o vídeo vai ser feito
Do mesmo jeito que o vídeo da Vitrine (outubro de 2026), descrito no guia `C:\Users\Arthur\Desktop\temp\claudio\2026-10-29-guia-video-com-voz-remotion-gemini.md` (fora do repositório):

1. **Roteiro** num `.md` que começa com `/remotion:remotion-create`, com as seções `<goal>`, `<format>`, `<facts>`, `<assets>`, `<visual_identity>`, `<motion>`, `<storyboard>`, `<workflow>` e `<acceptance_criteria>`. O modelo está no Passo 1 do guia; o exemplo completo, em `2026-10-29-prompt-video-vitrine.md`, na mesma pasta.
2. **Montagem** no Remotion Studio, uma cena por vez, com revisão do Arthur. A primeira versão sai sem som.
3. **Voz** do Gemini (na Vitrine, `pt-br-assistant-5`) e trilha gerada por código. O Arthur confere a voz de ouvido; o MP4 só sai quando ele pedir.

O que mais pesou no roteiro da Vitrine e vale aqui: lista de fatos fechada (o vídeo só afirma o que está nela), "o olho vai primeiro para" em cada cena e áreas de foco marcadas no material. Aqui o material são trechos de código e saídas do terminal, não fotos de tela.

## Objetivo (rascunho, a decidir com o Arthur)
- Público: _a definir_.
- Ao fim, a pessoa sabe:
  1. o que cada camada faz e por que o domínio não depende de nada;
  2. como a IA foi guiada: memória do projeto, regra que só vale numa pasta, fluxo especificar → planejar → tarefas → implementar e revisão humana entre as fases;
  3. _a definir_.

## A rota DDD
As paradas saem do próprio código, já em ordem e com arquivo e linha:

```bash
git grep -n -E -o "DDD-[0-9]{3}: [^.]*" -- src | sort -t: -k3
```

A rota está completa, com 14 paradas, e a listagem está no episódio da fatia 4. A tabela resume as estações (a regra está em `.claude/rules/ddd-route.md`).

| Estação | Onde | O que mostra |
|---|---|---|
| 100 | `src/domain/` | a linguagem do negócio no código, as regras que o domínio sempre garante e os erros de domínio |
| 200 | `src/store/` | persistência atrás de uma interface |
| 300 | `src/service/` | as regras de negócio que orquestram o domínio |
| 400 | `src/controllers/`, `src/cli.ts` | bordas: validação com zod e tradução de erro |
| 500 | `src/index.ts` | montagem: onde as peças se ligam |
| 600 | `src/**/*.spec.ts` | testes como especificação que roda |

## Diário

### 2026-11-28 — esqueleto e memória do projeto
- **Pedido:** esqueleto Node + TypeScript, git, scripts e a memória do projeto no padrão do Claude em vez do Copilot. O texto completo está no fim deste episódio.
- **O que a IA fez:** `package.json` (`"type": "module"` e 4 scripts); zod 4.6.7, TypeScript 7.0.2, tsx 4.23.15 e @types/node 22.20.7; `tsconfig.json`; `.gitignore`; `git init` na `main`; `CLAUDE.md`; `.claude/rules/service.md`; `.claude/rules/ddd-route.md`; `.claude/settings.json`; estas notas.
- **Conversão do Copilot para o Claude:**
  - `.github/copilot-instructions.md` → `CLAUDE.md` na raiz, lido no começo de toda conversa.
  - Arquivo com `applyTo: "src/service/**"` → `.claude/rules/service.md` com `paths:`.
  - `#attachment:Codebase` → sem equivalente: o Claude Code lê o repositório com as próprias ferramentas.
  - "Nunca ler `.env`" → além do texto na memória, regra de bloqueio em `.claude/settings.json`. Ela barra a ferramenta de leitura e comandos de arquivo do Bash, como `cat`; não barra script que abre o arquivo por conta própria, e a documentação não diz que vale para o PowerShell.
  - Fonte da conversão: code.claude.com/docs/en/memory, /permissions e /skills.
- **Onde a IA questionou o pedido** (boa cena para o "codado com IA"):
  - axios é cliente HTTP: faz requisição, não sobe servidor. O servidor da API ficou para o Arthur escolher.
  - O TypeScript 7 não carrega mais o `@types/node` sozinho: com o `tsconfig` do pedido, `node:test`, `node:assert` e `process` dão erro TS2591. Entrou `"types": ["node"]`.
  - Script de teste: `/src/**/*.spec.ts` (a partir da raiz do disco) virou `"src/**/*.spec.ts"`, entre aspas, para o próprio Node expandir o padrão em qualquer sistema.
  - A regra de service citava `src/http`, que não existe na estrutura: virou `src/controllers/` e `src/cli.ts`.
  - A máquina roda Node 24.14.1; o projeto declara Node 22 LTS e usa os tipos do 22.
- **Prova:**
  - `npm run typecheck` com `src/` vazia → `error TS18003: No inputs were found in config file`, saída 2. Esperado: o `include` aponta para `src/`, que ficou vazia por pedido.
  - Cópia temporária, fora do repositório, com um esquema zod, um `index.ts` e um `.spec.ts`: sem `"types": ["node"]`, 3 erros TS2591 e saída 1; com a linha, saída 0. Um erro de tipo de propósito deu TS2322 e saída 1; `npm test` passou 1 teste; `tsx src/index.ts` rodou.
  - `npm test` com `src/` vazia → 0 testes, saída 0.

<details>
<summary>Pedido original</summary>

```text
Crie o esqueleto de um projeto Node.js chamado notas-api (a pasta que ja estamos):

- git inicializado - Repositório pessoal
- package.json com "type":"module";
- deps: zod'dev: typescript, tsx, @types/node
- tsconfig.json com target ES2022, module e moduleResolution NodeNext, strict, esModuleInterop, skipLibCheck e forceCOnsistencyCasingInFileNames: true, outDir = dist, rootDir: src, include ["src"]
- scripts npm: dev = tsx src/index.ts, cli = tsx src/cli.ts, test = node --import tsx --test /src/**/*.spec.ts
typecheck = tsc --noEmit
- gitignore cobrindo node_modules, .env, .env.*, dist.
Não crie nenhum arquivo em src ainda. ao final, rode npm run typecheck para confirmar que tudo funciona

Context engineering:
Para todos os comandos abaixo, quero que converta para o padrão Claude da Anthropic, e não do Copilot

- Crie o .github/copilot-instructions.md, a memória do projeto, injetada em toda conversa; precisa ser CURTA e FACTUAL. Seções:

- Stack: node 22 lts, typescript ESM strict, zod na fronteira (HTTP/cli); testes com node:test via tsx, framework de HTTP usar axios.
- Comandos: dev (api em localhost:3000), cli, test e typecheck, extraia do package.json, uma linha cada.
- Estrutura: DDD-like = src/domain (tipos+zod, sem IO), src/store (persistencia in-memory atrás de interface), src/service (regras), src/controllers, src/cli.ts, specs/ (spec-driven).
- Convenções: camadas não pulam (controllers/cli -> service -> store); entrada externa validada com zod; erros de domínio são classes traduzidas na borda; lógica nova nasce com teste'typecheck e test sempre verdes; nunca commitar segredos nem ler .env; Funções criadas para reaproveitamento de código são válidas, mas somente para casos grandes, não quero funções minúsculas que resolvem "um parafuso" do código, tem que ser uma rotina grande reaproveitada pra ser válida a criação da função.
- fluxos de trabalho: /especificar -> planejar -> /tarefas -> /implementar, com revisão humana entre as fases; artefatos em specs/. Máximo de  +- 40 linhas. Nada de manual de estilo.

- Quero que esse projeto sirva também para ensinar o padrão de design DDD, gostaria que no código tivesse comentários de no máx até 4 linhas que iniciem com um prefixo e uma numeração lógica que pudesse ser explicada em uma rota linear, da melhor maneira que puder. Quero que voce mesmo faça anotações para que no final consigamos criar um vídeo sobre "DDD nesse projeto codado com IA", como fazer o vídeo acredito que voce consiga pesquisar no contexto de conversas anteriores pesquisando pelo vídeo que fizemos sobre o site Vitrine.

---
applyTo: "src/service/**"
---
Regras de service: funções puras onde possível; nunca importar de src/http.
#attachment:Codebase
```

</details>

### 2026-11-28 — constituição do projeto
- **Pedido:** criar `specs/constitution.md` com 10 princípios e a stack obrigatória, ditados pelo Arthur, sem alterar arquivo existente.
- **O que a IA fez:** criou o arquivo com o texto ditado. Corrigiu só grafia, acento, concordância e maiúscula de nome próprio. Pôs o código entre crases.
- **Onde a IA questionou o pedido:**
  - `return await`: dentro de `try/catch`, `return algo()` sem `await` deixa o erro escapar do `catch`. Provado com Node.
  - `const x = {} as Tipo`: o TypeScript aceita mesmo faltando campos. `: Tipo` e `satisfies Tipo` dão TS2739. Provado com o tsc 7.0.2.
  - A constituição não entra sozinha na conversa: o Claude Code só carrega o `CLAUDE.md` e `.claude/rules/`.
- **Revisão humana:** o Arthur liberou a mudança no `CLAUDE.md` ("isso é outra regra"). Entrou a linha `@specs/constitution.md`.
- **Prova:** uma sessão nova do Claude, sem ferramenta liberada, devolveu o texto exato do princípio 10.

### 2026-11-28 — skills do fluxo e padrão de escrita
- **Pedido:** traduzir para o padrão do Claude os prompts do Copilot `especificar`, `planejar` e `tarefas`. Pôr no `CLAUDE.md` o padrão de escrita ASD-STE100, adaptado ao português.
- **O que a IA fez:** `.claude/skills/especificar/SKILL.md`, `.claude/skills/planejar/SKILL.md` e `.claude/skills/tarefas/SKILL.md`. Seção "Respostas" no `CLAUDE.md`.
- **Conversão do Copilot para o Claude:**
  - `.github/prompts/<nome>.prompt.md` → `.claude/skills/<nome>/SKILL.md`, chamada com `/<nome> <texto>`.
  - `mode: agent` sai: no Claude Code, a skill já roda com ferramentas.
  - O texto depois do comando entra em `$ARGUMENTS`.
  - Revisão humana entre as fases → `disable-model-invocation: true`. Só o Arthur inicia cada fase.
- **Onde a IA ajustou o pedido:**
  - `specs/<NNN>-<slug>spec.md` virou `specs/<NNN>-<slug>/spec.md`. O `/planejar` confirmou a pasta: "na mesma pasta da spec".
  - "Com <papel>" virou "Como <papel>", o modelo clássico de história de usuário.
  - `-[]` não vira caixa de marcar no Markdown. Ficou `- [ ]` seguido do número da tarefa.
  - `argument-hint` com colchetes, porque a documentação recusa `<` e `>` no `name`.
- **Prova:** registro de partida do Claude Code: `Loaded 32 unique skills (... project: 3 ...)`.
- **Fontes:** code.claude.com/docs/en/skills; ASD-STE100 em en.wikipedia.org/wiki/Simplified_Technical_English e asd-ste100.org/about_STE.html.

### 2026-11-28 — `/implementar` e status com emoji
- **Pedido:** traduzir o prompt do Copilot `implementar` para o padrão do Claude. Trocar o `- [ ]` das tarefas por emojis.
- **O que a IA fez:** `.claude/skills/implementar/SKILL.md`. Legenda de status no `/tarefas` e no `/implementar`: ⬜ pendente · 🚧 em andamento · ✅ pronta · ⛔ bloqueada.
- **Conversão do Copilot para o Claude:** "as instructions" do Copilot viraram o `CLAUDE.md` e as regras de `.claude/rules/`, que o Claude Code carrega sozinho.
- **Onde a IA ajustou o pedido:** a tarefa ganha 🚧 ao começar e ⛔ quando a spec está errada. Antes, só existiam "pendente" e "pronta".
- **Prova:** registro de partida do Claude Code com 4 skills do projeto.

### 2026-11-28 — `/especificar`: gerenciamento de tarefas (spec 001)
- **Pedido:** `/especificar gerenciamento de tarefas: criar com título, listar (al/open/done), concluir e remover, via HTTP, e CLI`.
- **O que a IA fez:** leu a constituição, o `CLAUDE.md` e as skills das fases seguintes. Fez 4 perguntas e escreveu a primeira versão de `specs/001-gerenciamento-de-tarefas/spec.md`, com 4 questões em aberto. Na revisão, fez mais 4 perguntas e ajustou a spec em duas rodadas. A versão final tem termos do domínio, 9 histórias de usuário, 20 requisitos, 30 critérios de aceite em EARS, 8 itens fora do escopo e nenhuma questão em aberto.
- **Onde a IA questionou o pedido:**
  - As tarefas vivem na memória da API. Uma CLI de comando avulso que chama a camada de serviço começa cada execução com a lista vazia.
  - Remover é ação destrutiva, e o princípio 8 da constituição pede proteção.
  - Concluir uma tarefa já concluída: erro de domínio ou pedido aceito sem mudança?
  - O pedido não dava tamanho máximo para o título.
  - "al" foi lido como `all`, sem pergunta.
- **Decisões do Arthur antes da escrita** (três diferentes da recomendação da IA, boa cena para o "codado com IA"):
  - CLI como cliente da API, com a mesma lista nos dois canais. A IA recomendou sessão interativa, com lista própria. A revisão trocou essa decisão (abaixo).
  - Confirmação na CLI antes de remover; pela API, a tarefa sai direto. Igual à recomendação.
  - Concluir tarefa já concluída é aceito sem mudança: repetir o pedido dá o mesmo resultado. A IA recomendou recusar com erro de domínio.
  - Título de 1 a 200 caracteres, sem espaços nas pontas, repetido permitido. A IA recomendou 100.
- **Revisão humana da spec** (o humano corrige o entendimento):
  - Sobre a CLI: "o CLI faz a criação de uma tarefa direto no banco. Não precisa acessar a API no Controllers. Talvez usar os mesmos services mas a entrada é diferente." A CLI passou a usar a mesma camada de serviço, com entrada própria.
  - A IA apontou o efeito: a CLI e a API rodam em processos separados, e a memória de um não é a do outro. O Arthur escolheu um banco local compartilhado. A IA tinha recomendado sessão interativa, com persistência em memória.
  - Remover tarefa que não existe continua recusado com "não encontrada". O "Sim" da resposta servia para as duas leituras, e a IA perguntou de novo.
  - "Tarefa" fica como termo desta funcionalidade, e o `CLAUDE.md` não muda.
  - O formato do identificador da tarefa fica para o `/planejar`. A IA tinha escrito "identificador" sem dizer "da tarefa", e a resposta falou das pastas de `specs/`. A segunda pergunta deixou claro.
  - Segunda rodada: "A persistencia pode ficar em memória, e quando eu rodar a api no local, ele vai ler do mesmo arquivo". O banco virou um arquivo local que a CLI e a API leem e gravam, e a persistência continua em memória. A IA tinha dito que o banco compartilhado deixava errado o "persistência em memória" do `CLAUDE.md`; o Arthur mostrou que não.
  - A IA acrescentou o caso do primeiro uso: sem arquivo local, a lista começa vazia (CA-26).
- **Efeito na estrutura:** nenhum. O "cli → service" e a "persistência em memória" do `CLAUDE.md` continuam certos.
- **Prova:**

  ```bash
  f=specs/001-gerenciamento-de-tarefas/spec.md
  for p in HU RF CA; do printf '%s: ' $p; grep -cE "^- \*\*$p-[0-9]+" "$f"; done
  printf 'CA sem "Quando": '; grep -E '^- \*\*CA-' "$f" | grep -vc 'Quando'
  printf 'RF sem CA:'; for n in $(seq 1 20); do grep -E '^- \*\*CA-' "$f" | grep -qE "RF-$n[,)]" || printf ' RF-%s' $n; done; echo ' (fim)'
  ```

  ```text
  HU: 9
  RF: 20
  CA: 30
  CA sem "Quando": 0
  RF sem CA: (fim)
  ```

### 2026-11-28 — `/planejar`: plano da spec 001
- **Pedido:** `/planejar 001`.
- **O que a IA fez:** leu a spec e a constituição no disco. Fez 3 perguntas e testou 4 pontos com scripts descartáveis, fora do repositório. Criou `specs/001-gerenciamento-de-tarefas/plan.md`: 7 seções, 21 decisões, 6 riscos e 14 paradas da rota DDD. Pôs no RF-18 da spec a nota do caso raro.
- **Onde a IA questionou o pedido:**
  - O `CLAUDE.md` manda perguntar antes de adotar um servidor HTTP.
  - O filtro usa `all`, `open` e `done`, e a situação precisava de valores no código e no JSON.
  - Sem trava de arquivo, o RF-18 não vale por inteiro: sobra o caso de duas gravações no mesmo instante.
- **Decisões do Arthur** (as três iguais à recomendação da IA): servidor `node:http`; situação `open` e `done`; caso raro do RF-18 aceito.
- **O que os testes descartáveis mudaram no plano** (boa cena: a IA testa antes de afirmar):
  - Sem sinal, `rl.question()` não termina quando a entrada fecha. O Node avisa "Detected unsettled top-level await" e sai com código 13. Com um `AbortSignal` ligado ao fechamento, a pergunta é cancelada, e o código é 0. Sem isso, o CA-18 falharia.
  - No Windows, o `rename` sobre um arquivo aberto deu `EPERM`, e o conteúdo antigo ficou. O plano ganhou nova tentativa na troca do arquivo (D-8).
  - zod 4.6.7, `import.meta.dirname` pelo tsx e `json()` de `node:stream/consumers` se comportaram como o plano supõe.
- **Revisão humana do plano:** o Arthur seguiu para o `/tarefas` e aprovou a troca da linha do servidor no `CLAUDE.md`.
- **Prova** (scripts na pasta temporária da sessão, não guardados):

  ```text
  $ printf '' | node readline-sinal.mjs sem-sinal
  Warning: Detected unsettled top-level await at .../readline-sinal.mjs:8
  saida=13
  $ printf '' | node readline-sinal.mjs com-sinal
  {"comSinal":true,"resposta":"cancelada (AbortError)"}
  saida=0
  $ node rename.mjs
  {"comArquivoAberto":"EPERM","conteudo":"{\"v\":1}","jsonValido":{"titulo":"x"},"jsonQuebrado":"SyntaxError"}
  ```

  Conferência do plano por script: `seções: 1 2 3 4 5 6 7`, `CA sem teste: nenhum` e `paradas DDD: 14, em ordem e sem repetição: sim`.

### 2026-11-28 — `/tarefas`: tarefas da spec 001 e a linha do servidor no `CLAUDE.md`
- **Pedido:** `/tarefas 001`, com "e pode colocar a decisão no CLAUDE.md".
- **O que a IA fez:** leu a spec e o plano no disco e trocou a linha do HTTP no `CLAUDE.md`. Criou `specs/001-gerenciamento-de-tarefas/tasks.md` com 13 tarefas. Cada tarefa tem arquivos, paradas DDD, critério de pronto, dependências e título de commit. Marcou no plano os dois pontos de decisão como resolvidos.
- **Mudança de convenção no `CLAUDE.md`:**
  - Antes: "HTTP: axios, como cliente. O servidor da API ainda não foi escolhido: pergunte antes de adotar um."
  - Depois: "HTTP: servidor `node:http` (spec 001); axios como cliente, nos testes da API."
- **Onde a IA ajustou a ordem do plano:**
  - A linha `data/` do `.gitignore` entra na tarefa 9, antes que um comando real grave o arquivo. Por isso, a CLI (tarefa 10) depende da tarefa 9.
  - A nova tentativa do `rename` (D-8) virou a tarefa 5, para o caso do Windows ter um commit só dele.
  - O repositório ainda não tem commit. O commit inicial do esqueleto vem antes da tarefa 1 e é decisão do Arthur.
- **Revisão humana das tarefas:** o Arthur seguiu para o `/implementar 001` sem mudar as tarefas.
- **Prova:**

  ```text
  $ python tarefas.py tasks.md plan.md
  legenda logo depois do título: True
  tarefas: 13 | numeração 1..n: True
  todas nascem ⬜: True
  tarefa sem pronto, dependência ou commit: nenhuma
  dependência para a frente: nenhuma
  CA sem tarefa: nenhum
  paradas DDD: 14 nas tarefas, 14 no plano, iguais: True
  $ grep -n 'HTTP:' CLAUDE.md
  9:- HTTP: servidor `node:http` (spec 001); axios como cliente, nos testes da API.
  ```

### 2026-11-28 — hook de pré-commit no padrão do Claude
- **Pedido:** durante o `/implementar 001`, depois da tarefa 3: "Traduza para os padrões do claude: Crie o hook a mão, novo arquivo .githooks/pre-commit / set-e / echo "pre-commit: typecheck..."&& npm run typecheck / echo "pre-commit: tests..."&& npm run test".
- **O que a IA fez:** criou `.claude/hooks/pre-commit.mjs` e o registrou como hook `PreToolUse` no `.claude/settings.json`. Antes de o Claude rodar `git commit`, o hook roda `npm run typecheck` e depois `npm run test`. Se um dos dois falhar, o commit não acontece, e o Claude recebe a saída do erro.
- **Conversão do git para o Claude:**
  - `.githooks/pre-commit` → `.claude/hooks/pre-commit.mjs`, ligado ao `git commit` pelo `.claude/settings.json`.
  - "Antes do commit" → `PreToolUse` com `"if": "Bash(git commit *)"`. O filtro também pega o `git commit` depois de um `&&`.
  - `set -e` → `process.exit(2)` no primeiro passo que falha. No Claude Code, o código de saída 2 bloqueia o comando e devolve o stderr ao Claude.
  - `echo` → `console.error`. A saída do npm também vai para o stderr, e assim o Claude lê o motivo do bloqueio.
  - `onFailure: "block"`: se o hook nem chega a rodar (falta o Node, o tempo acaba), o commit também não acontece, como no git.
- **Onde a IA ajustou o pedido:**
  - Uma segunda entrada vigia a ferramenta PowerShell, porque nesta máquina o Claude também roda `git` por ela.
  - O script é em Node, não em shell. Ele roda igual no Git Bash e no PowerShell e não quebra se o git trocar as quebras de linha por CRLF.
  - O hook do Claude só vigia os commits que o Claude faz. Um commit feito à mão no terminal não passa por ele.
- **Revisão humana:** o Arthur respondeu "Pode seguir", sem mudanças.
- **Prova:** o teste mandou ao script o JSON do hook pelo stdin, a partir da pasta `/`. Os dois arquivos com defeito eram temporários e já foram apagados.

  ```text
  [verde] saida=0 bytes_no_stdout=0
  pre-commit: typecheck...
  pre-commit: tests...
  ℹ tests 24
  ℹ pass 24
  ℹ fail 0
  [tipo-errado] saida=2 bytes_no_stdout=0
  pre-commit: typecheck...
  src/zz-erro-de-tipo-do-hook.ts(1,14): error TS2322: Type 'string' is not assignable to type 'number'.
  [teste-falho] saida=2 bytes_no_stdout=0
  pre-commit: typecheck...
  pre-commit: tests...
  ℹ tests 25
  ℹ pass 24
  ℹ fail 1
    AssertionError [ERR_ASSERTION]: falha proposital
  ```

  Na sessão, com um teste que falha de propósito, o hook bloqueou o `git commit --dry-run` três vezes:
  - pela ferramenta Bash: `PreToolUse:Bash hook error: [node "$CLAUDE_PROJECT_DIR/.claude/hooks/pre-commit.mjs"]: pre-commit: typecheck...`;
  - num comando composto: `git status --short | head -n 3 && git commit --dry-run`;
  - pela ferramenta PowerShell: `PreToolUse:PowerShell hook error: [...]`.

  O `git status --short` rodou sem disparar o hook. Sem o teste falho, o hook liberou o `git commit --dry-run`, e o git respondeu `nothing added to commit but untracked files present`. Nenhum commit foi criado.

### 2026-11-28 — `/implementar 001`, fatia 1: domínio, persistência e serviço
- **Pedido:** `/implementar 001`.
- **O que a IA fez:** implementou as tarefas 1 a 6, uma de cada vez. Cada tarefa ganhou 🚧 ao começar e ✅ só com `npm run test` e `npm run typecheck` verdes. A fatia tem 6 arquivos de código, 5 arquivos de teste e a suíte de contrato. Ela escreveu 10 das 14 paradas da rota DDD.
- **Pausa no meio:** depois da tarefa 3, entrou o pedido do hook de pré-commit (episódio anterior).
- **Onde a IA ajustou o plano:**
  - Título que não é texto recebe a mensagem "O título deve ser um texto.". No plano, qualquer tipo errado dava "O título é obrigatório.", e isso engana quem manda um número.
  - O identificador em texto tem até 15 dígitos. Acima disso, o JavaScript perde precisão no número, e o zod responde em inglês.
  - Concluir e remover conferem a resposta do repositório. Se outro processo remove a tarefa entre a busca e a gravação, o serviço lança `TarefaNaoEncontrada`.
  - Testes além da lista das tarefas: pasta no lugar do arquivo (erro de leitura, CA-29), "só grava quando algo muda" e a tarefa que some antes da gravação.
- **Revisão humana:** o Arthur respondeu "Pode seguir" e aprovou os ajustes. A IA alinhou com o código o exemplo da seção 2 do `plan.md`.
- **Prova:** resumo do `npm run test` ao fim de cada tarefa. O `npm run typecheck` saiu com 0 nas seis.

  ```text
  tarefa 1: ℹ tests 14 · ℹ pass 14 · ℹ fail 0
  tarefa 2: ℹ tests 16 · ℹ pass 16 · ℹ fail 0
  tarefa 3: ℹ tests 24 · ℹ pass 24 · ℹ fail 0
  tarefa 4: ℹ tests 41 · ℹ pass 41 · ℹ fail 0
  tarefa 5: ℹ tests 44 · ℹ pass 44 · ℹ fail 0
  tarefa 6: ℹ tests 58 · ℹ pass 58 · ℹ fail 0
  ```

  A nova tentativa na troca do arquivo (D-8) aparece no tempo de cada teste: 2 esperas de 20 ms, 5 esperas e nenhuma.

  ```text
  ✔ com EPERM duas vezes e depois sucesso, a tarefa fica gravada (66.8373ms)
  ✔ CA-29: com EPERM sempre, o erro é ArmazenamentoIndisponivel, o arquivo antigo fica inteiro e nenhum temporário sobra (169.7267ms)
  ✔ com outro código de erro, a falha vem na primeira chamada, sem nova tentativa (5.6948ms)
  ```

  ```text
  $ grep -rnoE 'DDD-[0-9]{3}: [^.]*' src | sort -t: -k3
  src/domain/tarefa.ts:3:DDD-110: Linguagem ubíqua
  src/domain/tarefa.ts:6:DDD-120: Objeto de valor
  src/domain/tarefa.ts:24:DDD-130: Entidade
  src/domain/erros.ts:3:DDD-140: Erro de domínio
  src/store/repositorio.ts:4:DDD-210: Repositório
  src/store/repositorio.ts:7:DDD-220: Identidade dada pelo repositório
  src/store/repositorio-em-arquivo.ts:15:DDD-230: Implementação trocável
  src/service/tarefas.ts:7:DDD-310: Serviço de aplicação
  src/service/tarefas.spec.ts:8:DDD-610: Teste como especificação
  src/store/repositorio.contrato.ts:6:DDD-620: Teste de contrato
  ```

### 2026-11-28 — `/implementar 001`, fatia 2: API
- **Pedido:** "Pode seguir", depois da revisão da fatia 1.
- **O que a IA fez:** implementou as tarefas 7 a 9. Instalou o axios 1.21.1 como dependência de desenvolvimento, e o `npm` não achou falha de segurança conhecida. Criou a borda HTTP com `node:http`: quatro rotas, a tradução de erro e um log por falha. Criou a montagem em `src/index.ts` e pôs `data/` no `.gitignore`.
- **Onde a IA ajustou o plano:**
  - Duas falhas que só existem no HTTP viraram classes da borda: `JsonInvalido` e `RotaNaoEncontrada`. Assim, todo erro passa pela mesma tradução e gera um log só.
  - O log de uma falha repete na `mensagem` o texto que o cliente recebe. O `content` traz o método, o endereço, o status e o erro.
  - Um `TAREFAS_ARQUIVO` vazio vale como ausente.
  - Nos testes, `mock.method` substitui o `console.warn` e o `console.error`. A saída dos testes fica limpa, e os testes conferem um log por falha.
- **Revisão humana:** o Arthur respondeu "Pode seguir", sem mudanças.
- **Prova:** resumo do `npm run test` ao fim de cada tarefa. O `npm run typecheck` saiu com 0 nas três.

  ```text
  tarefa 7: ℹ tests 72 · ℹ pass 72 · ℹ fail 0
  tarefa 8: ℹ tests 78 · ℹ pass 78 · ℹ fail 0
  tarefa 9: ℹ tests 78 · ℹ pass 78 · ℹ fail 0
  ```

  A API no ar, com `npm run dev` em segundo plano. A leitura não criou o arquivo.

  ```text
  $ curl -i http://localhost:3000/tarefas
  HTTP/1.1 200 OK
  content-type: application/json; charset=utf-8

  []
  data/tarefas.json existe: False
  pasta data existe: False
  {
    mensagem: 'API no ar.',
    content: {
      url: 'http://localhost:3000/tarefas',
      arquivo: 'C:\\...\\notas-api\\data\\tarefas.json'
    }
  }
  $ git check-ignore -v data/tarefas.json
  .gitignore:5:data/	data/tarefas.json
  ```

  A rota DDD chegou a 13 das 14 paradas. Falta a DDD-430, da CLI.

### 2026-11-28 — hook de pré-commit: o filtro sai do `settings.json`
- **O que aconteceu:** na tarefa 11, um teste ficou vermelho, e o hook bloqueou um comando de teste da IA que não tinha `git commit`. Com os testes verdes, esse disparo passava em silêncio.
- **Como a IA achou a causa:** com o teste vermelho, cada disparo do hook bloqueia o comando, e isso torna o disparo visível. A IA rodou sete sondas inofensivas.
  - `sed`, `grep` com pipe, variável num redirecionamento, `$?` e `cd` com `&&`, cada um sozinho: o hook não disparou.
  - A forma exata do comando original, com 12 partes e `2>&1`, só com `echo`: o hook disparou.
  - Conclusão: o filtro `"if": "Bash(git commit *)"` também dispara num comando longo que o Claude Code não consegue analisar.
- **Correção:**
  - O `.claude/settings.json` ficou com uma entrada só, `Bash|PowerShell`, sem `if`.
  - O script lê o comando no JSON de entrada. Ele só confere quando acha `git` e depois `commit` no mesmo trecho do comando, e por isso também pega `git -C <pasta> commit`.
  - O `statusMessage` saiu, porque o hook agora roda antes de todo comando.
  - O custo é de cerca de 100 ms por comando. No PowerShell, `node -e 0` levou 78 a 115 ms, e o hook com um comando sem commit levou 95 a 119 ms.
- **Revisão humana:** o Arthur respondeu "Pode seguir até o final e fazer o commit inaugural", sem mudanças.
- **Prova:** o teste mandou ao script cinco entradas pelo stdin.

  ```text
  [comando-longo] saida=0 passos_conferidos=0
  [status-e-echo] saida=0 passos_conferidos=0
  [json-quebrado] saida=0 passos_conferidos=0
  [git-commit] saida=0 passos_conferidos=2
  [git-C-commit] saida=0 passos_conferidos=2
  ```

  Na sessão, com um teste que falha de propósito, o comando longo rodou sem bloqueio. O hook bloqueou o `git commit --dry-run` no Bash e no PowerShell, e também o `git -C <pasta> commit --dry-run`. Sem o teste falho, o hook liberou o `git commit --dry-run`. Nenhum commit foi criado.

### 2026-11-28 — `/implementar 001`, fatia 3: CLI
- **Pedido:** "Pode seguir", depois da revisão da fatia 2.
- **O que a IA fez:** implementou as tarefas 10 e 11 em `src/cli.ts`. A CLI tem os comandos criar, listar, concluir e remover, a lista de comandos, a saída de erro e os códigos de saída. Ela também deixa um log quando o arquivo está inacessível. Os testes rodam a CLI num processo de verdade, com o `rodarCli()`.
- **Onde a IA ajustou o plano:**
  - Um comando desconhecido mostra `Erro: O comando "apagar" não existe.` antes da lista de comandos, porque a RF-20 pede o motivo. Sem comando, a CLI mostra só a lista.
  - O plano não dava o texto para argumento a mais. Ficou `Erro: O comando concluir aceita só um argumento.`.
  - Um erro inesperado mostra `Erro: Erro interno.` e deixa um log, como na API.
  - O Ctrl+C na pergunta vale como "não". Um script descartável, com um terminal simulado, provou que o Ctrl+C fecha o leitor, e o mesmo sinal da R-3 cancela a pergunta.
  - Com a entrada fechada sem resposta, a saída tem `\r\n` antes de "Nada mudou.". É o readline que pula a linha quando cancela a pergunta, e o teste espera essa saída.
- **Revisão humana:** o Arthur respondeu "Pode seguir até o final e fazer o commit inaugural", sem mudanças.
- **Prova:** resumo do `npm run test` ao fim de cada tarefa. O `npm run typecheck` saiu com 0 nas duas.

  ```text
  tarefa 10: ℹ tests 91 · ℹ pass 91 · ℹ fail 0
  tarefa 11: ℹ tests 94 · ℹ pass 94 · ℹ fail 0
  ```

  ```text
  $ node readline-ctrl-c.mjs
  {"terminal":true,"resposta":"cancelada (AbortError)"}
  saida=0
  ```

  A rota DDD ficou completa: 14 paradas, em ordem e sem repetição. A última é `src/cli.ts:43:DDD-430: Duas bordas, um domínio`.

### 2026-11-28 — `/implementar 001`, fatia 4: os dois canais e a conferência final
- **Pedido:** "Pode seguir até o final e fazer o commit inaugural".
- **O que a IA fez:**
  - Tarefa 12: cinco testes novos em `src/cli.spec.ts`. A API roda no processo do teste, e a CLI roda num processo filho. Os dois canais só se encontram no arquivo temporário. Nenhum código de produção mudou.
  - Tarefa 13: a IA conferiu a rota DDD, os critérios de aceite nos nomes dos testes e o uso real. Ela não achou lacuna, e nenhum código mudou.
- **Onde a IA ajustou o plano:**
  - No teste do CA-27, a API lê o arquivo antes da gravação da CLI. Assim, o teste falha se a API guardar uma cópia na memória.
  - No teste do CA-25, o primeiro servidor fecha, e um servidor novo sobe sobre o mesmo arquivo. O teste cobre os dois casos do critério: a CLI termina e a API reinicia.
  - O CA-22 aparece só no nome do grupo `CLI, sem a API no ar (CA-22)`, e não no nome de um teste. Todos os testes desse grupo rodam a CLI sem a API.
  - O uso real usou o arquivo padrão, `data/tarefas.json`, sem `TAREFAS_ARQUIVO`. Assim, ele prova que a API e a CLI acham o mesmo arquivo sem configuração.
- **Commit inaugural:** a pedido do Arthur, as 13 tarefas entram num commit só, o primeiro do repositório. O `tasks.md` previa um commit por tarefa e agora registra essa decisão. O hook de pré-commit roda o typecheck e os testes antes do commit. O identificador do commit não está aqui, porque este diário entra no próprio commit.
- **Revisão humana:** o Arthur pediu para seguir sem parar. A revisão desta fatia acontece depois do commit.
- **Prova:** resumo do `npm run test` ao fim de cada tarefa. O `npm run typecheck` saiu com 0 nas duas.

  ```text
  tarefa 12: ℹ tests 99 · ℹ pass 99 · ℹ fail 0
  tarefa 13: ℹ tests 99 · ℹ pass 99 · ℹ fail 0
  ```

  Os testes novos da tarefa 12:

  ```text
  ✔ CA-21: a tarefa criada por um canal aparece na listagem seguinte do outro
  ✔ CA-21: a tarefa concluída por um canal aparece concluída na listagem seguinte do outro
  ✔ CA-21: a tarefa removida por um canal some da listagem seguinte do outro
  ✔ CA-25: depois que a CLI termina e a API reinicia, um servidor novo sobre o mesmo arquivo lista as mesmas tarefas
  ✔ CA-27: a CLI cria uma tarefa com a API no ar, depois a API cria outra, e as duas ficam
  ```

  A rota DDD completa. Sem commit, o `git grep` só vê os arquivos com `--untracked`.

  ```text
  $ git grep --untracked -n -E -o "DDD-[0-9]{3}: [^.]*" -- src | sort -t: -k3
  src/domain/tarefa.ts:3:DDD-110: Linguagem ubíqua
  src/domain/tarefa.ts:6:DDD-120: Objeto de valor
  src/domain/tarefa.ts:24:DDD-130: Entidade
  src/domain/erros.ts:3:DDD-140: Erro de domínio
  src/store/repositorio.ts:4:DDD-210: Repositório
  src/store/repositorio.ts:7:DDD-220: Identidade dada pelo repositório
  src/store/repositorio-em-arquivo.ts:15:DDD-230: Implementação trocável
  src/service/tarefas.ts:7:DDD-310: Serviço de aplicação
  src/controllers/tarefas.ts:44:DDD-410: Validação na fronteira
  src/controllers/tarefas.ts:84:DDD-420: Tradução de erro na borda
  src/cli.ts:43:DDD-430: Duas bordas, um domínio
  src/index.ts:5:DDD-510: Montagem
  src/service/tarefas.spec.ts:8:DDD-610: Teste como especificação
  src/store/repositorio.contrato.ts:6:DDD-620: Teste de contrato
  ```

  Os critérios nos nomes dos testes e dos grupos vão do CA-1 ao CA-30, menos o CA-28. A tarefa 9 prova o CA-28 com o `git check-ignore`.

  O uso real, com `npm run dev` em segundo plano. A resposta `s` veio por um pipe, porque a IA não usa o teclado. As linhas de cabeçalho do `npm` saíram do trecho, e os dois comandos da CLI saíram com 0.

  ```text
  $ npm run dev
  {
    mensagem: 'API no ar.',
    content: {
      url: 'http://localhost:3000/tarefas',
      arquivo: 'C:\\...\\notas-api\\data\\tarefas.json'
    }
  }
  $ npm run cli -- criar Comprar pão
  Criada: #1 [aberta] Comprar pão
  $ curl http://localhost:3000/tarefas
  [{"id":1,"titulo":"Comprar pão","situacao":"open"}]
  $ printf 's\n' | npm run cli -- remover 1
  Remover #1 "Comprar pão"? (s/N) Removida: #1 Comprar pão
  $ curl http://localhost:3000/tarefas
  []
  $ cat data/tarefas.json
  {
    "proximoId": 2,
    "tarefas": []
  }
  ```

  Depois, a IA encerrou a árvore de processos da API com `taskkill /T /F`, e a porta 3000 ficou livre. Ela também apagou a pasta `data/`, que o uso real criou.

### 2026-11-28 — `/especificar`: README profissional (spec 002)
- **Pedido:** `/especificar Readme profissional: Quero um readme bonito e bem profissional, com aquelas imagens e tags, como executar o projeto e etc...`.
- **O que a IA fez:** leu a constituição, a spec 001, o `package.json` e a raiz do repositório. Fez 4 perguntas e escreveu a primeira versão de `specs/002-readme-profissional/spec.md`, com 3 questões em aberto. Na revisão, aplicou as três respostas. A versão final tem 8 termos, 8 histórias de usuário, 20 requisitos e 19 critérios de aceite em EARS. Ela tem 3 itens fora do escopo e nenhuma questão em aberto.
- **Onde a IA questionou o pedido:**
  - "tags" foi lido como selos (em inglês, *badges*), sem pergunta.
  - Um selo de "testes passando" pede integração contínua, e o repositório não tem. A spec só aceita selos com fatos que os arquivos do repositório confirmam.
  - A constituição pede o Node 22, mas as provas da spec 001 rodaram no Node 24.14.1. O README promete uma versão mínima, e o CA-6 pede prova nela.
  - O log de início da API mostra o caminho completo do arquivo de tarefas, com a pasta pessoal. A gravação do terminal não pode mostrar esse caminho (CA-17).
- **Decisões do Arthur antes da escrita:**
  - Idioma: português. Igual à recomendação da IA.
  - Imagens: capa, diagrama das camadas e gravação do terminal.
  - Seções: só as básicas. Para as quatro seções extras que a IA ofereceu, a resposta foi "nenhum desses.".
  - Licença: MIT. A IA não recomendou nenhuma licença.
- **Revisão humana:** o Arthur respondeu às três questões.
  - "Ja tem sim, é o meu pessoal, pesquise." Depois do commit inaugural, o Arthur criou o repositório público e fez o push. A IA achou o repositório com o `gh`, na conta pessoal `arthurbarbero`.
  - "A minha conta do github." O titular da licença MIT é a conta `arthurbarbero`. A IA tinha sugerido o nome do autor dos commits.
  - "Pode citar o linkedin." O perfil do GitHub não tem esse link. A IA achou `linkedin.com/in/arthur-barbero` na memória que o Claude guarda de outro projeto pessoal do Arthur. A resposta não deu o nome, e a spec usa o nome do perfil do GitHub.
  - O termo "Remoto" saiu da tabela, porque a spec não usa mais a palavra.
- **Efeito na estrutura:** nenhum. A pasta `specs/002-readme-profissional/` segue o padrão da 001.
- **Prova:** a mesma conferência da spec 001, com 20 requisitos.

  ```text
  HU: 8
  RF: 20
  CA: 19
  CA sem "Quando": 0
  RF sem CA: (fim)
  Frases com mais de 25 palavras: 0
  ```

  O `gh repo view` mostrou o repositório público, criado em 2026-11-28 às 15:41 UTC. O `main` de lá é o commit inaugural da máquina:

  ```text
  $ git ls-remote https://github.com/arthurbarbero/notas-api.git
  1499882b41f1f83194feebb43610ed42787987cc	HEAD
  1499882b41f1f83194feebb43610ed42787987cc	refs/heads/main
  ```

### 2026-11-28 — `/planejar`: plano da spec 002
- **Pedido:** `/planejar 002`.
- **O que a IA fez:** leu a spec 002, a constituição e o plano da 001. Conferiu no código as rotas, a lista de comandos, a porta, a variável do arquivo e os imports. Um agente leu a documentação do GitHub, do Mermaid, do VHS e do shields.io. A primeira versão de `specs/002-readme-profissional/plan.md` tinha 18 decisões, com Docker, gravação pelo VHS, teste automático do README e prova no Node 22 num contêiner.
- **Onde a IA apontou problemas:**
  - A documentação do GitHub não diz se a troca da capa segue o tema do GitHub ou o do sistema. Por isso, cada capa tem fundo opaco e fica legível nos dois temas.
  - O hook de pré-commit roda o npm em `CLAUDE_PROJECT_DIR`. Um commit num worktree, feito desta sessão, seria conferido contra a pasta principal.
  - Gerador de imagem costuma errar letra e acento. O prompt da capa pede os textos exatos, e o Arthur confere a grafia.
- **Revisão humana** (o humano corta o tamanho do plano, boa cena para o vídeo):
  - Docker e gravação: "não, pra que tu quer isso? eu não pedi pra tu gravar nada ainda. É só um readme po". A IA passou a mandar o prompt das imagens, e o Arthur faz as imagens por fora.
  - Teste do README: "Não quero teste em README não". O plano ficou sem teste novo.
  - Aprovados: `engines` e `license` no `package.json`, o `LICENSE` em inglês e a direção da capa. Para o worktree, a resposta foi "Worktree sempre".
  - A versão final tem 13 decisões e 7 riscos. A gravação voltou a usar "Comprar pão", porque quem digita é o Arthur.
  - As capas: o Arthur gerou as duas no Gemini, com o prompt do plano. A IA conferiu os dois textos, o tamanho e o contraste, e todos estavam certos. Ela achou cantos brancos fora da borda arredondada. Na capa escura, esses cantos aparecem no tema escuro do GitHub, e o `/implementar` os pinta com a cor da página.
- **Prova:** os imports de `src/`, que dão as sete setas do diagrama:

  ```text
  src/controllers/tarefas.ts ->../domain/erros.js ../domain/tarefa.js ../service/tarefas.js
  src/cli.ts ->./domain/erros.js ./domain/tarefa.js ./service/tarefas.js ./store/repositorio-em-arquivo.js
  src/service/tarefas.ts ->../domain/erros.js ../domain/tarefa.js ../store/repositorio.js
  src/store/repositorio.ts ->../domain/tarefa.js
  ```

  As versões de Node que as dependências pedem:

  ```text
  typescript 7.0.2 engines= {"node":">=16.20.0"} optional= 20
  tsx 4.23.15 engines= {"node":">=18.0.0"} optional= 1
  zod 4.6.7 engines= null optional= 0
  axios 1.21.1 engines= null optional= 0
  esbuild 0.28.2 engines= {"node":">=18"} optional= 26
  ```

  As capas, lidas pixel a pixel. O contraste usa a fórmula do WCAG 2, e o mínimo para texto é 4,5:1:

  ```text
  escura 3168x1344 | cantos: #FFFFFD #FFFFFF #FDFFFE #FDFDFD | fundo: #1D2027 | titulo: #F7FAFF contraste 15.58:1 | frase: #99A0A8 contraste 6.17:1
  clara 3168x1344 | cantos: #FEFFFF #FFFFFF #FDFFFE #FCFCFA | fundo: #F2F5FA | titulo: #10131A contraste 17:1 | frase: #292E32 contraste 12.55:1
  ```

### 2026-11-28 — `/tarefas`: tarefas da spec 002
- **Pedido:** `/tarefas 002`.
- **O que a IA fez:** leu a spec e o plano da 002 e escreveu `specs/002-readme-profissional/tasks.md`, com 6 tarefas: worktree e documentos, licença e `package.json`, capas, README, diário e PR, e gravação. Cada tarefa cita os critérios que prova, e os 19 aparecem em pelo menos uma.
- **Pontos de atenção nas tarefas:**
  - O hook confere a pasta da sessão, e não o worktree. Por isso, cada tarefa roda o typecheck e os testes no próprio worktree, antes do commit.
  - O diário da pasta principal tem episódios de outras frentes. O primeiro commit da branch leva só os da 002.
  - O texto da MIT vem do `gh api licenses/mit`, com o ano e o titular trocados.
  - Depois do merge, o `git pull` na pasta principal para por causa das mudanças sem commit. O Arthur decide como limpar.
  - A gravação depende do GIF do Arthur e pode entrar depois do PR.
- **Revisão humana:**
  - Node: "Muda para a 22.13 então se for necessário." O pedido veio de outra frente do projeto, que usa o `stripTypeScriptTypes` do Node. A função entrou no Node 22.13 (`@types/node/module.d.ts:317`).
  - Outra sessão do Claude, em paralelo, trocou o Node 22 por 22.13 no plano e nas tarefas 2 e 4.
  - O Arthur seguiu para o `/implementar 002` e reforçou o commit por tarefa: "quero que cada commit seja feito a cada task hein".
- **Prova:** a conferência das tarefas.

  ```text
  Tarefas: 6
  Status: 1. ⬜ 2. ⬜ 3. ⬜ 4. ⬜ 5. ⬜ 6. ⬜
  CA sem tarefa: (fim)
  Frases com mais de 25 palavras: 0
  ```

### 2026-11-28 — `/implementar 002`: licença, capas e README
- **Pedido:** `/implementar 002 - quero que cada commit seja feito a cada task hein`.
- **O que a IA fez:** implementou as tarefas 1 a 5 no worktree `notas-api-readme-profissional`, na branch `docs/readme-profissional`. Cada tarefa tem o seu commit.
  - Tarefa 1: criou o worktree a partir de `origin/main` e levou para a branch a spec, o plano, as tarefas e os episódios da 002.
  - Tarefa 2: criou o `LICENSE` com o texto oficial da MIT e pôs `license` e `engines` no `package.json`.
  - Tarefa 3: copiou as duas capas para `docs/readme/`. Na capa escura, um script do PowerShell pintou os quatro cantos com `#0D1117`.
  - Tarefa 4: escreveu o `README.md`, com capa, selos, descrição, ferramentas, instalação, execução, testes, estrutura, licença e autoria.
  - Tarefa 5: este episódio, o push da branch e o PR #2. O último commit fecha a tarefa 5 e tira a gravação da spec, do plano e das tarefas. O merge do PR #2 fecha a spec 002.
- **Onde a IA ajustou o plano:**
  - `TAREFAS_ARQUIVO`: o plano punha a variável na mesma linha do `npm run dev`. O README manda definir a variável em cada terminal, porque a API e a CLI rodam em terminais separados.
  - PowerShell: o exemplo usa `$env:TEMP`, e não `C:\temp`. A pasta temporária existe em todo Windows, e o projeto criaria `C:\temp` na raiz do disco.
  - A primeira frase do README também explica a sigla API, como já explicava a CLI (CA-18).
  - R-6: o plano previa uma sessão nova, aberta no worktree. A mesma sessão seguiu, e cada tarefa rodou o typecheck e os testes no worktree, antes do commit.
  - Capa escura: a edição deixaria inválida a assinatura do manifesto C2PA do Google (credencial de conteúdo). Por isso, o manifesto saiu da capa escura. A capa clara mantém o dela.
- **Revisão humana:**
  - O pedido já trazia a regra de um commit por tarefa, e cada tarefa tem o seu.
  - Depois da tarefa 4, a IA parou para pedir o aval do push, como dizia o plano (D-13). O Arthur respondeu: "Não entendi, nao é para voce parar, implemente todas as tasks".
  - Com o PR aberto, a IA deixou a tarefa 5 em andamento até o merge e a tarefa 6 à espera do GIF. O Arthur corrigiu: "o PR fecha a tarefa toda, se ainda tem tópicos a serem feitos então não está terminado".
  - Sobre a gravação: "Não vou fazer o 6, pode deixar sem fazer". A gravação saiu do escopo (HU-2, RF-5, CA-4 e CA-5).
  - O Arthur aprovou o PR (CA-1, CA-2, CA-18, CA-19) e pediu o merge.
- **Prova:** o typecheck saiu com 0 nas cinco tarefas. O resumo do `npm test`, rodado no worktree antes de cada commit:

  ```text
  tarefa 1: ℹ tests 99 · ℹ pass 99 · ℹ fail 0
  tarefa 2: ℹ tests 99 · ℹ pass 99 · ℹ fail 0
  tarefa 3: ℹ tests 99 · ℹ pass 99 · ℹ fail 0
  tarefa 4: ℹ tests 99 · ℹ pass 99 · ℹ fail 0
  tarefa 5: ℹ tests 99 · ℹ pass 99 · ℹ fail 0
  ```

  Os commits das tarefas 1 a 4. O da tarefa 5 é o que traz este episódio.

  ```text
  $ git log --oneline origin/main..HEAD
  66757c0 docs: README do projeto
  395ece2 docs: capas do README
  1031558 chore: licença MIT e versão mínima do Node
  127714f docs: spec, plano e tarefas do README (spec 002)
  ```

  A conferência do README, por um script na pasta temporária da sessão, fora do repositório. Trechos da saída:

  ```text
  --- CA-3: selos e fontes ---
  selo: Node.js = 22.13+ (cor 5FA04E)
  selo: TypeScript = 7 (cor 3178C6)
  selo: zod = 4 (cor 3E67B1)
  selo: testes = node:test (cor 5FA04E)
  selo: licença = MIT (cor yellow)
  selos dinâmicos: 0
  --- CA-9: bloco de uso contra a saída da CLI ---
  igual: true
  --- CA-13 e CA-14: caminhos relativos ---
  docs/readme/capa-escura.jpg: existe
  docs/readme/capa-clara.jpg: existe
  LICENSE: existe
  specs/001-gerenciamento-de-tarefas/plan.md#3-contratos: existe, âncora #3-contratos existe
  --- CA-16: texto alternativo e diagrama ---
  imagens: 6 | sem alt: 0
  --- CA-17: dados pessoais ---
  e-mails: []
  caminhos pessoais: []
  --- CA-18: frases com mais de 25 palavras, fora de código ---
  frases: 60 | longas: nenhuma
  --- CA-19: autoria ---
  links do LinkedIn: [ 'https://www.linkedin.com/in/arthur-barbero' ]
  ```

  As oito entradas da árvore de pastas aparecem no README e existem no repositório (CA-13). As outras provas rodaram nas tarefas 2 a 4:
  - CA-6: num clone novo do GitHub, numa pasta temporária, com os commits da branch, o `npm ci` saiu com 0 e sem aviso. Com `npm run dev`, `GET /tarefas` respondeu 200 e `[]`, no Node 24.14.1. O Node 22.13 fica sem prova (R-3).
  - CA-7: a tabela de rotas bate com `src/controllers/tarefas.ts:50-81`.
  - CA-10: no Git Bash e no PowerShell, com o exemplo do README, a CLI criou a tarefa #1 no arquivo novo. Depois, `GET /tarefas` mostrou a mesma tarefa.
  - CA-12: as sete setas do diagrama são imports de `src/`, e o domínio não importa nenhuma outra camada.
  - CA-15: o `LICENSE` difere do texto do `gh api licenses/mit` só na linha `Copyright (c) 2026 arthurbarbero`.
  - R-4: os cinco selos responderam 200 no shields.io, e o ícone do zod existe.
  - Capa escura: as quatro quinas ficaram com `#0D1017`, a um nível de `#0D1117` por causa da compressão. Nas caixas de 120 px dos cantos, o brilho máximo caiu de 255 para 59 a 62. Fora dos cantos, a diferença média para a original é de 0,68 por canal (CA-2).

### 2026-11-28 — `/especificar`: página de teste da API (spec 003)
- **Pedido:** `/especificar` de uma página simples e bem estilizada para testar a API de forma interativa. O visual segue o site de uma empresa, com azul bebê neon no lugar do rosa. O nome da empresa não pode aparecer no repositório. O topo da spec guarda o texto do pedido, com o nome trocado por colchetes.
- **O que a IA fez:** leu a constituição, as specs 001 e 002, as rotas em `src/controllers/tarefas.ts` e o serviço. Abriu o site de referência no navegador e tirou a identidade dos estilos calculados: fontes, cores, cantos e sombras. Fez 4 perguntas e escreveu `specs/003-pagina-de-teste-da-api/spec.md`. A spec tem 12 termos, 10 histórias de usuário, 27 requisitos e 35 critérios de aceite em EARS. Ela tem 9 itens fora do escopo e nenhuma pergunta que impeça o `/planejar`.
- **Onde a IA questionou o pedido:**
  - A API não manda liberação de CORS, e hoje `GET /` responde 404. Uma página aberta direto do disco não lê as respostas da API.
  - Azul bebê sobre branco tem contraste de 1,71:1, e o mínimo para texto é 4,5:1. Sobre o cinza escuro da referência, o contraste é de 9,25:1.
  - Se a página conferir o título antes de enviar, a regra fica em dois lugares, e o erro 400 da API some da página.
  - "Testar a API" cabia em três formatos: tela de tarefas, console de rotas ou os dois juntos.
- **Decisões do Arthur antes da escrita** (as quatro iguais à recomendação da IA):
  - Tela de tarefas, painel de pedidos e campos livres para ver os erros da API.
  - A API entrega a página em `http://localhost:3000/`, sem liberação de CORS.
  - Fundo escuro.
  - A página não confere dado, e a API decide.
- **Inferências da IA, abertas na revisão:** confirmação antes de remover (princípio 8), filtro nos campos livres, página sem internet, largura mínima de 680 px e acessibilidade.
- **O nome da empresa fora do repositório:** o navegador da IA gravou duas capturas de tela na raiz do repositório e registros na pasta `.playwright-mcp/`. A IA apagou as capturas e a pasta antes de escrever a spec. O nome também ficou fora deste diário.
- **Revisão humana:** o Arthur seguiu para o `/planejar` sem mudar a spec. O plano trata as inferências como aceitas e as lista para confirmação (ponto 8 do plano).
- **Prova:** a mesma conferência das specs 001 e 002, mais a busca pelo nome da empresa, sem diferenciar maiúscula de minúscula.

  ```text
  HU: 10
  RF: 27
  CA: 35
  CA sem "Quando": 0
  RF sem CA: nenhum
  Termos: 12
  Fora do escopo: 9
  Frases com mais de 25 palavras: 0
  --- busca pelo nome da empresa (sem diferenciar maiúscula) ---
  arquivos: nenhuma ocorrência
  mensagens de commit com o nome: 0
  ```

  O contraste veio da fórmula do WCAG 2, com `#89CFF0`, um azul bebê comum:

  ```text
  1.71:1  azul bebê sobre branco (#89CFF0 / #FFFFFF)
  9.25:1  azul bebê sobre o cinza escuro da referência (#89CFF0 / #222225)
  4.28:1  rosa da referência sobre branco (#E71D85 / #FFFFFF)
  ```

### 2026-11-28 — `/planejar`: plano da spec 003
- **Pedido:** `/planejar 003`.
- **O que a IA fez:** leu a spec 003, a constituição, o plano da 001 e a borda HTTP. Testou com scripts descartáveis, fora do repositório, a função do Node que apaga tipos, o DOM no typecheck, as travas do `tsconfig.json`, o peso e a licença das fontes e o contraste das cores. Gerou uma página de amostras com 3 tons de azul e 2 forças de brilho e a conferiu no navegador. Fez 4 perguntas e escreveu `specs/003-pagina-de-teste-da-api/plan.md`, com 24 decisões, 10 riscos e a parada DDD-440, "Linguagem publicada".
- **Onde a IA questionou o pedido:**
  - O navegador só executa JavaScript, e a constituição pede TypeScript estrito. O TypeScript 7 não tem API estável para traduzir código, e o esbuild só existe como dependência do tsx.
  - A função do Node que apaga tipos, `stripTypeScriptTypes`, é experimental e pede o Node 22.13. O plano da 002 promete o Node 22.
  - Sem a trava `verbatimModuleSyntax`, um import de tipo sem `type` passa no typecheck e quebra só no navegador.
  - O vermelho de erro da referência dá 3,62:1 no cartão e reprova no contraste.
  - A ligação com o DOM não roda no `node:test` sem uma biblioteca de DOM, e essa biblioteca mudaria a stack obrigatória.
- **Decisões do Arthur:**
  - Tom: no diálogo, o B, que a IA recomendou; depois, numa mensagem, "Pode ser o A". O plano usa o A, `#89CFF0`.
  - Brilho forte no botão principal, no foco e no filtro ativo, com o título no médio. Igual à recomendação.
  - A API apaga os tipos com `stripTypeScriptTypes`. Igual à recomendação.
  - Fontes no repositório, com a licença SIL OFL 1.1. Igual à recomendação.
- **O nome da empresa fora do repositório:** o navegador da IA gravou de novo uma captura na raiz e registros em `.playwright-mcp/`. A IA apagou os dois, e o plano lembra o cuidado para o `/implementar` (R-6).
- **Revisão humana:** o Arthur respondeu aos quatro pontos abertos.
  - `CLAUDE.md`: "OK". A mudança entra junto com a pasta `src/pagina/`, no `/implementar`.
  - Ligação com o DOM: "Vai ficar sem teste mesmo."
  - Aviso experimental: "Pode esconder o risco." Os scripts `dev` e `test` ganham `--disable-warning=ExperimentalWarning`. A IA tinha recomendado deixar o aviso visível.
  - Node: "Muda para a 22.13 então se for necessário." A IA trocou para 22.13 o plano e as tarefas da 002 e avisou a sessão da 002 por mensagem.
  - A prova de que o `node --test` também esconde o aviso, com um teste descartável:

    ```text
    $ node --import tsx --test aviso.spec.ts
    (node:28524) ExperimentalWarning: stripTypeScriptTypes is an experimental feature and might change at any time
    ℹ tests 1 · ℹ pass 1 · ℹ fail 0
    $ node --disable-warning=ExperimentalWarning --import tsx --test aviso.spec.ts
    ℹ tests 1 · ℹ pass 1 · ℹ fail 0
    ```
- **Prova** (scripts na pasta temporária da sessão, não guardados):

  ```text
  $ node apagar-tipos.mjs
  versao=v24.14.1 tipo=function
  type Pedido virou espaco: sim
  enum: recusado (ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX)
  (node:5824) ExperimentalWarning: stripTypeScriptTypes is an experimental feature and might change at any time
  $ node provas-do-plano.mjs
  primeira chamada: 43.1 ms
  segunda chamada, 241 linhas: 4.4 ms
  import de tipo sem "type": SyntaxError: The requested module './cliente.js' does not provide an export named 'Registro'
  node --check pagina.js: saida=0
  node --check com erro de sintaxe: saida=1
  $ node node_modules/typescript/bin/tsc --noEmit -p . --verbatimModuleSyntax --erasableSyntaxOnly
  saida=0
  ```

  Conferência do plano por script: `seções: 1 2 3 4 5 6 7`, `decisões: 24`, `riscos: 10`, `CA sem teste: nenhum` e `frases com mais de 25 palavras: 0`. A busca pelo nome da empresa não achou nada no repositório.

### 2026-11-28 — `/tarefas`: tarefas da spec 003
- **Pedido:** `/tarefas 003`.
- **O que a IA fez:** leu a spec, o plano, as tarefas da 001 e a decisão de worktree da 002. Conferiu que o `.claude/`, o `CLAUDE.md` e o diário estão no `main`, e por isso uma sessão aberta no worktree tem o hook e as skills. Criou `specs/003-pagina-de-teste-da-api/tasks.md` com 11 tarefas, todas ⬜. Cada tarefa tem arquivos, critério de pronto, dependências e título de commit.
- **Onde a IA ajustou a ordem do plano:**
  - A tarefa 1 cria o worktree e a branch `feat/pagina-de-teste`, como na 002. Da tarefa 2 em diante, o `/implementar 003` roda numa sessão aberta no worktree, para o hook de pré-commit conferir o código certo.
  - O HTML entra junto com a entrega pela API, na tarefa 8, porque é o teste da entrega que confere o HTML.
  - O `/pagina.js` só entra na lista de caminhos na tarefa 9, junto com o `pagina.ts`. Antes disso, esse caminho daria erro 500.
  - A mudança no `CLAUDE.md` entra na tarefa 10, quando a página já funciona.
  - A tarefa 11 lembra o rebase se a 002 entrar antes no `main`: as duas frentes mexem no `package.json` e no diário.
- **Revisão humana:** o Arthur seguiu para o `/implementar 003` sem mudar as tarefas e reforçou: "quero que cada commit seja feito a cada task".
- **Prova:**

  ```text
  $ node conferir-tarefas.mjs tasks.md plan.md
  legenda logo depois do título: true
  tarefas: 11 | numeração 1..n: true
  todas nascem ⬜: true
  tarefa sem pronto, dependência ou commit: nenhuma
  dependência para a frente: nenhuma
  CA sem tarefa: nenhum
  paradas DDD: 440 nas tarefas, 440 no plano, iguais: true
  frases com mais de 25 palavras: 0
  ```

### 2026-11-28 — `/implementar 003`: página de teste da API
- **Pedido:** "/implementar 003 - quero que cada commit seja feito a cada task hein". Depois da tarefa 1, a IA sugeriu uma sessão nova no worktree, e o Arthur respondeu: "Mas é pra continuar aqui mesmo, pode fazer todas tarefas".
- **O que a IA fez:** as 11 tarefas, uma por commit, na branch `feat/pagina-de-teste`.
  - Tarefas 2 e 3: as travas do `tsconfig.json` e o contrato da API, em `cliente.ts`, com a parada DDD-440.
  - Tarefas 4 e 5: o estado e as ações, em `executar()`, e o desenho em HTML escapado, em `desenhar()`.
  - Tarefas 6 e 7: as fontes com a licença OFL e o `estilo.css`, com o contraste conferido por teste.
  - Tarefas 8 e 9: o `index.html`, a entrega pela API com a lista fixa de caminhos e a ligação com o navegador, em `pagina.ts`.
  - Tarefa 10: o endereço da página no log de subida e as duas linhas do `CLAUDE.md`.
  - Antes de cada commit, o typecheck e os testes rodaram no worktree, porque o hook de pré-commit desta sessão confere a pasta principal.
- **Teste de mutação:** em cada tarefa com lógica, a IA estragou o código de propósito numa cópia descartável, uma mudança por vez. As 74 mudanças de comportamento fizeram algum teste falhar. Uma mutação que não mudava nada, o `trim()` de um texto JSON, ficou de fora da conta.
- **Onde a IA ajustou o plano:**
  - O `listar` só troca o filtro junto com a lista. A tabela de ações dizia que o filtro sempre mudava, e a lista antiga ficaria sob o filtro novo quando a API não responde (D-13). O plano registra o ajuste.
  - A sessão da 002 avisou que a branch dela põe o `engines` no fim do `package.json`. A IA moveu o bloco para o mesmo lugar, com o mesmo texto, no commit da tarefa 2, que ainda não tinha sido enviado.
  - A amostra aprovada no plano somava um `filter` sem efeito ao brilho do título. Lado a lado, as duas versões saíram iguais, e o CSS ficou só com o `text-shadow`.
  - Cinco dos seis pontos da decoração e a órbita ficavam atrás dos cartões, que são opacos. Na tarefa 9, eles foram para o vão entre as colunas e para a faixa de baixo.
  - O Esc do diálogo vira desistência pelo evento `close`. Cancelar o evento `cancel` deixaria o navegador forçar o fechamento com o estado ainda pedindo confirmação.
  - O original da licença da Roboto Flex usa CRLF, e o git guarda LF. A mensagem do commit da tarefa 6 diz isso.
- **Revisão humana:** o Arthur pediu um commit por tarefa e todas as tarefas nesta sessão. A revisão desta fase acontece no PR.
- **Prova:** resumo do `npm test` ao fim de cada tarefa. O `npm run typecheck` saiu com 0 em todas.

  ```text
  tarefa 1:  ℹ tests 99  · ℹ pass 99  · ℹ fail 0
  tarefa 2:  ℹ tests 99  · ℹ pass 99  · ℹ fail 0
  tarefa 3:  ℹ tests 107 · ℹ pass 107 · ℹ fail 0
  tarefa 4:  ℹ tests 125 · ℹ pass 125 · ℹ fail 0
  tarefa 5:  ℹ tests 135 · ℹ pass 135 · ℹ fail 0
  tarefa 6:  ℹ tests 135 · ℹ pass 135 · ℹ fail 0
  tarefa 7:  ℹ tests 140 · ℹ pass 140 · ℹ fail 0
  tarefa 8:  ℹ tests 147 · ℹ pass 147 · ℹ fail 0
  tarefa 9:  ℹ tests 148 · ℹ pass 148 · ℹ fail 0
  tarefa 10: ℹ tests 148 · ℹ pass 148 · ℹ fail 0
  ```

  A rota DDD, agora com 15 paradas:

  ```text
  $ git grep -n -E -o "DDD-[0-9]{3}: [^.]*" -- src | sort -t: -k3
  src/domain/tarefa.ts:3:DDD-110: Linguagem ubíqua
  src/domain/tarefa.ts:6:DDD-120: Objeto de valor
  src/domain/tarefa.ts:24:DDD-130: Entidade
  src/domain/erros.ts:3:DDD-140: Erro de domínio
  src/store/repositorio.ts:4:DDD-210: Repositório
  src/store/repositorio.ts:7:DDD-220: Identidade dada pelo repositório
  src/store/repositorio-em-arquivo.ts:15:DDD-230: Implementação trocável
  src/service/tarefas.ts:7:DDD-310: Serviço de aplicação
  src/controllers/tarefas.ts:45:DDD-410: Validação na fronteira
  src/controllers/tarefas.ts:87:DDD-420: Tradução de erro na borda
  src/cli.ts:43:DDD-430: Duas bordas, um domínio
  src/pagina/cliente.ts:1:DDD-440: Linguagem publicada
  src/index.ts:5:DDD-510: Montagem
  src/service/tarefas.spec.ts:8:DDD-610: Teste como especificação
  src/store/repositorio.contrato.ts:6:DDD-620: Teste de contrato
  ```

  Os 49 testes `003/` citam CA-1, CA-3 a CA-26, CA-29, CA-31, CA-33 e CA-34. O CA-2 e o CA-30 são comandos. No CA-2, o `git diff --stat origin/main -- src/controllers/tarefas.spec.ts` saiu vazio. No CA-30, a busca pelo nome da empresa não achou nada nos arquivos nem nas mensagens de commit. CA-27, CA-28, CA-32 e CA-35 ficam sem teste automático, como o plano decide.

  O log de subida, com `npm run dev` no ar e o arquivo de dados numa pasta temporária:

  ```text
  {
    mensagem: 'API no ar.',
    content: {
      url: 'http://localhost:3000/tarefas',
      pagina: 'http://localhost:3000/',
      arquivo: 'C:/.../tarefas.json'
    }
  }
  $ curl -s -o NUL -w "%{http_code} %{content_type}" http://localhost:3000/
  200 text/html; charset=utf-8
  ExperimentalWarning no log: não
  ```

## Ideias de cena
- A memória do projeto: o que a IA lê antes de cada conversa (`CLAUDE.md`) e a regra que só vale numa pasta (`paths:`).
- A rota no terminal: o `git grep` listando as paradas em ordem.
- A IA apontando um problema no pedido e o humano decidindo.
- O hook que disparou sem commit: sondas inofensivas, com um teste vermelho, até achar a causa.
- Os dois canais num teste só: a API no processo do teste, a CLI num processo filho, e o arquivo como único ponto de encontro.
- A IA propõe Docker e teste de README, e o humano corta: "É só um readme po".
- A IA para e pede o aval do push, e o humano responde: "nao é para voce parar, implemente todas as tasks".
- O humano corrige o fim do fluxo: o PR fecha a tarefa toda, e nada fica para depois dele.
- A IA mede o contraste antes de recomendar o fundo: 1,71:1 sobre branco contra 9,25:1 sobre o escuro.
- O humano escolhe a cor vendo as amostras e muda de ideia depois do diálogo: "Pode ser o A".
- O teste de mutação: a IA estraga o código de propósito, e o teste certo fica vermelho.
- A API entrega TypeScript ao navegador sem etapa de build: o Node apaga os tipos, e as linhas ficam no lugar.
