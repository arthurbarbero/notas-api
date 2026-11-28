# 001 — Tarefas: gerenciamento de tarefas

⬜ pendente · 🚧 em andamento · ✅ pronta · ⛔ bloqueada

- **Base:** [spec.md](spec.md) e [plan.md](plan.md). Os códigos CA-n, D-n e R-n apontam para esses dois arquivos.
- **Pronto, em toda tarefa:** `npm run typecheck` e `npm test` verdes, e as paradas DDD da tarefa escritas com a regra de `.claude/rules/ddd-route.md`.
- **Um commit por tarefa** (princípio 10). O título sugerido segue o Conventional Commits.
- **Commit inaugural:** o repositório não tinha commit. Em 2026-11-28, o Arthur pediu um único commit inaugural, com as tarefas 1 a 13 juntas. Os títulos sugeridos ficam como registro de cada tarefa.

## Tarefas

1. ✅ **Domínio: esquemas e tipos da tarefa**
   - **Faz:** cria os esquemas e os tipos da seção 2 do plano: `TituloSchema`, `SituacaoSchema`, `IdDaTarefaSchema`, `TarefaSchema`, `FiltroSchema`, `IdEmTextoSchema` e `CorpoDeCriacaoSchema`.
   - **Arquivos:** `src/domain/tarefa.ts` e `src/domain/tarefa.spec.ts`.
   - **Paradas DDD:** DDD-110, DDD-120 e DDD-130.
   - **Pronto quando** os testes de `tarefa.spec.ts` passam:
     - o título com espaços nas pontas sai sem eles (CA-2);
     - título vazio, só com espaços ou ausente é recusado com "O título é obrigatório." (CA-3);
     - o título com 200 caracteres passa, e o de 201 é recusado com o limite (CA-1, CA-4);
     - um título que não é texto é recusado (CA-30);
     - sem filtro, o esquema devolve `all`, e `xyz` é recusado com os valores aceitos (CA-10);
     - o identificador `7` vira o número 7, e `007`, ` 7`, `0`, `-3`, `1.5` e `abc` são recusados (CA-30);
     - os corpos `{}`, `"abc"` e `[]` são recusados, e um campo a mais é descartado;
     - `npm run typecheck` não dá mais TS18003, porque `src/` ganha o primeiro arquivo.
   - **Depende de:** nenhuma.
   - **Commit:** `feat(domain): esquemas e tipos da tarefa`

2. ✅ **Domínio: erros previsíveis**
   - **Faz:** cria `TarefaNaoEncontrada` e `ArmazenamentoIndisponivel`, com os campos declarados no corpo da classe (D-15).
   - **Arquivos:** `src/domain/erros.ts` e `src/domain/erros.spec.ts`.
   - **Paradas DDD:** DDD-140.
   - **Pronto quando** os testes de `erros.spec.ts` passam:
     - `TarefaNaoEncontrada` traz o `id` e a mensagem "A tarefa 7 não foi encontrada.";
     - `ArmazenamentoIndisponivel` traz o `caminho`, o `cause` e a mensagem "Não foi possível acessar o arquivo de tarefas.";
     - as duas são `instanceof Error` e têm o `name` igual ao nome da classe.
   - **Depende de:** 1.
   - **Commit:** `feat(domain): erros de tarefa e de armazenamento`

3. ✅ **Persistência: interface, repositório em memória e contrato**
   - **Faz:** cria a interface `RepositorioDeTarefas` e o `EstadoDasTarefasSchema` (plano, seção 2). Cria o repositório em memória. Cria a suíte de contrato: uma função que recebe a fábrica do repositório e registra os testes comuns (D-9).
   - **Arquivos:** `src/store/repositorio.ts`, `src/store/repositorio-em-memoria.ts`, `src/store/repositorio.contrato.ts` e `src/store/repositorio-em-memoria.spec.ts`.
   - **Paradas DDD:** DDD-210 e DDD-220 em `repositorio.ts`; DDD-620 em `repositorio.contrato.ts`.
   - **Pronto quando** o contrato passa no repositório em memória:
     - os números crescem e não voltam depois de uma remoção (CA-6);
     - dois títulos iguais ganham números diferentes (CA-5);
     - `atualizar` troca a tarefa e mantém a posição dela;
     - `atualizar` e `remover` de uma tarefa que não existe devolvem `false`;
     - `listar` segue a ordem de criação e não traz a tarefa removida (CA-20).
   - **Depende de:** 1.
   - **Commit:** `feat(store): interface do repositório, versão em memória e contrato`

