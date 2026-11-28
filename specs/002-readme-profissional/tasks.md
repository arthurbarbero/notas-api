# 002 — Tarefas: README profissional

⬜ pendente · 🚧 em andamento · ✅ pronta · ⛔ bloqueada

- **Base:** [spec.md](spec.md) e [plan.md](plan.md). Os códigos CA-n, D-n e R-n apontam para esses dois arquivos.
- **Onde roda:** no worktree que a tarefa 1 cria, na branch `docs/readme-profissional` (D-13).
- **Pronto, em toda tarefa:** `npm run typecheck` e `npm test` verdes, rodados no próprio worktree. O hook de pré-commit confere a pasta da sessão, e não o worktree (R-6). A rota DDD não muda.
- **Sem teste novo:** as provas são as conferências da seção 5 do plano. As saídas vão para o episódio do `/implementar` no diário (tarefa 5).
- **Um commit por tarefa** (princípio 10). O título segue o Conventional Commits, e o corpo é em português. O PR fecha a 002: nenhuma tarefa fica para depois dele.

## Tarefas

1. ✅ **Worktree, branch e documentos da 002**
   - **Faz:** cria o worktree em `C:\Users\Arthur\Documents\Repositories\.worktrees\notas-api-readme-profissional`, na branch `docs/readme-profissional`, a partir de `origin/main`, e roda `npm ci` nele. Copia da pasta principal a spec, o plano e estas tarefas. No diário do worktree, põe os episódios e a ideia de cena da 002, sem os de outras frentes (D-13).
   - **Arquivos:** `specs/002-readme-profissional/spec.md`, `plan.md` e `tasks.md`; `docs/video/notes.md`.
   - **Pronto quando:**
     - `git worktree list` mostra o worktree na branch `docs/readme-profissional`;
     - no worktree, `git diff --stat origin/main` lista só os três arquivos da 002 e o diário;
     - o diff do diário tem os episódios do `/especificar 002`, do `/planejar 002` e do `/tarefas 002`, e nenhum de outra frente;
     - a pasta principal continua como estava.
   - **Depende de:** nenhuma.
   - **Commit:** `docs: spec, plano e tarefas do README (spec 002)`

2. ✅ **Licença MIT e versão mínima do Node**
   - **Faz:** cria o `LICENSE` com o texto oficial da MIT, tirado de `gh api licenses/mit`, com o ano 2026 e o titular `arthurbarbero` (D-2). Põe `"license": "MIT"` e `"engines": { "node": ">=22.13" }` no `package.json` (D-6). O `package-lock.json` acompanha a mudança, com `npm install --package-lock-only`.
   - **Arquivos:** `LICENSE`, `package.json` e `package-lock.json`.
   - **Pronto quando:**
     - o `LICENSE` começa com "MIT License" e tem "Copyright (c) 2026 arthurbarbero" (CA-15);
     - o `package.json` tem os dois campos novos;
     - `npm ci` roda sem erro e sem aviso de versão (D-11).
   - **Depende de:** 1.
   - **Commit:** `chore: licença MIT e versão mínima do Node`

3. ✅ **Capas no repositório**
   - **Faz:** copia as capas da pasta Downloads para `docs/readme/`, com os nomes da seção 7 do plano. Na capa escura, pinta os quatro cantos de fora da borda com `#0D1117` (D-3). Usa o PowerShell, sem dependência nova.
   - **Arquivos:** `docs/readme/capa-clara.jpg` e `docs/readme/capa-escura.jpg`.
   - **Pronto quando:**
     - as duas capas têm 3168 × 1344;
     - na capa escura, os quatro cantos têm a cor `#0D1117`, sem contorno claro em volta do cartão (CA-2);
     - a olho, o resto da capa escura não muda;
     - os metadados das duas capas não têm e-mail nem nome de pessoa (CA-17).
   - **Depende de:** 1.
   - **Commit:** `docs: capas do README`

4. ✅ **README**
   - **Faz:** escreve o `README.md` com o esqueleto da seção 3.1 do plano, menos a gravação (D-1, D-5, D-8 a D-12). As seções são capa, selos, descrição, ferramentas, pré-requisitos, instalação, como executar, testes, estrutura, licença e autoria.
   - **Arquivos:** `README.md`.
   - **Pronto quando** as conferências da seção 5 do plano passam:
     - cada selo mostra o valor do `package.json` e do `LICENSE`, e nenhum selo é dinâmico (CA-3);
     - num clone novo do GitHub, numa pasta temporária, `npm ci` e `npm run dev` sobem a API, e `GET /tarefas` responde 200 no Node 24.14.1 (CA-6). O Node 22.13 fica sem prova (R-3);
     - a tabela de rotas bate com `src/controllers/tarefas.ts:50-81` (CA-7);
     - o bloco de comandos é igual à saída de `npm run cli` sem comando (CA-8, CA-9);
     - os exemplos de `TAREFAS_ARQUIVO`, no Git Bash e no PowerShell, fazem a API e a CLI usarem o arquivo novo (CA-10);
     - `npm test` e `npm run typecheck` passam como o README ensina (CA-11);
     - cada seta do diagrama é um import da tabela da seção 1 do plano (CA-12);
     - cada pasta descrita e cada caminho relativo do README existem (CA-13, CA-14);
     - toda imagem tem `alt`, e o diagrama tem `accTitle`, `accDescr` e a frase abaixo dele (CA-16);
     - o README não tem e-mail nem caminho de pasta pessoal (CA-17);
     - o texto segue o padrão de escrita e a regra de jargão (CA-18);
     - a autoria aponta para `https://www.linkedin.com/in/arthur-barbero` (CA-19).
   - **Depende de:** 2, por causa dos selos do Node e da licença, e 3, por causa das capas.
   - **Commit:** `docs: README do projeto`

5. ✅ **Diário, push e PR**
   - **Faz:** escreve o episódio do `/implementar 002` no diário, com as saídas das conferências. Faz o push da branch e abre o PR.
   - **Arquivos:** `docs/video/notes.md`.
   - **Pronto quando:**
     - o PR está aberto, com contexto, mudanças e provas em português;
     - na página da branch, o README aparece em português e começa pela capa, pelos selos e pela descrição (CA-1);
     - nos temas claro e escuro, a capa e o diagrama ficam legíveis (CA-2);
     - o `LICENSE` difere do texto do `gh api licenses/mit` só na linha `Copyright (c) 2026 arthurbarbero` (CA-15);
     - o Arthur aprova o PR (CA-18, CA-19).
   - **Depende de:** 4.
   - **Commits:** `docs: episódio do /implementar 002 no diário` e `docs: fecha a spec 002 sem a gravação do terminal`

A gravação do terminal, que era a tarefa 6, saiu do escopo em 2026-11-28, por decisão do Arthur (spec, seção 5).
