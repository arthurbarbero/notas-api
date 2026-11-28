# 001 — Plano técnico: gerenciamento de tarefas

- **Fase:** plano. O Arthur seguiu para o `/tarefas` em 2026-11-28. As tarefas estão em [tasks.md](tasks.md).
- **Data:** 2026-11-28.
- **Base:** [spec.md](spec.md), com 20 requisitos e 30 critérios de aceite, e `specs/constitution.md`.
- **Decisões do Arthur nesta fase:** servidor `node:http`; situação com os valores `open` e `done`; o caso raro do RF-18 fica aceito, sem trava.
- **Ajustes do `/implementar`, aprovados pelo Arthur em 2026-11-28:** a mensagem do título que não é texto e o limite de 15 dígitos do identificador (seção 2).

## 1. Arquitetura

### Caminho de um pedido

```text
pedido HTTP ─► src/controllers/tarefas.ts ─┐
                                            ├─► src/service/tarefas.ts ─► src/store/ ─► data/tarefas.json
comando     ─► src/cli.ts ─────────────────┘
```

As três camadas usam os tipos e os esquemas de `src/domain/`. O domínio só importa o zod.

### Arquivos

| Camada | Arquivo | Mudança | O que faz |
|---|---|---|---|
| Domínio | `src/domain/tarefa.ts` | novo | Esquemas zod e tipos da tarefa, do filtro e das entradas. |
| Domínio | `src/domain/erros.ts` | novo | Erros previsíveis: `TarefaNaoEncontrada` e `ArmazenamentoIndisponivel`. |
| Persistência | `src/store/repositorio.ts` | novo | Interface `RepositorioDeTarefas` e esquema do arquivo. |
| Persistência | `src/store/repositorio-em-memoria.ts` | novo | Guarda o estado num objeto. Serve aos testes do serviço e da API. |
| Persistência | `src/store/repositorio-em-arquivo.ts` | novo | Uso real: a cada operação, lê o arquivo, muda o estado em memória e grava de volta. |
| Serviço | `src/service/tarefas.ts` | novo | Casos de uso: criar, listar, buscar, concluir e remover. |
| Borda HTTP | `src/controllers/tarefas.ts` | novo | `criarServidor()`: rotas, leitura do corpo, validação, tradução de erro e log. |
| Borda CLI | `src/cli.ts` | novo | Comandos, validação, confirmação, saída e código de saída. Também monta o repositório da CLI. |
| Montagem | `src/index.ts` | novo | Monta o repositório em arquivo e sobe a API na porta 3000. |
| Configuração | `.gitignore` | alterado | Entra a linha `data/` (RF-19). |
| Configuração | `package.json` | alterado | Entra `axios` em `devDependencies`. |
| Especificação | `spec.md` | alterado | Nota no RF-18 sobre o caso raro aceito. |

Os arquivos de teste estão na seção 5.

### Quem importa quem

- `src/domain/` importa só o zod.
- `src/store/` importa o domínio.
- `src/service/` importa o domínio e a interface de `src/store/repositorio.ts`. Nunca importa uma implementação, `src/controllers/` ou `src/cli.ts`.
- `src/controllers/` importa o serviço e o domínio. Não importa `src/store/`.
- `src/index.ts` e `src/cli.ts` montam as peças. Só eles criam um `RepositorioEmArquivo`.

### Paradas da rota DDD

`src/` ainda não existe, então a rota começa aqui. O `/implementar` escreve cada parada no lugar indicado, com a regra de `.claude/rules/ddd-route.md`.

| Parada | Conceito | Onde |
|---|---|---|
| DDD-110 | Linguagem ubíqua | topo de `src/domain/tarefa.ts` |
| DDD-120 | Objeto de valor | `TituloSchema` |
| DDD-130 | Entidade | `TarefaSchema` |
| DDD-140 | Erro de domínio | `src/domain/erros.ts` |
| DDD-210 | Repositório | `src/store/repositorio.ts` |
| DDD-220 | Identidade dada pelo repositório | `adicionar()` |
| DDD-230 | Implementação trocável | `src/store/repositorio-em-arquivo.ts` |
| DDD-310 | Serviço de aplicação | `src/service/tarefas.ts` |
| DDD-410 | Validação na fronteira | `src/controllers/tarefas.ts` |
| DDD-420 | Tradução de erro na borda | `src/controllers/tarefas.ts` |
| DDD-430 | Duas bordas, um domínio | `src/cli.ts` |
| DDD-510 | Montagem | `src/index.ts` |
| DDD-610 | Teste como especificação | `src/service/tarefas.spec.ts` |
| DDD-620 | Teste de contrato | `src/store/repositorio.contrato.ts` |