4. ✅ **Persistência: repositório em arquivo**
   - **Faz:** cria o `RepositorioEmArquivo` (D-5, D-6, D-12, D-13). A cada operação, ele lê o arquivo, valida o conteúdo com o esquema, muda o estado em memória e grava. A gravação usa um arquivo temporário e `rename`. Uma fila faz as operações da mesma instância rodarem uma de cada vez. Arquivo ausente vale como estado vazio, e a pasta nasce na primeira gravação. JSON quebrado, conteúdo fora do esquema e erro de leitura viram `ArmazenamentoIndisponivel`. O repositório só grava quando algo mudou.
   - **Arquivos:** `src/store/repositorio-em-arquivo.ts` e `src/store/repositorio-em-arquivo.spec.ts`.
   - **Paradas DDD:** DDD-230.
   - **Pronto quando** os testes passam, cada um numa pasta temporária:
     - o contrato da tarefa 3 passa também aqui;
     - sem arquivo, a lista vem vazia, e a primeira gravação cria a pasta e o arquivo (CA-26);
     - uma instância nova sobre o mesmo arquivo vê as mesmas tarefas (CA-25);
     - duas instâncias que se alternam sobre o mesmo arquivo guardam as duas mudanças (CA-27);
     - 20 criações simultâneas na mesma instância dão 20 números diferentes (RF-18);
     - JSON quebrado e JSON fora do esquema dão `ArmazenamentoIndisponivel` (CA-29);
     - nenhum arquivo temporário sobra na pasta.
   - **Depende de:** 2 e 3.
   - **Commit:** `feat(store): repositório em arquivo com troca atômica`

5. ✅ **Persistência: nova tentativa na troca do arquivo**
   - **Faz:** aplica a D-8. O construtor recebe `{ trocar }`, com o `rename` de `node:fs/promises` como padrão. Com `EPERM`, `EBUSY` ou `EACCES`, o repositório tenta de novo até 5 vezes, com 20 ms entre as tentativas. Se ainda falhar, apaga o temporário e lança `ArmazenamentoIndisponivel`. Outro erro falha na hora.
   - **Arquivos:** `src/store/repositorio-em-arquivo.ts` e `src/store/repositorio-em-arquivo.spec.ts`.
   - **Pronto quando** os testes passam com um `trocar` de teste:
     - com `EPERM` duas vezes e depois sucesso, a tarefa fica gravada;
     - com `EPERM` sempre, o erro é `ArmazenamentoIndisponivel`, e nenhum temporário sobra (CA-29);
     - com outro código de erro, a falha vem na primeira chamada, sem nova tentativa.
   - **Depende de:** 4.
   - **Commit:** `feat(store): nova tentativa na troca do arquivo`

6. ✅ **Serviço: casos de uso**
   - **Faz:** cria `criarTarefa`, `listarTarefas`, `buscarTarefa`, `concluirTarefa` e `removerTarefa`, com as assinaturas e as regras da seção 2 do plano (D-10, D-15).
   - **Arquivos:** `src/service/tarefas.ts` e `src/service/tarefas.spec.ts`.
   - **Paradas DDD:** DDD-310 em `tarefas.ts`; DDD-610 em `tarefas.spec.ts`.
   - **Pronto quando** os testes passam com o repositório em memória, cada um com o CA no nome:
     - a tarefa nasce `open` (CA-1), e títulos iguais ganham números diferentes (CA-5);
     - depois de uma remoção, a tarefa nova ganha um número novo (CA-6);
     - `all`, `open` e `done` filtram e mantêm a ordem (CA-7, CA-8, CA-9);
     - um filtro sem resultado devolve lista vazia (CA-11);
     - concluir uma tarefa aberta devolve a tarefa `done` (CA-12);
     - concluir uma tarefa já concluída devolve a tarefa sem chamar `atualizar`, conferido com `mock.method` (CA-13);
     - concluir e remover uma tarefa que não existe lançam `TarefaNaoEncontrada` (CA-14, CA-19);
     - remover devolve a tarefa, e ela some da lista (CA-20).
   - **Depende de:** 2 e 3.
   - **Commit:** `feat(service): casos de uso de tarefas`

