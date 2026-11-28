# 002 — Plano técnico: README profissional

- **Fase:** plano. O Arthur respondeu aos pontos de decisão em 2026-11-28 (seção 7).
- **Data:** 2026-11-28.
- **Base:** [spec.md](spec.md), com 20 requisitos e 19 critérios de aceite, e `specs/constitution.md`.
- **Nomes:** RF-n e CA-n são os da spec 002. Os da spec 001 aparecem como 001/CA-n e 001/D-n.
- **Tamanho:** um documento, uma licença e duas linhas no `package.json`.
- **Mudança de escopo (2026-11-28):** depois da implementação, o Arthur tirou a gravação do terminal da 002 (spec, seção 5). Estas partes do plano não valem mais:
  - a linha do `gravacao.gif` na seção 1;
  - o item 4 da seção 3.1 e a linha da gravação na seção 3.2;
  - a seção 3.5, a D-7 e o R-5;
  - a linha "Gravação" da seção 5 e a gravação na seção 7.

## 1. Arquitetura

### Camadas

Nenhuma camada muda, e não há código novo. O README descreve o código da spec 001. A rota DDD continua com 14 paradas.

### Arquivos

| Tipo | Arquivo | Mudança | Quem faz | O que é |
|---|---|---|---|---|
| Documento | `README.md` | novo | IA | Página de entrada do repositório (seção 3.1). |
| Licença | `LICENSE` | novo | IA | Texto oficial da MIT, com `Copyright (c) 2026 arthurbarbero`. |
| Imagem | `docs/readme/capa-clara.jpg` | novo | Arthur, no Gemini, com o prompt da seção 3.4 | Capa do tema claro. É também a imagem padrão. |
| Imagem | `docs/readme/capa-escura.jpg` | novo | Arthur, no Gemini, com o prompt da seção 3.4 | Capa do tema escuro. |
| Imagem | `docs/readme/gravacao.gif` | novo | Arthur, com o roteiro da seção 3.5 | Gravação do terminal. Entra no README quando o arquivo existir. |
| Configuração | `package.json` | alterado | IA | Entram `"engines": { "node": ">=22.13" }` e `"license": "MIT"`. |
| Diário | `docs/video/notes.md` | alterado | IA | Um episódio por fase. |

O diagrama das camadas fica dentro do README, em Mermaid, e não é um arquivo de imagem.

### De onde vem cada fato do README

| Fato | Fonte | Critério |
|---|---|---|
| Endereço `http://localhost:3000/tarefas` | `src/index.ts:8` e `src/index.ts:11` | CA-6 |
| As quatro rotas | `src/controllers/tarefas.ts:50`, `:60`, `:67` e `:74`. Outra rota cai em `:81` e recebe 404. | CA-7 |
| Lista de comandos da CLI | `src/cli.ts:17-21` | CA-8, CA-9 |
| Arquivo `data/tarefas.json` e variável `TAREFAS_ARQUIVO` | `src/index.ts:7`, `src/cli.ts:94` e `.gitignore:5` | CA-10 |
| Scripts `dev`, `cli`, `test` e `typecheck` | `package.json:7-10` | CA-6, CA-11 |
| Node 22.13 ou mais novo | `engines` novo no `package.json` e a stack obrigatória da constituição | CA-3, CA-6 |
| TypeScript 7 e zod 4 | `package.json:19` (`^7.0.2`) e `package.json:13` (`^4.6.7`) | CA-3 |
| Testes com node:test | Script `test`, em `package.json:9` | CA-3 |
| Licença MIT | `LICENSE` novo e `license` novo no `package.json` | CA-3, CA-15 |
| Endereço para clonar | `https://github.com/arthurbarbero/notas-api.git` | CA-6 |
| LinkedIn | `https://www.linkedin.com/in/arthur-barbero` (RF-20) | CA-19 |

### Setas do diagrama

Cada seta é um import real de `src/` (CA-12):

