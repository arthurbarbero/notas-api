# 003 — Tarefas: página de teste da API

⬜ pendente · 🚧 em andamento · ✅ pronta · ⛔ bloqueada

- **Base:** [spec.md](spec.md) e [plan.md](plan.md). Os códigos CA-n, D-n e R-n apontam para esses dois arquivos. Os da spec 001 aparecem como 001/CA-n.
- **Onde roda:** no worktree que a tarefa 1 cria, em `C:\Users\Arthur\Documents\Repositories\.worktrees\notas-api-pagina-de-teste`, na branch `feat/pagina-de-teste`. O Arthur pediu que a mesma sessão faça todas as tarefas. O hook de pré-commit dela confere a pasta principal, e não o worktree (002/R-6). Por isso, antes de cada commit, o typecheck e os testes rodam no worktree.
- **Pronto, em toda tarefa:** `npm run typecheck` e `npm test` verdes. Cada teste novo começa por `003/` e cita o critério. Antes do commit, a busca pelo nome da empresa nos arquivos não acha nada (CA-30).
- **Sem teste automático (decisão do Arthur):** a ligação com o DOM (D-22) e os critérios da última linha de teste da seção 5 do plano.
- **Um commit por tarefa** (princípio 10). O título segue o Conventional Commits, e o corpo é em português. O push e o PR esperam o aval do Arthur.

## Tarefas

1. ✅ **Worktree, branch e documentos da 003**
   - **Faz:** cria o worktree a partir de `origin/main`, na branch `feat/pagina-de-teste`, e roda `npm ci` nele. Copia da pasta principal a spec, o plano e estas tarefas. No diário do worktree, põe os episódios da 003 e as duas ideias de cena dela, sem os de outras frentes.
   - **Arquivos:** `specs/003-pagina-de-teste-da-api/spec.md`, `plan.md` e `tasks.md`; `docs/video/notes.md`.
   - **Pronto quando:**
     - `git worktree list` mostra o worktree na branch `feat/pagina-de-teste`;
     - no worktree, `git diff --stat origin/main` lista só os três arquivos da 003 e o diário;
     - o diff do diário tem os episódios do `/especificar 003`, do `/planejar 003` e do `/tarefas 003`, e nenhum de outra frente;
     - a pasta principal continua como estava.
   - **Depende de:** nenhuma.
   - **Commit:** `docs: spec, plano e tarefas da página de teste (spec 003)`

2. ✅ **Sintaxe apagável, aviso escondido e Node 22.13**
   - **Faz:** o `tsconfig.json` ganha `"verbatimModuleSyntax": true` e `"erasableSyntaxOnly": true` (D-6). Os scripts `dev` e `test` passam `--disable-warning=ExperimentalWarning` ao Node (D-23). O `package.json` ganha `"engines": { "node": ">=22.13" }` (R-2), e o `package-lock.json` acompanha, com `npm install --package-lock-only`.
   - **Arquivos:** `tsconfig.json`, `package.json` e `package-lock.json`.
   - **Pronto quando:**
     - `npm run typecheck` passa com as duas travas;
     - os testes da spec 001 passam sem mudança;
     - `npm ci` roda sem erro e sem aviso de versão;
     - com `npm run dev` no ar, `GET /tarefas` responde 200.
   - **Depende de:** 1.
   - **Commit:** `build: sintaxe apagável, aviso experimental escondido e Node 22.13`

3. ⬜ **Linguagem publicada: o contrato da API na página**
   - **Faz:** cria os tipos do JSON da API e `fazerPedido()`, com as assinaturas da seção 2 do plano (D-11, D-12, D-24). O `fetch` e o `agora` entram como dependências. O `.catch()` do `fetch` transforma a falha num registro sem resposta.
   - **Arquivos:** `src/pagina/cliente.ts` e `src/pagina/cliente.spec.ts`.
   - **Paradas DDD:** DDD-440, com o texto da seção 1 do plano.
   - **Pronto quando** os testes passam com `fetch` e `agora` falsos:
     - o `fetch` recebe o método, o caminho e o corpo do pedido, sem mudança;
     - com corpo, o pedido leva `content-type: application/json`; sem corpo, não leva;
     - o tempo é a diferença entre duas leituras do relógio falso (CA-21);
     - uma resposta JSON vira `dados`, e o status e o texto do status vêm da resposta, como 404 e "Not Found" (CA-19);
     - um 204 vira corpo vazio, sem dados (CA-22), e um corpo que não é JSON fica cru, sem dados;
     - um `fetch` que rejeita vira registro sem resposta (CA-26);
     - `cliente.ts` não importa nada (D-12).
   - **Depende de:** 2.
   - **Commit:** `feat(pagina): contrato da API e pedidos da página de teste`