## 2. Modelo de dados

### Domínio: `src/domain/tarefa.ts`

```ts
export const TituloSchema = z
  .string({
    error: (problema) => (problema.input === undefined ? 'O título é obrigatório.' : 'O título deve ser um texto.'),
  })
  .trim()
  .min(1, { error: 'O título é obrigatório.' })
  .max(200, { error: 'O título tem no máximo 200 caracteres.' })
  .brand<'Titulo'>()
export type Titulo = z.infer<typeof TituloSchema>

export const SituacaoSchema = z.enum(['open', 'done'])
export type Situacao = z.infer<typeof SituacaoSchema>

export const IdDaTarefaSchema = z.number().int().positive()
export type IdDaTarefa = z.infer<typeof IdDaTarefaSchema>

export const TarefaSchema = z.object({
  id: IdDaTarefaSchema,
  titulo: TituloSchema,
  situacao: SituacaoSchema,
})
export type Tarefa = Readonly<z.infer<typeof TarefaSchema>>

export const FiltroSchema = z
  .enum(['all', 'open', 'done'], { error: 'O filtro aceita all, open ou done.' })
  .default('all')
export type Filtro = z.infer<typeof FiltroSchema>

export const IdEmTextoSchema = z
  .string({ error: 'O identificador é obrigatório.' })
  .regex(/^[1-9][0-9]{0,14}$/, { error: 'O identificador é um número inteiro positivo.' })
  .transform(Number)
  .pipe(IdDaTarefaSchema)

export const CorpoDeCriacaoSchema = z.object(
  { titulo: TituloSchema },
  { error: 'O corpo deve ser um objeto com o campo titulo.' },
)
```

- `.brand<'Titulo'>()` marca o tipo: só um texto que passou pelo esquema vira `Titulo`. O compilador recusa um texto qualquer onde se espera um título.
- Título ausente recebe "O título é obrigatório.". Título que não é texto, como um número, recebe "O título deve ser um texto.".
- `IdEmTextoSchema` lê o identificador que chega como texto, na rota HTTP e na CLI. Ele recusa `007`, ` 7`, `0`, `-3`, `1.5` e `abc`. Ele aceita até 15 dígitos: todo número desse tamanho é inteiro seguro no JavaScript, e a mensagem continua em português.
- `CorpoDeCriacaoSchema` descarta campos a mais no corpo.

### Erros: `src/domain/erros.ts`

| Classe | Campos | Mensagem | API | CLI |
|---|---|---|---|---|
| `TarefaNaoEncontrada` | `id` | "A tarefa 7 não foi encontrada." | 404 | `Erro: …` e código 1 |
| `ArmazenamentoIndisponivel` | `caminho` e `cause` | "Não foi possível acessar o arquivo de tarefas." | 500 | `Erro: …`, código 1 e log |

As duas classes estendem `Error` e declaram os campos no corpo da classe (D-15).

### Persistência: `src/store/repositorio.ts`

```ts
export interface RepositorioDeTarefas {
  adicionar(montar: (id: IdDaTarefa) => Tarefa): Promise<Tarefa>
  atualizar(tarefa: Tarefa): Promise<boolean>
  buscar(id: IdDaTarefa): Promise<Tarefa | undefined>
  listar(): Promise<Tarefa[]>
  remover(id: IdDaTarefa): Promise<boolean>
}

export const EstadoDasTarefasSchema = z.object({
  proximoId: IdDaTarefaSchema,
  tarefas: z.array(TarefaSchema),
})
export type EstadoDasTarefas = z.infer<typeof EstadoDasTarefasSchema>
```

O contrato vale para as duas implementações:

- `adicionar()` pega o próximo identificador, chama `montar` com ele e guarda a tarefa no fim da lista. Tudo acontece numa operação só.
- `proximoId` só cresce. Um identificador removido não volta (RF-4).
- `atualizar()` troca a tarefa de mesmo identificador e mantém a posição dela. Devolve `false` se a tarefa não existe.
- `listar()` devolve as tarefas na ordem de criação.
- `remover()` devolve `false` se a tarefa não existe.

Exemplo de `data/tarefas.json`:

```json
{
  "proximoId": 4,
  "tarefas": [
    { "id": 1, "titulo": "Comprar pão", "situacao": "done" },
    { "id": 3, "titulo": "Pagar a luz", "situacao": "open" }
  ]
}
```

### Serviço: `src/service/tarefas.ts`

```ts
export type DependenciasDoServico = { repositorio: RepositorioDeTarefas }

export async function criarTarefa(titulo: Titulo, { repositorio }: DependenciasDoServico): Promise<Tarefa>
export async function listarTarefas(filtro: Filtro, { repositorio }: DependenciasDoServico): Promise<Tarefa[]>
export async function buscarTarefa(id: IdDaTarefa, { repositorio }: DependenciasDoServico): Promise<Tarefa>
export async function concluirTarefa(id: IdDaTarefa, { repositorio }: DependenciasDoServico): Promise<Tarefa>
export async function removerTarefa(id: IdDaTarefa, { repositorio }: DependenciasDoServico): Promise<Tarefa>
```

| Caso de uso | Regra |
|---|---|
| `criarTarefa` | Monta `{ id, titulo, situacao: 'open' }` dentro de `adicionar()`. Toda tarefa nasce `open` (RF-4). |
| `listarTarefas` | `all` devolve tudo. `open` e `done` comparam com a situação (RF-5, RF-6). |
| `buscarTarefa` | Lança `TarefaNaoEncontrada` se a tarefa não existe. A CLI chama antes de pedir a confirmação. |
| `concluirTarefa` | Lança `TarefaNaoEncontrada`. Se a tarefa já está `done`, devolve a tarefa sem gravar (RF-8). |
| `removerTarefa` | Lança `TarefaNaoEncontrada`. Devolve a tarefa removida (RF-9). |

## 3. Contratos

### API

A base é `http://localhost:3000`. O corpo da resposta é JSON em UTF-8.

| Rota | Entrada | Sucesso | Falhas |
|---|---|---|---|
| `POST /tarefas` | corpo `{ "titulo": "..." }` | `201` e a tarefa | `400`, `500` |
| `GET /tarefas?filtro=all\|open\|done` | `filtro` opcional, padrão `all` | `200` e a lista, que pode ser `[]` | `400`, `500` |
| `POST /tarefas/{id}/concluir` | `id` na rota | `200` e a tarefa, também se ela já estava `done` | `400`, `404`, `500` |
| `DELETE /tarefas/{id}` | `id` na rota | `204`, sem corpo | `400`, `404`, `500` |
| qualquer outra rota ou método | — | — | `404` |

Tarefa: `{ "id": 1, "titulo": "Comprar pão", "situacao": "open" }`.

Erro: `{ "erro": "<código>", "mensagem": "<texto em português>" }`.

| Caso | Status | `erro` | `mensagem` |
|---|---|---|---|
| Corpo que não é JSON | 400 | `entrada_invalida` | "O corpo do pedido não é um JSON válido." |
| Esquema recusou título, corpo, filtro ou identificador | 400 | `entrada_invalida` | as mensagens do esquema, juntas |
| `TarefaNaoEncontrada` | 404 | `tarefa_nao_encontrada` | "A tarefa 7 não foi encontrada." |
| Rota ou método desconhecido | 404 | `rota_nao_encontrada` | "A rota GET /x não existe." |
| `ArmazenamentoIndisponivel` | 500 | `armazenamento_indisponivel` | "Não foi possível acessar o arquivo de tarefas." |
| Qualquer outro erro | 500 | `erro_interno` | "Erro interno." |

Exemplo:

```text
POST /tarefas   {"titulo": "  Comprar pão  "}
→ 201           {"id": 1, "titulo": "Comprar pão", "situacao": "open"}

POST /tarefas/9/concluir
→ 404           {"erro": "tarefa_nao_encontrada", "mensagem": "A tarefa 9 não foi encontrada."}
```

### CLI

A chamada é `npm run cli -- <comando> [argumentos]`.

| Comando | Saída | Código |
|---|---|---|
| `criar <título>` | `Criada: #1 [aberta] Comprar pão` | 0 |
| `listar [all\|open\|done]` | uma linha por tarefa, como `#1 [aberta] Comprar pão`; sem tarefas, `Nenhuma tarefa.` | 0 |
| `concluir <id>` | `Concluída: #1 Comprar pão` | 0 |
| `remover <id>` | pergunta `Remover #1 "Comprar pão"? (s/N) `; com `s` ou `sim`, `Removida: #1 Comprar pão`; com outra resposta, `Nada mudou.` | 0 |
| sem comando ou comando desconhecido | lista de comandos, na saída de erro | 1 |
| qualquer recusa | `Erro: <mensagem>`, na saída de erro | 1 |