| Seta | Import |
|---|---|
| API → serviço | `src/controllers/tarefas.ts` importa `../service/tarefas.js`. |
| CLI → serviço | `src/cli.ts` importa `./service/tarefas.js`. |
| serviço → repositório | `src/service/tarefas.ts` importa `../store/repositorio.js`. |
| API, CLI, serviço e repositório → domínio | `src/controllers/tarefas.ts`, `src/cli.ts`, `src/service/tarefas.ts` e `src/store/repositorio.ts` importam `domain/tarefa.js`. |

A CLI também importa `./store/repositorio-em-arquivo.js`, porque monta o próprio repositório (001/D-17). Essa ligação é de montagem, como a de `src/index.ts`, e fica fora do diagrama.

## 2. Modelo de dados

Não há tipo nem esquema zod novo. A funcionalidade não recebe entrada externa, então o princípio 2 não se aplica.

## 3. Contratos

Nenhuma rota e nenhum comando mudam. O contrato desta funcionalidade é o próprio README: as seções, a ordem, os textos que precisam bater com o código e as imagens.

### 3.1 Esqueleto do README

1. **Capa** (RF-2). Um `<picture>` com `<source media="(prefers-color-scheme: dark)" srcset="docs/readme/capa-escura.jpg">` e `<img src="docs/readme/capa-clara.jpg" alt="…">`.
2. **Selos** (RF-3). Uma linha centralizada, com os cinco selos da seção 3.3.
3. **Descrição** (RF-4). Proposta: "API HTTP e CLI (interface de linha de comando) para gerenciar tarefas. O projeto foi construído com IA e serve para ensinar DDD (em inglês *Domain-Driven Design*, projeto guiado pelo domínio)."
4. **Gravação** (RF-5). O GIF centralizado, com a legenda "Gravado com a API no ar.". Ele entra quando o arquivo existir.
5. **`## Ferramentas`.** Uma linha para cada ferramenta:
   - Node 22.13 ou mais novo;
   - TypeScript 7, com módulos ES e modo estrito;
   - zod 4, que valida as entradas;
   - node:test com tsx, nos testes;
   - axios, só nos testes da API.
6. **`## Pré-requisitos`** (RF-6). Node 22.13 ou mais novo, com o npm que vem junto, e Git.
7. **`## Instalação`** (RF-7). `git clone https://github.com/arthurbarbero/notas-api.git`, `cd notas-api` e `npm ci`.
8. **`## Como executar`.**
   - **`### API`** (RF-8). `npm run dev`, o endereço e a tabela de rotas abaixo, com um link para a seção 3 do plano da 001.
   - **`### CLI`** (RF-9). `npm run cli -- <comando>` e a lista de comandos, copiada da saída da CLI.
   - **`### Onde ficam as tarefas`** (RF-10). O arquivo `data/tarefas.json`, fora do git. A API e a CLI usam o mesmo arquivo. `TAREFAS_ARQUIVO` aparece no bash e no PowerShell.
9. **`## Testes`** (RF-11). `npm test` e `npm run typecheck`.
10. **`## Estrutura`** (RF-12, RF-13). O diagrama, a frase abaixo dele e a árvore de pastas.
11. **`## Licença`** (RF-14). MIT, com link para o `LICENSE`.
12. **`## Autoria`** (RF-20). "Feito por Arthur Barbero", com link para o LinkedIn.

Tabela de rotas:

| Rota | O que faz |
|---|---|
| `POST /tarefas` | Cria uma tarefa com o `titulo` do corpo. |
| `GET /tarefas?filtro=all\|open\|done` | Lista as tarefas. Sem filtro, lista todas. |
| `POST /tarefas/{id}/concluir` | Conclui uma tarefa. |
| `DELETE /tarefas/{id}` | Remove uma tarefa, sem pedir confirmação. |

Lista de comandos, igual a `src/cli.ts:17-21`:

```text
Uso: npm run cli -- <comando>
  criar <título>           cria uma tarefa
  listar [all|open|done]   lista as tarefas (padrão: all)
  concluir <id>            conclui uma tarefa
  remover <id>             remove uma tarefa, depois de confirmar
```

Variável de ambiente, no bash e no PowerShell:

```bash
TAREFAS_ARQUIVO=/tmp/minhas-tarefas.json npm run dev
```

```powershell
$env:TAREFAS_ARQUIVO = "C:\temp\minhas-tarefas.json"; npm run dev
```