7. ✅ **Borda HTTP: servidor, criar, listar e erros**
   - **Faz:** instala o axios em `devDependencies` (D-19). Cria `criarServidor({ repositorio })` com `node:http` (D-1). O corpo é lido com `json()` de `node:stream/consumers` (D-13). Entram as rotas `POST /tarefas` e `GET /tarefas`, o 404 de rota desconhecida, a tradução de erro da seção 3 do plano e os logs da D-14.
   - **Arquivos:** `src/controllers/tarefas.ts`, `src/controllers/tarefas.spec.ts`, `package.json` e `package-lock.json`.
   - **Paradas DDD:** DDD-410 e DDD-420.
   - **Pronto quando** os testes passam com o servidor na porta 0, o repositório em memória e o axios com `validateStatus: () => true`:
     - criar responde 201 e a tarefa `open` (CA-1), sem os espaços das pontas do título (CA-2);
     - título ausente, vazio ou só com espaços responde 400 com "O título é obrigatório." (CA-3);
     - título com 201 caracteres responde 400 com o limite (CA-4);
     - dois títulos iguais ganham números diferentes (CA-5);
     - listar sem filtro, com `all`, com `open`, com `done` e sem resultado responde 200 (CA-7 a CA-9, CA-11);
     - o filtro `xyz` responde 400 com os valores aceitos (CA-10);
     - um corpo que não é JSON responde 400 `entrada_invalida` (CA-30);
     - uma rota desconhecida responde 404 `rota_nao_encontrada`;
     - com um repositório de teste que sempre falha, a resposta é 500 `armazenamento_indisponivel` (CA-29).
   - **Depende de:** 6.
   - **Commit:** `feat(controllers): API de tarefas com criar e listar`

8. ✅ **Borda HTTP: concluir e remover**
   - **Faz:** cria as rotas `POST /tarefas/{id}/concluir` e `DELETE /tarefas/{id}` (D-20). O identificador passa pelo `IdEmTextoSchema`.
   - **Arquivos:** `src/controllers/tarefas.ts` e `src/controllers/tarefas.spec.ts`.
   - **Pronto quando** os testes passam:
     - concluir uma tarefa aberta responde 200 e a tarefa `done` (CA-12);
     - concluir de novo responde 200, e a tarefa continua `done` (CA-13);
     - concluir e remover uma tarefa que não existe respondem 404 `tarefa_nao_encontrada` (CA-14, CA-19);
     - remover uma tarefa aberta e uma concluída responde 204, sem pergunta (CA-15);
     - a listagem depois da remoção não traz a tarefa removida (CA-20);
     - o identificador `abc` responde 400 (CA-30).
   - **Depende de:** 7.
   - **Commit:** `feat(controllers): rotas de concluir e remover`

9. ✅ **Montagem da API e `.gitignore`**
   - **Faz:** cria `src/index.ts`. Ele monta o `RepositorioEmArquivo` com `TAREFAS_ARQUIVO` ou, sem ela, com `data/tarefas.json` na raiz do projeto, por `import.meta.dirname` (D-18). Depois, sobe a API na porta 3000 e registra a subida (D-14). O `.gitignore` ganha a linha `data/` (RF-19).
   - **Arquivos:** `src/index.ts` e `.gitignore`.
   - **Paradas DDD:** DDD-510.
   - **Pronto quando:**
     - com `npm run dev` no ar, `curl http://localhost:3000/tarefas` responde `[]`, e o arquivo ainda não existe;
     - `git check-ignore -v data/tarefas.json` mostra a regra `data/` (CA-28);
     - `src/index.ts` fica sem teste próprio, porque só liga peças já testadas (plano, seção 5).
   - **Depende de:** 5 e 8.
   - **Commit:** `feat(api): montagem da API com o arquivo de tarefas`