- `criar` junta com um espaço as palavras que vêm depois do comando. `criar Comprar pão` e `criar "Comprar pão"` dão o mesmo título.
- `listar`, `concluir` e `remover` aceitam um argumento só. Argumento a mais é recusado.
- A resposta afirmativa é `s` ou `sim`, sem diferença entre maiúscula e minúscula. Espaços nas pontas não contam. Outra resposta, resposta vazia ou entrada fechada valem como não.
- Para pessoas, a situação aparece em português: `open` vira "aberta", e `done` vira "concluída".
- A CLI recusa a tarefa que não existe antes de fazer a pergunta (CA-19).

Lista de comandos:

```text
Uso: npm run cli -- <comando>
  criar <título>           cria uma tarefa
  listar [all|open|done]   lista as tarefas (padrão: all)
  concluir <id>            conclui uma tarefa
  remover <id>             remove uma tarefa, depois de confirmar
```

### Variável de ambiente

- `TAREFAS_ARQUIVO`: caminho do arquivo de tarefas, para a API e para a CLI. Sem ela, o caminho é `data/tarefas.json`, na raiz do projeto.

## 4. Decisões e trade-offs (o que se ganha e o que se paga)

- **D-1. Servidor `node:http` (decisão do Arthur).** Não entra dependência nova, e a borda HTTP fica toda à vista para a rota DDD. **Custo:** rotas e leitura do corpo feitas à mão, sem limite de tamanho do corpo (R-5).
- **D-2. Situação `open` e `done` (decisão do Arthur).** O valor da situação é o próprio valor do filtro, então listar compara um valor só. **Custo:** o JSON mostra valores em inglês; o português fica no texto para pessoas.
- **D-3. Identificador sequencial: 1, 2, 3…** É curto para digitar na CLI. O arquivo guarda `proximoId`, que só cresce, então um identificador removido não volta (RF-4). **Custo:** depende do contador no arquivo. Um identificador aleatório (UUID) dispensaria o contador, mas é longo para digitar.
- **D-4. Identidade dada pelo repositório, numa operação só.** O serviço entrega a regra de nascimento (`montar`), e o repositório põe o número. Assim, o número e a gravação não se separam. **Custo:** uma função como parâmetro, um pouco mais abstrata que `proximoId()` seguido de `salvar()`.
- **D-5. Persistência em memória com o arquivo `data/tarefas.json`.** A cada operação, o repositório lê o arquivo, muda o estado em memória, grava um arquivo temporário e troca o antigo pelo novo com `rename`. A API não guarda nada entre um pedido e outro, então vê o que a CLI gravou (CA-21, CA-27). Se o programa para no meio, o arquivo antigo continua inteiro. **Custo:** cada pedido lê o arquivo inteiro, o que não pesa numa lista pessoal.
- **D-6. Fila dentro de cada processo.** As operações de um mesmo repositório rodam uma de cada vez. Dois pedidos HTTP simultâneos não se sobrescrevem. O repositório só grava quando algo mudou. **Custo:** nenhum que se perceba nesta escala.
- **D-7. Caso raro do RF-18 aceito, sem trava de arquivo (decisão do Arthur).** Ver R-1.
- **D-8. Nova tentativa na troca do arquivo.** No Windows, o `rename` falha com `EPERM` quando o arquivo está aberto (R-2). O repositório tenta de novo até 5 vezes, com 20 ms entre as tentativas. Se ainda falhar, apaga o temporário e lança `ArmazenamentoIndisponivel` (CA-29). A função de troca entra pelo construtor, para o teste simular a falha sem depender de tempo. **Custo:** cerca de 100 ms de espera no pior caso.
- **D-9. Duas implementações do repositório, com a mesma suíte de contrato.** O serviço e a API são testados sem disco, e a rota DDD mostra a persistência atrás da interface. **Custo:** um arquivo a mais em `src/store/`, usado só pelos testes.
- **D-10. Domínio com tipos e esquemas; regras no serviço.** É a divisão do `CLAUDE.md` e de `.claude/rules/service.md`. As regras desta funcionalidade cabem nos casos de uso: a tarefa nasce `open`, concluir aceita repetição e o filtro compara a situação.
- **D-11. `ArmazenamentoIndisponivel` mora no domínio.** A borda HTTP traduz esse erro sem importar de `src/store/`, e as camadas não pulam. **Custo:** o domínio declara um erro técnico, mas continua sem fazer IO.
- **D-12. Validação na fronteira (princípio 2).** As bordas chamam os esquemas do domínio antes do serviço. O conteúdo do arquivo também passa pelo esquema ao ser lido. Arquivo fora do esquema vira `ArmazenamentoIndisponivel`.
- **D-13. `.catch()` em vez de `try/catch` (princípio 4).** O corpo HTTP é lido com `json()` de `node:stream/consumers`, que rejeita JSON quebrado. A leitura do arquivo usa `.then()` e `.catch()`.
- **D-14. Logs só nas bordas, um por falha.** O formato é `{ mensagem, content: { ...dados usados, erro } }`: `console.warn` para recusa (status 4xx) e `console.error` para falha do servidor (status 5xx). Na CLI, uma recusa comum só mostra `Erro: <mensagem>`. Arquivo inacessível e erro inesperado também geram o log. A API registra a subida com `console.info`. Domínio e serviço não fazem log.
- **D-15. Estilo da constituição.** Os parâmetros vêm primeiro, e as dependências desestruturadas vêm por último (`{ repositorio }: DependenciasDoServico`). Objetos são montados com `as Tipo`. Nunca há `return await`. Não há `enum` nem propriedade declarada no parâmetro do construtor: é a sintaxe que o Node consegue apagar sozinho (princípio 5).
- **D-16. Funções de reaproveitamento (princípio 6).** Só entram rotinas grandes usadas em mais de um lugar: a leitura e a alteração do arquivo no repositório, a tradução de erro da API, a saída de erro da CLI, a suíte de contrato e o `rodarCli()` dos testes da CLI.
- **D-17. `src/cli.ts` faz a borda e a montagem da CLI, e os testes rodam o processo de verdade.** Isso mantém a estrutura do `CLAUDE.md`, sem pasta nova. **Custo:** o tsx leva cerca de 130 ms para subir um script vazio nesta máquina (medido: 143, 124 e 126 ms).
- **D-18. Caminho padrão preso à raiz do projeto, com `import.meta.dirname`.** A CLI e a API usam o mesmo arquivo, de qualquer pasta. `TAREFAS_ARQUIVO` troca o caminho, e os testes usam isso.
- **D-19. axios em `devDependencies`.** A constituição pede axios, e o único cliente HTTP do projeto são os testes da API.
- **D-20. Conclusão em `POST /tarefas/{id}/concluir`.** A rota usa o verbo do domínio, e a repetição é segura por regra do servidor (RF-8). **Custo:** o método `PUT` sinalizaria essa segurança no próprio HTTP, mas a rota ficaria menos clara.
- **D-21. O título conta caracteres como o JavaScript conta (`length`).** **Custo:** um emoji pode contar 2.