Árvore de pastas:

```text
src/
├── domain/       tipos, validação e erros da tarefa, sem acesso a disco, rede ou console
├── store/        persistência atrás de uma interface: em memória e em arquivo JSON
├── service/      casos de uso: criar, listar, buscar, concluir e remover
├── controllers/  rotas HTTP
├── cli.ts        linha de comando
└── index.ts      monta as peças e sobe a API
specs/            especificação, plano e tarefas de cada funcionalidade, e a constituição
```

Diagrama, com a frase que vai logo abaixo dele no README:

```mermaid
flowchart LR
  accTitle: Camadas do notas-api
  accDescr: A API HTTP e a CLI chamam o serviço. O serviço usa o repositório. As quatro camadas usam o domínio, que não depende de nenhuma delas.
  api["API HTTP<br>src/controllers/"] --> servico["Serviço<br>src/service/"]
  cli["CLI<br>src/cli.ts"] --> servico
  servico --> repositorio["Repositório<br>src/store/"]
  api --> dominio["Domínio<br>src/domain/"]
  cli --> dominio
  servico --> dominio
  repositorio --> dominio
```

> A API HTTP e a CLI chamam o serviço. O serviço usa o repositório. As quatro camadas usam o domínio, que não depende de nenhuma delas.

### 3.2 Imagens

| Imagem | Arquivo | Formato | Texto alternativo |
|---|---|---|---|
| Capa | `capa-clara.jpg` e `capa-escura.jpg` | JPG, 3168 × 1344, perto de 21:9 | "notas-api: API e CLI de tarefas, construídas com IA para ensinar DDD" |
| Gravação | `gravacao.gif` | GIF, até 30 s | "Gravação do terminal: a CLI cria a tarefa Comprar pão, o curl mostra a tarefa pela API, e a CLI remove a tarefa depois da confirmação." |
| Diagrama | Mermaid, no README | — | `accTitle`, `accDescr` e a frase abaixo do diagrama |

### 3.3 Selos

O formato é `https://img.shields.io/badge/<texto>-<valor>-<cor>?logo=<ícone>&logoColor=white`. No texto, `--` vira hífen, `__` vira sublinhado, e `_` ou `%20` vira espaço. Só o selo da licença tem link, para o `LICENSE`. A cor de cada selo é a da marca da ferramenta.

| Selo | Texto e valor | Ícone | Fonte do valor | Texto alternativo |
|---|---|---|---|---|
| Node | `Node.js` · `22.13+` | `nodedotjs` | `engines.node` | "Node.js 22.13 ou mais novo" |
| TypeScript | `TypeScript` · `7` | `typescript` | `devDependencies.typescript` | "TypeScript 7" |
| zod | `zod` · `4` | `zod` | `dependencies.zod` | "zod 4" |
| Testes | `testes` · `node:test` | `nodedotjs` | Script `test` | "Testes com node:test" |
| Licença | `licença` · `MIT` | — | `LICENSE` e `license` | "Licença MIT" |

### 3.4 Prompt da capa

O Arthur gera as duas versões na mesma conversa com o gerador de imagem, para o desenho sair igual. Primeiro, a versão clara:

```text
Crie uma imagem de capa para o README de um projeto de software no GitHub.

Formato: bem largo, proporção 21:9. Fundo liso cinza muito claro (#F6F8FA), com borda fina cinza (#D0D7DE) e cantos arredondados.

À esquerda, um símbolo geométrico simples: quatro quadrados concêntricos de cantos arredondados, só com contorno, em azul (#3178C6). O quadrado de fora é o mais claro, e o do centro é o mais forte. Eles representam camadas de software, com o domínio no centro.

À direita, alinhados à esquerda:
- o texto "notas-api", grande, em fonte monoespaçada, quase preto (#1F2328);
- abaixo, menor, em fonte sem serifa, o texto "API e CLI de tarefas, construídas com IA para ensinar DDD", em cinza escuro (#59636E).

Estilo plano e limpo, como documentação técnica. Sem gradiente, sem efeito de vidro, sem brilho, sem sombra forte, sem roxo, sem pessoas, sem objetos 3D e sem nenhum outro texto. Escreva os dois textos exatamente como estão entre aspas, com o hífen de "notas-api" e o acento de "construídas".
```