10. ✅ **Borda CLI: criar, listar, concluir e uso**
    - **Faz:** cria `src/cli.ts` (D-17). Ele monta o repositório como a tarefa 9, lê os argumentos, valida com os esquemas do domínio e chama o serviço. Entram os comandos `criar`, `listar` e `concluir`, a lista de comandos, a saída de erro, os códigos de saída da seção 3 do plano e os logs da D-14. Nos testes, `rodarCli()` roda `node --import tsx src/cli.ts` com `TAREFAS_ARQUIVO` numa pasta temporária.
    - **Arquivos:** `src/cli.ts` e `src/cli.spec.ts`.
    - **Paradas DDD:** DDD-430.
    - **Pronto quando** os testes passam, todos sem a API no ar (CA-22):
      - `criar Comprar pão` e `criar "  Comprar pão  "` mostram `Criada: #1 [aberta] Comprar pão` e saem com código 0 (CA-1, CA-2, CA-23);
      - `criar` sem título e com 201 caracteres mostram `Erro: …` e saem com código 1 (CA-3, CA-4);
      - `listar`, `listar all`, `listar open` e `listar done` mostram as tarefas certas, na ordem (CA-7 a CA-9);
      - sem tarefas, `listar` mostra `Nenhuma tarefa.` (CA-11);
      - `listar xyz` mostra os valores aceitos e sai com código 1 (CA-10);
      - `concluir` funciona com tarefa aberta, com tarefa concluída e recusa tarefa que não existe (CA-12 a CA-14);
      - `concluir abc` e `concluir 1 2` saem com código 1 (CA-30);
      - sem comando e com `apagar`, a CLI mostra a lista de comandos e sai com código 1 (CA-24);
      - com o arquivo quebrado, a CLI mostra `Erro: Não foi possível acessar o arquivo de tarefas.` e sai com código 1 (CA-29).
    - **Depende de:** 5, 6 e 9 (a linha `data/` do `.gitignore` vem antes do primeiro uso real da CLI).
    - **Commit:** `feat(cli): comandos criar, listar e concluir`

11. ✅ **Borda CLI: remover com confirmação**
    - **Faz:** cria o comando `remover` (RF-10). Ele busca a tarefa, mostra `Remover #1 "Comprar pão"? (s/N) ` e lê a resposta com `node:readline/promises`. Um `AbortSignal` ligado ao fechamento da entrada cancela a pergunta, e o cancelamento vale como não (R-3).
    - **Arquivos:** `src/cli.ts` e `src/cli.spec.ts`.
    - **Pronto quando** os testes passam:
      - para uma tarefa que existe, a pergunta mostra o número e o título (CA-16);
      - com `s` e com ` SIM `, a CLI mostra `Removida: …`, sai com código 0, e a tarefa some da lista (CA-17);
      - com `n`, com resposta vazia e com a entrada fechada sem resposta, a CLI mostra `Nada mudou.`, sai com código 0, e a tarefa continua (CA-18);
      - para uma tarefa que não existe, a CLI mostra `Erro: A tarefa 9 não foi encontrada.` e sai com código 1, sem pergunta (CA-19).
    - **Depende de:** 10.
    - **Commit:** `feat(cli): remover com confirmação`

12. ✅ **Testes entre canais**
    - **Faz:** acrescenta a `src/cli.spec.ts` os testes com os dois canais sobre o mesmo arquivo temporário. A API roda no processo do teste, com `criarServidor` e `RepositorioEmArquivo`. A CLI roda no processo filho. Não muda código de produção.
    - **Arquivos:** `src/cli.spec.ts`.
    - **Pronto quando** os testes passam:
      - a tarefa criada pela API aparece no `listar` da CLI, e a criada pela CLI aparece no `GET /tarefas`; o mesmo vale para concluir e remover (CA-21);
      - depois que a CLI termina, um servidor novo sobre o mesmo arquivo lista as mesmas tarefas (CA-25);
      - a CLI cria uma tarefa com a API no ar, depois a API cria outra, e as duas ficam (CA-27).
    - **Depende de:** 8 e 11.
    - **Commit:** `test: tarefas vistas pelos dois canais`

13. ✅ **Conferência final**
    - **Faz:** confere a rota DDD, a cobertura dos critérios e o uso real. Só muda código para fechar uma lacuna encontrada.
    - **Pronto quando:**
      - `git grep -n -E -o "DDD-[0-9]{3}: [^.]*" -- src | sort -t: -k3` lista as 14 paradas do plano, em ordem;
      - cada um dos 30 critérios de aceite aparece no nome de pelo menos um teste, menos o CA-28, que a tarefa 9 prova por comando;
      - `npm run typecheck` e `npm test` estão verdes;
      - com `npm run dev` num terminal, `npm run cli -- criar Comprar pão` no outro cria a tarefa, `curl http://localhost:3000/tarefas` mostra a tarefa, e `npm run cli -- remover 1` pede confirmação;
      - as saídas desses comandos estão no episódio do `/implementar`, em `docs/video/notes.md`.
    - **Depende de:** 9 e 12.
    - **Commit:** só se houver correção; o episódio do diário entra junto.