## 5. Estratégia de testes (node:test)

- As ferramentas são `node:test` (`describe`, `it`, `before`, `after`) e `node:assert/strict`, pelo `npm test`.
- Cada teste cita no nome o critério que prova, como `it('CA-13: concluir tarefa já concluída responde com sucesso')`.
- Os testes só tocam o disco em pasta temporária (`mkdtemp` em `os.tmpdir()`), apagada no `after`.
- Nenhum teste espera por tempo. A falha do `rename` é simulada pela função injetada (D-8).
- A ordem de construção é: domínio, persistência, serviço, API e CLI.
- `npm run typecheck` e `npm test` ficam verdes ao fim de cada tarefa (princípio 7).

| Arquivo | O que prova | Critérios |
|---|---|---|
| `src/domain/tarefa.spec.ts` | Título com espaços, vazio, ausente, que não é texto, com 200 e com 201 caracteres; filtro padrão e filtro inválido; identificador em texto. | CA-1 a CA-4, CA-10, CA-30 |
| `src/store/repositorio.contrato.ts` | Suíte comum às duas implementações: números crescentes e sem repetição depois de remover; títulos repetidos; `atualizar` e `remover` de tarefa que não existe; ordem de criação. Não roda sozinha: as duas specs abaixo a chamam. | CA-5, CA-6, CA-20 |
| `src/store/repositorio-em-memoria.spec.ts` | Roda o contrato. | — |
| `src/store/repositorio-em-arquivo.spec.ts` | Roda o contrato. Arquivo ausente: lista vazia e arquivo criado na primeira gravação. Nova instância no mesmo arquivo vê as tarefas. Duas instâncias se alternando guardam as duas mudanças. 20 criações simultâneas dão 20 números diferentes. JSON quebrado ou fora do esquema: `ArmazenamentoIndisponivel`. `EPERM` duas vezes e depois sucesso: grava. `EPERM` sempre: erro, e nenhum temporário sobra. | CA-25, CA-26, CA-27, CA-29 |
| `src/service/tarefas.spec.ts` | Com o repositório em memória: a tarefa nasce `open`; filtros e ordem; concluir tarefa aberta e tarefa concluída; tarefa que não existe; remover devolve a tarefa. | CA-1, CA-5 a CA-9, CA-11 a CA-14, CA-19, CA-20 |
| `src/controllers/tarefas.spec.ts` | Servidor na porta 0 e axios com `validateStatus: () => true`. Status e corpo de cada rota e de cada erro da seção 3. Um repositório de teste que sempre falha prova o 500. | CA-1 a CA-5, CA-7 a CA-15, CA-19, CA-20, CA-29, CA-30 |
| `src/cli.spec.ts` | Processo de verdade (`node --import tsx src/cli.ts`) com `TAREFAS_ARQUIVO` numa pasta temporária. Saídas e códigos; confirmação com `s`, `sim`, `n`, resposta vazia e entrada fechada; uso sem comando e com comando desconhecido; arquivo quebrado. Também os testes entre canais: a API roda no processo do teste, e a CLI no processo filho, sobre o mesmo arquivo. | CA-1 a CA-4, CA-7 a CA-14, CA-16 a CA-19, CA-21 a CA-25, CA-27, CA-29, CA-30 |
| Comando, sem teste | `git check-ignore -v data/tarefas.json` mostra a regra `data/` do `.gitignore`. | CA-28 |