Depois, a versão escura:

```text
Agora faça a mesma imagem, com o mesmo desenho e os mesmos textos, só trocando as cores: fundo #161B22, borda #30363D, "notas-api" em #E6EDF3, a frase em #9198A1 e os quadrados num azul um pouco mais claro (#4493F8).
```

### 3.5 Roteiro da gravação

Antes de gravar:

1. Nos dois terminais, aponte `TAREFAS_ARQUIVO` para um arquivo novo. Assim, a tarefa nasce com o número 1. Se gravar de novo, use outro nome de arquivo.
   - Git Bash: `export TAREFAS_ARQUIVO=/tmp/gravacao.json`
   - PowerShell: `$env:TAREFAS_ARQUIVO = "$env:TEMP\gravacao.json"`
2. No terminal 1, suba a API com `npm run dev`. Esse terminal fica fora da gravação, porque o log mostra o caminho completo do arquivo.
3. No terminal 2, troque o prompt (o texto antes do cursor) por `$ ` e limpe a tela.
   - Git Bash: `PS1='$ '`
   - PowerShell: `function prompt { '$ ' }`

Gravação, só do terminal 2, com até 30 segundos:

1. `npm run cli -- criar Comprar pão`
2. `curl -s http://localhost:3000/tarefas`. No PowerShell, use `curl.exe` no lugar de `curl`.
3. `npm run cli -- remover 1`, com a resposta `s`
4. `curl -s http://localhost:3000/tarefas`, que mostra a lista vazia

O arquivo vai para `docs/readme/gravacao.gif`.

## 4. Decisões e trade-offs (o que se ganha e o que se paga)