4. ⬜ **Tela: estado e ações**
   - **Faz:** cria `Estado`, `Acao` e `executar()`, com a tabela de ações da seção 2 do plano (D-10, D-13, D-14). As ações montam o caminho com `encodeURIComponent` e o corpo com o texto como foi digitado.
   - **Arquivos:** `src/pagina/tela.ts` e `src/pagina/tela.spec.ts`.
   - **Pronto quando** os testes passam com `fetch` e `agora` falsos:
     - `listar` com `all` faz `GET /tarefas?filtro=all` e guarda a lista (CA-5, CA-7);
     - `listar` com `open` ou `done` troca o filtro e a lista (CA-8);
     - "Atualizar" é o mesmo `listar` e mostra uma tarefa criada fora da página, como pela CLI (CA-15);
     - `criar` manda o título como foi digitado, com espaços nas pontas e com 201 caracteres (CA-6);
     - depois de um 201, a página lista de novo com o filtro atual (CA-9);
     - depois de um 400, ela não lista de novo, e o aviso é a mensagem da API (CA-6, CA-25);
     - `concluir` de uma tarefa da lista lista de novo, e com o filtro `open` a tarefa sai da lista (CA-10);
     - `pedirRemocao` guarda o id e o título de uma tarefa da lista, ou só o id que não está na lista (CA-12);
     - `desistirDaRemocao` não chama o `fetch` (CA-13);
     - `confirmarRemocao` faz `DELETE /tarefas/<id>` e lista de novo (CA-14);
     - `listarLivre` com `a b` faz `GET /tarefas?filtro=a%20b`, mostra o 400 no aviso e não muda a lista (CA-17);
     - `concluir` com `abc`, `0` ou ` 1` codifica o id e mostra o 400 da API (CA-18);
     - `concluir` com um id que não existe mostra o 404, e com uma tarefa já concluída, o 200 (CA-19, CA-20);
     - um `fetch` que rejeita deixa o aviso "A API não respondeu. Suba a API com `npm run dev` e tente de novo." (CA-26);
     - os registros ficam do mais novo ao mais antigo, e `limparPainel` esvazia a lista deles (CA-21, CA-24);
     - os `.ts` de `src/pagina/`, menos os testes, não usam `localStorage`, `sessionStorage` nem `indexedDB` (CA-5);
     - fora `pagina.ts`, eles também não usam `document` nem `window` (D-8).
   - **Depende de:** 3.
   - **Commit:** `feat(pagina): estado e ações da página de teste`

5. ⬜ **Tela: desenho em HTML escapado**
   - **Faz:** cria o modelo `html` e `desenhar()`, com as quatro regiões da seção 2 do plano (D-9, D-10). Todo valor interpolado sai escapado, e um trecho já montado entra sem escapar de novo.
   - **Arquivos:** `src/pagina/tela.ts` e `src/pagina/tela.spec.ts`.
   - **Pronto quando** os testes passam:
     - cada tarefa mostra `#id`, título e "aberta" ou "concluída" (CA-7);
     - "Concluir" só aparece na tarefa aberta, e "Remover" aparece em todas, com `data-acao` e `data-id` (CA-11);
     - sem tarefas, a lista diz "Não há tarefas com esse filtro." (CA-16);
     - um título `<img src=x onerror=alert(1)>` sai escapado, e nenhum trecho montado tem o atributo `style` (D-9, R-4);
     - o painel mostra do mais novo ao mais antigo: método, caminho, status, texto do status, rótulo, tempo em ms e os dois corpos (CA-21);
     - o corpo recebido tem recuo de 2 espaços, e uma resposta sem corpo diz "Sem corpo." (CA-22);
     - sucesso e erro têm classe e rótulo diferentes, e o pedido sem resposta tem o rótulo "sem resposta" (CA-23, CA-26);
     - o painel vazio diz "Nenhum pedido ainda." (CA-24);
     - o aviso mostra o texto do estado (CA-25);
     - a confirmação diz "Remover a tarefa #3, “Comprar pão”?" ou, sem título, "Remover a tarefa #abc?" (CA-12).
   - **Depende de:** 4.
   - **Commit:** `feat(pagina): desenho da página com HTML escapado`

