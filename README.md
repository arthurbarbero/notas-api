<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/readme/capa-escura.jpg">
    <img src="docs/readme/capa-clara.jpg" alt="notas-api: API e CLI de tarefas, construídas com IA para ensinar DDD">
  </picture>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-22.13%2B-5FA04E?logo=nodedotjs&logoColor=white" alt="Node.js 22.13 ou mais novo">
  <img src="https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white" alt="TypeScript 7">
  <img src="https://img.shields.io/badge/zod-4-3E67B1?logo=zod&logoColor=white" alt="zod 4">
  <img src="https://img.shields.io/badge/testes-node%3Atest-5FA04E?logo=nodedotjs&logoColor=white" alt="Testes com node:test">
  <a href="LICENSE"><img src="https://img.shields.io/badge/licen%C3%A7a-MIT-yellow" alt="Licença MIT"></a>
</p>

<p align="center">
  API HTTP (interface que outros programas chamam pela rede) e CLI (interface de linha de comando) para gerenciar tarefas. O projeto foi construído com IA e serve para ensinar DDD (em inglês <i>Domain-Driven Design</i>, projeto guiado pelo domínio).
</p>

## Ferramentas

- **Node.js 22.13 ou mais novo**, que executa o projeto.
- **TypeScript 7**, com módulos ECMAScript (`import` e `export`) e modo estrito. O tsx roda os arquivos `.ts` direto no Node, sem gerar JavaScript.
- **zod 4**, que valida as entradas da API e da CLI.
- **node:test**, o executor de testes que vem com o Node.
- **axios**, um cliente HTTP, só nos testes da API.

## Pré-requisitos

- Node.js 22.13 ou mais novo, com o npm que vem junto.
- Git, para clonar o repositório.

## Instalação

```bash
git clone https://github.com/arthurbarbero/notas-api.git
cd notas-api
npm ci
```

O `npm ci` instala exatamente as versões registradas no `package-lock.json`.

## Como executar

### API

```bash
npm run dev
```

A API responde em `http://localhost:3000`. Para ver as tarefas, abra `http://localhost:3000/tarefas` no navegador.

| Rota | O que faz |
|---|---|
| `POST /tarefas` | Cria uma tarefa com o `titulo` do corpo. |
| `GET /tarefas?filtro=all\|open\|done` | Lista as tarefas. Sem filtro, lista todas. |
| `POST /tarefas/{id}/concluir` | Conclui uma tarefa. |
| `DELETE /tarefas/{id}` | Remove uma tarefa, sem pedir confirmação. |

O contrato completo, com o código HTTP e o corpo de cada resposta, está na [seção 3 do plano da spec 001](specs/001-gerenciamento-de-tarefas/plan.md#3-contratos).

### CLI

```bash
npm run cli -- <comando>
```

Sem comando, a CLI mostra a lista de comandos:

```text
Uso: npm run cli -- <comando>
  criar <título>           cria uma tarefa
  listar [all|open|done]   lista as tarefas (padrão: all)
  concluir <id>            conclui uma tarefa
  remover <id>             remove uma tarefa, depois de confirmar
```

A CLI chama o serviço direto, sem passar pela API. Por isso, ela funciona mesmo com a API fora do ar.

### Onde ficam as tarefas

A API e a CLI usam o mesmo arquivo: `data/tarefas.json`, na raiz do projeto. A pasta `data/` fica fora do git.

Para usar outro arquivo, defina a variável de ambiente `TAREFAS_ARQUIVO` em cada terminal, antes de subir a API ou de chamar a CLI.

No bash:

```bash
export TAREFAS_ARQUIVO=/tmp/minhas-tarefas.json
```

No PowerShell:

```powershell
$env:TAREFAS_ARQUIVO = "$env:TEMP\minhas-tarefas.json"
```

## Testes

```bash
npm test
npm run typecheck
```

O `npm test` roda todos os testes com o node:test. O `npm run typecheck` confere os tipos sem gerar arquivos.

## Estrutura

Cada seta mostra uma dependência entre as camadas do código.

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

A API HTTP e a CLI chamam o serviço. O serviço usa o repositório. As quatro camadas usam o domínio, que não depende de nenhuma delas.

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

## Licença

O projeto usa a licença MIT. Você pode usar, copiar, modificar e distribuir o código, inclusive para fins comerciais. A condição é manter o aviso de direitos autorais e o texto da licença. O código vem sem garantia. O texto oficial, em inglês, está no arquivo [LICENSE](LICENSE).

## Autoria

Feito por Arthur Barbero · [LinkedIn](https://www.linkedin.com/in/arthur-barbero)