- **D-1. README em português, no padrão de escrita do projeto (RF-19).** Termo técnico em inglês ganha tradução na primeira vez, como "CLI (interface de linha de comando)". O texto não ensina `curl`, porque no PowerShell 5.1 `curl` é outro comando. A API se confere no navegador. **Custo:** nenhum.
- **D-2. `LICENSE` com o texto oficial da MIT, em inglês (aprovado).** É texto jurídico: uma tradução não tem valor oficial, e o GitHub só reconhece a licença pelo texto original. A seção do README explica a licença em português. **Custo:** um arquivo em inglês num projeto em português.
- **D-3. Capa em duas imagens JPG, feitas pelo Arthur no Gemini, com o prompt da seção 3.4.** O `<picture>` mostra a versão de cada tema. Cada imagem tem fundo opaco, então continua legível mesmo se aparecer a versão do outro tema (R-1). Fora da borda arredondada, os cantos das duas imagens são brancos. Na capa escura, o `/implementar` pinta esses cantos com a cor da página do tema escuro do GitHub (`#0D1117`). **Custo:** um JPG não mostra a mudança no diff.
- **D-4. Direção visual da capa (aprovada).** Um cartão com as cores de fundo e de borda do GitHub em cada tema. À esquerda, quadrados concêntricos: as camadas, com o domínio no centro. À direita, "notas-api" em letra monoespaçada e a frase da descrição. O destaque é o azul do TypeScript. Não há gradiente roxo, efeito de vidro nem brilho, marcas comuns de imagem feita por IA. **Custo:** nenhum.
- **D-5. Selos estáticos do shields.io, só com a versão principal.** As faixas do `package.json` (`^7.0.2` e `^4.6.7`) aceitam versões menores mais novas. Por isso, o selo mostra o fato fixo: 7 e 4. Nenhum selo é dinâmico (CA-3). **Custo:** a imagem vem de um serviço externo, e, se ele cair, aparece o texto alternativo.
- **D-6. `package.json` com `engines` e `license` (aprovado).** O `"engines": { "node": ">=22.13" }` põe a versão mínima onde o npm lê, e quem instala com Node mais antigo recebe um aviso. O `"license": "MIT"` repete a licença. Assim, os selos do Node e da licença têm fonte no próprio `package.json` (CA-3). O mínimo é 22.13 porque a página da spec 003 usa o `stripTypeScriptTypes` do Node, que entrou nessa versão (pedido do Arthur em 2026-11-28). **Custo:** sem `engine-strict`, o npm só avisa e instala.
- **D-7. Gravação feita pelo Arthur, com o roteiro da seção 3.5.** A IA não grava nada. O GIF entra no README quando o arquivo existir, e até lá o RF-5 fica pendente. O roteiro usa um arquivo de tarefas novo e deixa a API fora da gravação, para a tela não mostrar dado pessoal (CA-17). **Custo:** a gravação depende de um passo manual.
- **D-8. Diagrama em Mermaid, sem cores próprias.** O GitHub desenha o diagrama nos dois temas. O `accTitle` e o `accDescr` dão o título e a descrição para o leitor de tela. A mesma descrição aparece numa frase abaixo do diagrama, e ela vale como texto alternativo onde o Mermaid não é desenhado (RF-15). São cinco caixas e sete setas, e cada seta é um import real (seção 1). **Custo:** a descrição aparece duas vezes no código do README.
- **D-9. Lista de comandos copiada da saída da CLI.** O README traz, num bloco de código, o mesmo texto que a CLI mostra sem comando (CA-9). Os testes da 001 já provam o que cada comando faz, então o CA-8 fica coberto. **Custo:** nenhum.
- **D-10. Rotas numa tabela, com link para o contrato.** Cada rota ocupa uma linha, com uma frase, e o link leva à seção 3 do plano da 001. Não há exemplo de chamada, como a spec decidiu. **Custo:** quem quer o status e o corpo de cada resposta abre o plano da 001.
- **D-11. Instalação com `npm ci`.** Ele instala exatamente o que o `package-lock.json` registra. **Custo:** ele falha se o `package-lock.json` não bater com o `package.json`.
- **D-12. `TAREFAS_ARQUIVO` com exemplo no bash e no PowerShell.** A sintaxe da variável de ambiente muda entre os dois, e o projeto roda no Windows e no Linux. **Custo:** dois blocos de código.
- **D-13. Entrega por worktree, branch e PR.** O trabalho roda sempre num worktree (cópia de trabalho extra do git), em `C:\Users\Arthur\Documents\Repositories\.worktrees\notas-api-readme-profissional`. A branch é `docs/readme-profissional`, criada de `origin/main`, e cada tarefa cabe num commit. O push e o PR esperam o aval do Arthur. A spec, o plano e os episódios da 002 no diário entram no primeiro commit da branch. O diário pode ter episódios de outras frentes, e o commit leva só os da 002. **Custo:** um `npm ci` no worktree.

## 5. Estratégia de testes (node:test)

Não há teste novo. A 002 traz documento, licença e configuração, sem lógica nova (princípio 7). Depois da mudança no `package.json`, `npm run typecheck` e `npm test` continuam verdes.

As provas são conferências, com a saída no diário:

| Prova | Como | Quem | Critério |
|---|---|---|---|
| Página no GitHub | Abrir a página da branch nos temas claro e escuro, na revisão do PR. | Arthur | CA-1, CA-2 |
| Selos | Comparar cada selo com o `package.json` e o `LICENSE`. | IA | CA-3 |
| Gravação | Conferir a ordem dos passos no GIF e repetir os comandos com a API no ar. | Arthur e IA | CA-4, CA-5 |
| Instalação | Clonar o repositório numa pasta temporária, rodar `npm ci` e `npm run dev`, e abrir `GET /tarefas`. | IA | CA-6 |
| Rotas | Comparar a tabela com `src/controllers/tarefas.ts:50-81`. | IA | CA-7 |
| Comandos | Comparar o bloco do README com a saída de `npm run cli` sem comando. | IA | CA-8, CA-9 |
| Variável | Rodar os exemplos do bash e do PowerShell e listar as tarefas pela CLI. | IA | CA-10 |
| Testes | Rodar `npm test` e `npm run typecheck`. | IA | CA-11 |
| Diagrama | Comparar as setas com os imports (seção 1). | IA | CA-12 |
| Pastas e links | Conferir que cada pasta descrita e cada caminho relativo do README existem. | IA | CA-13, CA-14 |
| Licença | Ler o `LICENSE` e comparar com o texto do `gh api licenses/mit`. | IA | CA-15 |
| Texto alternativo | Conferir o `alt` de cada imagem e o `accTitle` e o `accDescr` do diagrama. | IA | CA-16 |
| Dados pessoais | Buscar e-mail e caminho pessoal no README e olhar as imagens. | IA e Arthur | CA-17 |
| Texto | Ler o README contra o padrão de escrita e a regra de jargão. | IA e Arthur | CA-18 |
| LinkedIn | Abrir o link. | Arthur | CA-19 |