6. ⬜ **Fontes e licenças**
   - **Faz:** baixa os dois `.woff2` do bloco `latin`, com a consulta da seção 2 do plano à API de CSS do Google Fonts. O pedido leva o `user-agent` de um navegador moderno, como na medição do plano. Baixa também os dois `OFL.txt` de `github.com/google/fonts` (D-4).
   - **Arquivos:** `src/pagina/fontes/montserrat.woff2`, `roboto-flex.woff2`, `OFL-montserrat.txt` e `OFL-roboto-flex.txt`.
   - **Pronto quando:**
     - os dois `.woff2` começam com a assinatura `wOF2`;
     - os tamanhos batem com o plano, 37 956 e 34 672 bytes, ou a diferença fica no corpo do commit (R-7);
     - cada `OFL` começa com a linha de copyright da fonte e diz "SIL Open Font License, Version 1.1".
   - **Depende de:** 1.
   - **Commit:** `chore(pagina): fontes Montserrat e Roboto Flex com a licença OFL`

7. ⬜ **Estilo com azul bebê neon**
   - **Faz:** escreve o `estilo.css` com as variáveis, as fontes e os componentes da seção 2 do plano (D-1, D-2, D-18, D-19, D-21). Os componentes são a barra superior, os cartões, os botões, os filtros em pílula, os registros, o diálogo e a decoração. O foco visível usa contorno na cor de destaque e o brilho forte.
   - **Arquivos:** `src/pagina/estilo.css` e `src/pagina/estilo.spec.ts`.
   - **Pronto quando** os testes passam:
     - cada par de texto e fundo da tabela do plano tem contraste de 4,5:1, e o título, de 3:1 (CA-31);
     - o bloco `prefers-reduced-motion: reduce` existe e desliga transições e animações (CA-33);
     - o CSS só aponta para `/fontes/`, sem endereço de fora (CA-34);
     - CA-27, CA-28 e CA-35 ficam sem teste automático (plano, seção 5).
   - **Depende de:** 6.
   - **Commit:** `feat(pagina): estilo com azul bebê neon`

8. ⬜ **HTML da página e entrega pela API**
   - **Faz:** escreve o `index.html` com a estrutura da seção 3 do plano (D-15 a D-17). Cria `entregarArquivoDaPagina()` com seis caminhos da lista: `/`, `/estilo.css`, `/cliente.js`, `/tela.js` e as duas fontes (D-5, D-20). Os `.ts` passam pelo `stripTypeScriptTypes` no modo `strip` (D-3). Em `atender()`, o `GET` vai para essa função antes do 404. O `/pagina.js` entra na tarefa 9.
   - **Arquivos:** `src/pagina/index.html`, `src/controllers/pagina.ts`, `src/controllers/tarefas.ts` e `src/controllers/pagina.spec.ts`.
   - **Pronto quando** os testes passam com o servidor na porta 0:
     - `GET /` responde 200 com `text/html`, `lang="pt-BR"` e `notas-api` no cabeçalho (CA-1, CA-29);
     - o HTML traz a política de segurança, `no-store`, `nosniff` e `no-referrer`, sem script embutido, `<style>` nem atributo `style` (D-9);
     - o HTML não aponta para endereço de fora (CA-34);
     - os outros caminhos respondem com o tipo da seção 3, e as fontes vêm iguais aos arquivos, byte a byte;
     - `cliente.js` e `tela.js`, gravados numa pasta temporária com `"type": "module"`, importam no Node;
     - `/index.html`, `/cliente.ts`, `/fontes/OFL-montserrat.txt`, `/../package.json` e `POST /` respondem 404 com `rota_nao_encontrada` (CA-3);
     - `GET /tarefas` não traz cabeçalho `access-control-*`, e `OPTIONS /tarefas` responde 404 sem ele (CA-4);
     - os testes da 001 passam, e `git diff --stat origin/main -- src/controllers/tarefas.spec.ts` fica vazio (CA-2).
   - **Depende de:** 3, 5, 6 e 7.
   - **Commit:** `feat(controllers): API entrega a página de teste`