`src/index.ts` não tem teste próprio, porque só liga peças que já têm teste. A prova dele é subir a API com `npm run dev` e chamar `GET /tarefas`.

## 6. Riscos

| Risco | Prova | O que o plano faz |
|---|---|---|
| **R-1.** Caso raro do RF-18 | Decisão do Arthur, sem teste. | Se a CLI e a API gravam no mesmo instante, uma mudança pode se perder. O risco fica aceito, com nota no RF-18 da spec. |
| **R-2.** `rename` no Windows | Com o arquivo aberto para leitura no mesmo processo, o `rename` deu `EPERM`, e o conteúdo antigo ficou intacto. | Nova tentativa (D-8). |
| **R-3.** Confirmação com a entrada fechada | Sem sinal, `rl.question()` não termina: o Node avisa "unsettled top-level await" e sai com código 13. Com um `AbortSignal` ligado ao fechamento da entrada, a pergunta é cancelada, e o código é 0. | A CLI usa o sinal e trata o cancelamento como não (CA-18). |
| **R-4.** Node 24 nesta máquina, Node 22 no projeto | `node --version` dá v24.14.1. | Uma API nova demais passaria nos testes daqui e falharia no Node 22. Antes de usar uma API do Node, confira na documentação a versão em que ela entrou. |
| **R-5.** Corpo HTTP sem limite | Sem teste. | Um corpo enorme ocupa a memória da API. O uso é local, e o limite fica fora do escopo. |
| **R-6.** Arquivo editado à mão | Sem teste. | Se o JSON quebra, toda operação é recusada (CA-29) até alguém consertar o arquivo. O log mostra o caminho. |

Outras provas feitas para este plano, com scripts descartáveis fora do repositório:

- zod 4.6.7: o `trim` roda antes do `min` e do `max`. O título com 200 caracteres passa, e o de 201 é recusado. As mensagens saem em português, como definidas. `007` e ` 7` são recusados como identificador.
- `import.meta.dirname` funciona com o tsx.
- `json()` de `node:stream/consumers` rejeita JSON quebrado com `SyntaxError`.

## 7. Pontos para decisão humana

Os dois pontos foram resolvidos em 2026-11-28:

1. **Plano:** o Arthur seguiu para o `/tarefas`.
2. **Linha do servidor no `CLAUDE.md`:** com o aval do Arthur, a linha do HTTP agora diz "HTTP: servidor `node:http` (spec 001); axios como cliente, nos testes da API."