## 6. Riscos

| Risco | Prova | O que o plano faz |
|---|---|---|
| **R-1.** `<picture>` e o tema do GitHub | A documentação do GitHub só diz que aceita o `<picture>`. Ela não diz se a troca segue o tema do GitHub ou o do sistema, nem se o `srcset` aceita caminho relativo. | Cada capa tem fundo opaco (D-3). A página da branch prova os dois temas. Se o caminho relativo falhar, o `srcset` usa o endereço completo do arquivo no GitHub. |
| **R-2.** Texto na imagem gerada | Gerador de imagem costuma errar letra, acento e hífen. Nas duas capas entregues, os dois textos saíram certos. | O prompt pediu os textos exatos, entre aspas. A IA conferiu a grafia nas duas capas. |
| **R-3.** Node 22.13 sem prova | As provas rodam no Node 24.14.1 desta máquina. A promessa do Node 22.13 vem da constituição, da spec 003 e do `engines`. | O CA-6 fica provado no Node 24.14.1, e o Node 22.13 fica sem prova. |
| **R-4.** Selos e ícone do zod | O shields.io confirma o formato. A lista de ícones do Simple Icons não abriu, então o ícone `zod` não está confirmado. | Sem o ícone, o selo sai só com texto. Se o serviço cair, aparece o texto alternativo. |
| **R-5.** Dados pessoais na gravação | O prompt padrão do terminal mostra usuário e pasta. O log de início da API mostra o caminho completo do arquivo. | O roteiro troca o prompt e deixa a API fora da gravação (seção 3.5). |
| **R-6.** Hook de pré-commit no worktree | O hook roda o npm em `CLAUDE_PROJECT_DIR`. Numa sessão aberta na pasta principal, um commit no worktree seria conferido contra a pasta principal. | O `/implementar 002` roda numa sessão nova, aberta no worktree. |
| **R-7.** LinkedIn sem conferência | A IA não abre perfil pessoal por conta própria. | O Arthur abre o link na revisão do PR (CA-19). |

Fatos conferidos para este plano:

- Os imports de `src/` dão as sete setas do diagrama (seção 1).
- O TypeScript 7.0.2 pede Node 16.20 ou mais novo. O tsx 4.23.15 e o esbuild 0.28.2 pedem Node 18. O zod e o axios não declaram versão.
- A documentação do Mermaid confirma o `accTitle` e o `accDescr`, que viram `<title>` e `<desc>` no desenho.
- O shields.io confirma o formato dos selos estáticos e o escape de hífen, sublinhado e espaço.
- Nas capas entregues, o contraste do texto com o fundo vai de 6,17:1, na frase da capa escura, a 17:1, no título da capa clara. O mínimo para texto é 4,5:1.

## 7. Decisões do Arthur, em 2026-11-28

1. **Docker e gravação feita pela IA:** não. A IA manda o prompt das imagens, e o Arthur faz as imagens por fora.
2. **`engines` e `license` no `package.json`:** pode (D-6).
3. **Testes do README:** não.
4. **`LICENSE` em inglês:** pode (D-2).
5. **Worktree:** sempre (D-13).
6. **Direção da capa:** pode ser (D-4).

### O que o Arthur entrega

- As duas capas foram entregues em 2026-11-28, na pasta Downloads do Arthur. O `/implementar` copia cada uma para `docs/readme/`, com o nome novo:
  - `Gemini_Generated_Image_wl3xk0wl3xk0wl3x.jpg` vira `capa-clara.jpg`;
  - `Gemini_Generated_Image_mbi1uombi1uombi1.jpg` vira `capa-escura.jpg`.
- A gravação, quando ele quiser, com o roteiro da seção 3.5, com o nome `gravacao.gif`.