9. ⬜ **Ligação com o navegador**
   - **Faz:** escreve `pagina.ts` (D-14 a D-16, D-22, D-24). Na abertura, ele chama `executar()` com `listar` e `all`. Um ouvinte no documento lê `data-acao` e `data-id`, chama `executar()` e põe o `desenhar()` nas três regiões. O diálogo abre com `showModal()` quando o estado pede confirmação, e "Cancelar" recebe o foco. Se o foco estava num botão da lista que sumiu, ele vai para "Suas tarefas". A lista de caminhos ganha `/pagina.js`.
   - **Arquivos:** `src/pagina/pagina.ts`, `src/controllers/pagina.ts` e `src/controllers/pagina.spec.ts`.
   - **Pronto quando:**
     - `npm run typecheck` aceita `pagina.ts` com as travas da tarefa 2;
     - `/pagina.js` responde com `text/javascript`, e o código passa no `node --check`;
     - CA-15, CA-32 e CA-34 ficam sem teste automático na ligação (D-22).
   - **Depende de:** 8.
   - **Commit:** `feat(pagina): ligação da página com o navegador`

10. ⬜ **Montagem e memória do projeto**
    - **Faz:** o log de subida ganha `pagina: 'http://localhost:3000/'` (seção 3 do plano). O `CLAUDE.md` ganha as duas linhas aprovadas na seção 7 do plano.
    - **Arquivos:** `src/index.ts` e `CLAUDE.md`.
    - **Pronto quando:**
      - com `npm run dev` no ar, o log mostra `pagina: 'http://localhost:3000/'`;
      - `curl -s -o /dev/null -w "%{http_code} %{content_type}" http://localhost:3000/` responde `200 text/html; charset=utf-8` (CA-1);
      - depois de `curl http://localhost:3000/cliente.js`, o log da API não tem `ExperimentalWarning` (D-23);
      - o `CLAUDE.md` tem as duas linhas da seção 7 do plano, com o texto aprovado.
    - **Depende de:** 9.
    - **Commit:** `feat(api): endereço da página no log e no CLAUDE.md`

11. ⬜ **Conferência final, diário, push e PR**
    - **Faz:** confere a rota DDD, a cobertura dos critérios e a ausência do nome da empresa. Escreve o episódio do `/implementar 003` no diário. Com o aval do Arthur, faz o push da branch e abre o PR. O merge é do Arthur.
    - **Arquivos:** `docs/video/notes.md`.
    - **Pronto quando:**
      - `git grep -n -E -o "DDD-[0-9]{3}: [^.]*" -- src | sort -t: -k3` lista 15 paradas, com a DDD-440 entre a DDD-430 e a DDD-510;
      - cada critério com teste automático aparece no nome de um teste com o prefixo `003/`;
      - a busca pelo nome da empresa, sem diferenciar maiúscula de minúscula, não acha nada nos arquivos nem nas mensagens de commit da branch (CA-30);
      - `npm run typecheck` e `npm test` estão verdes, sem `ExperimentalWarning` na saída;
      - a raiz do worktree não tem captura de tela nem a pasta `.playwright-mcp/` (R-6);
      - o PR está aberto, com contexto, mudanças e provas em português.
    - **Depende de:** 10.
    - **Commit:** `docs: episódio do /implementar 003 no diário`
    - **Depois do merge:** o `git pull` na pasta principal para, por causa das cópias da 003 sem commit e das mudanças no diário. O Arthur decide como limpar essas mudanças antes do pull.
    - **Se a 002 entrar antes no `main`:** a branch passa por rebase. O `package.json` fica com um `engines` só, e o diário fica com os episódios das duas frentes.
