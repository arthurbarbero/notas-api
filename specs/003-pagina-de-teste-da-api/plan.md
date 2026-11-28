# 003 — Plano técnico: página de teste da API

- **Fase:** plano. O Arthur respondeu aos pontos abertos em 2026-11-28 (seção 7). As tarefas estão em [tasks.md](tasks.md).
- **Data:** 2026-11-28.
- **Base:** [spec.md](spec.md), com 27 requisitos e 35 critérios de aceite, e `specs/constitution.md`.
- **Nomes:** RF-n e CA-n são da spec 003; D-n e R-n são deste plano. Os da spec 001 aparecem como 001/CA-n e 001/D-n.
- **Decisões do Arthur nesta fase:** tom A, `#89CFF0`, e brilho forte no botão principal, no foco e no filtro ativo, com o título no médio. A API apaga os tipos com `stripTypeScriptTypes`, e as fontes ficam no repositório. No tom, o Arthur marcou primeiro o B, que a IA recomendou, e depois escreveu "Pode ser o A".
- **Revisão do Arthur, em 2026-11-28:** o `CLAUDE.md` muda, e a ligação com o DOM fica sem teste automático. O aviso experimental fica escondido, e o Node mínimo é 22.13.
- **Ajuste da IA no `/implementar`, em 2026-11-28:** na tabela de ações, `listar` só troca o filtro junto com a lista. A tabela dizia que o filtro sempre mudava. Sem resposta da API, a lista antiga ficaria sob o filtro novo, contra a D-13.

## 1. Arquitetura

### Caminho de um pedido

```text
navegador ── GET /, /estilo.css, /*.js, /fontes/* ──► src/controllers/pagina.ts ──► arquivos de src/pagina/
    │
    └── fetch /tarefas… ──► src/controllers/tarefas.ts ──► src/service/tarefas.ts ──► src/store/
```

A página roda no navegador e só conversa com as quatro rotas de tarefas. A API entrega os arquivos da página a partir de uma lista fixa. Domínio, serviço e repositório não mudam.

### Arquivos

| Lugar | Arquivo | Mudança | O que faz |
|---|---|---|---|
| Página | `src/pagina/index.html` | novo | Esqueleto: barra superior, tela de tarefas, campos livres, painel de pedidos e diálogo de confirmação. |
| Página | `src/pagina/estilo.css` | novo | Variáveis de cor e de brilho, fontes, componentes, foco, larguras e redução de movimento. |
| Página | `src/pagina/cliente.ts` | novo | Linguagem publicada: os tipos do JSON da API e `fazerPedido()`, que faz um pedido e devolve o registro. Não toca o DOM. |
| Página | `src/pagina/tela.ts` | novo | Estado da tela, `executar()` para as ações e `desenhar()` para o HTML das regiões. Não toca o DOM. |
| Página | `src/pagina/pagina.ts` | novo | Liga a tela ao DOM: eventos, regiões, diálogo e foco. É o único arquivo que usa `document`. |
| Página | `src/pagina/fontes/montserrat.woff2` e `roboto-flex.woff2` | novo | Fontes da identidade, só com os caracteres latinos: 37,9 KB e 34,7 KB. |
| Página | `src/pagina/fontes/OFL-montserrat.txt` e `OFL-roboto-flex.txt` | novo | Texto da licença SIL OFL 1.1 de cada fonte. A licença exige o texto junto da cópia. |
| Borda HTTP | `src/controllers/pagina.ts` | novo | `entregarArquivoDaPagina()`: lista fixa de caminhos, tipo de conteúdo, cabeçalhos de segurança e tipos apagados nos `.ts`. |
| Borda HTTP | `src/controllers/tarefas.ts` | alterado | Antes do 404, `atender()` passa o `GET` para `entregarArquivoDaPagina()`. As quatro rotas não mudam. |
| Montagem | `src/index.ts` | alterado | O log de subida também mostra o endereço da página. |
| Configuração | `tsconfig.json` | alterado | Entram `verbatimModuleSyntax` e `erasableSyntaxOnly` (D-6). |
| Configuração | `package.json` | alterado | Os scripts `dev` e `test` ganham `--disable-warning=ExperimentalWarning` (D-23). O `engines` fica `>=22.13`: muda, se a spec 002 já o criou, ou nasce assim (R-2). |
| Memória do projeto | `CLAUDE.md` | alterado (aprovado) | A estrutura cita `src/pagina/`, e o comando `dev` cita a página. A mudança entra junto com a pasta, para o `CLAUDE.md` não citar uma pasta que não existe. |
| Especificação | `spec.md` | alterado | O cabeçalho aponta para este plano. |

Os arquivos de teste estão na seção 5.

### Quem importa quem

- `src/pagina/` não importa nada de fora da própria pasta. `cliente.ts` não importa nada, `tela.ts` importa `cliente.ts`, e `pagina.ts` importa os dois.
- `src/controllers/pagina.ts` importa só módulos `node:`. Ele lê os arquivos de `src/pagina/` como texto ou bytes, mas não os importa como código.
- `src/controllers/tarefas.ts` passa a importar `src/controllers/pagina.ts`.
- Domínio, serviço e repositório não mudam, e nenhum deles conhece a página.

### Paradas da rota DDD

A rota atual tem 14 paradas (prova na seção 6). Este plano acrescenta uma:

| Parada | Conceito | Onde |
|---|---|---|
| DDD-440 | Linguagem publicada | topo de `src/pagina/cliente.ts` |

Texto proposto, com 2 linhas:

```ts
// DDD-440: Linguagem publicada. O JSON das quatro rotas é o contrato da API com quem está fora dela.
// A página conhece só esse contrato: declara os próprios tipos, não importa o domínio e deixa as regras para a API.
```

A parada fica na estação 400 porque trata da fronteira. Ela mostra o outro lado da validação (DDD-410) e da tradução de erro (DDD-420).

## 2. Modelo de dados

### Linguagem publicada: `src/pagina/cliente.ts`

```ts
export type TarefaDaApi = { id: number; titulo: string; situacao: 'open' | 'done' }
export type ErroDaApi = { erro: string; mensagem: string }

export type Pedido = { metodo: 'GET' | 'POST' | 'DELETE'; caminho: string; corpo?: string }
export type Resposta = { status: number; textoDoStatus: string; corpo: string; dados: unknown }
export type Registro = { pedido: Pedido; resposta?: Resposta; tempoEmMs: number }

export type DependenciasDoCliente = { fetch: typeof globalThis.fetch; agora: () => number }

export async function fazerPedido(pedido: Pedido, { fetch, agora }: DependenciasDoCliente): Promise<Registro>
```

- `fazerPedido()` manda `content-type: application/json` só quando há corpo. O tempo vai de antes do `fetch` até o fim da leitura do corpo.
- `corpo` é o texto recebido. `dados` é esse texto lido como JSON, ou `undefined` quando não há corpo ou o corpo não é JSON.
- Sem `resposta`, a API não respondeu, e o `fetch` rejeitou. O `.catch()` do `fetch` transforma a falha em registro, sem `try/catch` (princípio 4).
- No navegador, `fetch` é o do navegador, e `agora` é `performance.now`. Nos testes, os dois são falsos.

### Estado da tela: `src/pagina/tela.ts`

```ts
export type Filtro = 'all' | 'open' | 'done'

export type Estado = Readonly<{
  filtro: Filtro
  tarefas: readonly TarefaDaApi[]
  registros: readonly Registro[]
  aviso?: string
  confirmacao?: { id: string; titulo?: string }
}>

export type Acao =
  | { tipo: 'listar'; filtro: Filtro }
  | { tipo: 'listarLivre'; filtro: string }
  | { tipo: 'criar'; titulo: string }
  | { tipo: 'concluir'; id: string }
  | { tipo: 'pedirRemocao'; id: string }
  | { tipo: 'confirmarRemocao' }
  | { tipo: 'desistirDaRemocao' }
  | { tipo: 'limparPainel' }

export async function executar(estado: Estado, acao: Acao, { fetch, agora }: DependenciasDoCliente): Promise<Estado>
export function desenhar(estado: Estado): { lista: string; painel: string; aviso: string; confirmacao: string }
```

- `registros` guarda o pedido mais novo primeiro. O estado inicial tem o filtro `all` e as listas vazias.
- O `id`, o `filtro` livre e o `titulo` das ações são texto, como a pessoa digitou (RF-5).
- `aviso` guarda a `mensagem` da última recusa da API ou o texto da falha de conexão. Um pedido que dá certo apaga o aviso.

| Ação | Pedidos | Efeito no estado |
|---|---|---|
| `listar` | `GET /tarefas?filtro=<filtro>` | Com 200 e uma lista, troca o filtro e as tarefas. Sem isso, os dois ficam como estavam (D-13). |
| `listarLivre` | `GET /tarefas?filtro=<texto>` | Só o registro e o aviso. A lista não muda (D-13). |
| `criar` | `POST /tarefas`; depois de um 2xx, `GET` com o filtro atual | Registros, aviso e, depois do `GET`, as tarefas. |
| `concluir` | `POST /tarefas/<id>/concluir`; depois de um 2xx, `GET` | Igual a `criar`. |
| `pedirRemocao` | nenhum | `confirmacao` recebe o id e, se uma tarefa da lista tem esse id, o título dela. |
| `confirmarRemocao` | `DELETE /tarefas/<id>`; depois de um 2xx, `GET` | `confirmacao` some. O resto é igual a `criar`. |
| `desistirDaRemocao` | nenhum | `confirmacao` some. |
| `limparPainel` | nenhum | `registros` fica vazio. |

`desenhar()` devolve o HTML de quatro regiões:

| Região | Conteúdo |
|---|---|
| `lista` | Uma linha por tarefa: `#id`, título e situação em português ("aberta" ou "concluída"). "Concluir" só na aberta e "Remover" em todas. Sem tarefas: "Não há tarefas com esse filtro." |
| `painel` | Um registro por pedido, do mais novo ao mais antigo. Cada um tem método, caminho, status, texto do status, rótulo, tempo em ms e os dois corpos. |
| `aviso` | O texto do aviso, ou nada. |
| `confirmacao` | "Remover a tarefa #3, “Comprar pão”?" ou, sem título, "Remover a tarefa #abc?". |

- No painel, o rótulo é "sucesso", "erro" ou "sem resposta". O corpo recebido tem recuo de 2 espaços. Sem corpo, o painel diz "Sem corpo.", e o painel vazio diz "Nenhum pedido ainda.".
- Todo valor que entra no HTML passa pelo modelo `html`, que escapa `&`, `<`, `>`, `"` e `'` (D-9).

### Variáveis visuais: `src/pagina/estilo.css`

Os contrastes seguem a fórmula do WCAG 2 e saíram do script da seção 6.

| Variável | Valor | Uso | Contraste: fundo · cartão · barra |
|---|---|---|---|
| `--cor-fundo` | `#222225` | Fundo da página, a faixa escura da referência. | — |
| `--cor-superficie` | `#2A2A2F` | Cartões. | — |
| `--cor-barra` | `#18181B` | Barra superior, registros do painel e diálogo. | — |
| `--cor-borda` | `#393945` | Bordas. É a borda escura das variáveis da referência. | — |
| `--cor-texto` | `#FCFCFC` | Títulos e texto forte. | 15,47 · 13,92 · 17,27 |
| `--cor-texto-suave` | `#A2A5B9` | Texto comum. | 6,51 · 5,86 · 7,27 |
| `--cor-destaque` | `#89CFF0` | Todo lugar do rosa da referência (D-1). | 9,25 · 8,33 · 10,33 |
| `--cor-destaque-fundo` | `#4AA8DB` | Fim do degradê do título. | 5,98 · 5,38 · 6,68 |
| `--cor-sobre-destaque` | `#283252` | Texto do botão azul. É o azul-marinho da referência. | 7,34 sobre o destaque |
| `--cor-sucesso` | `#16DF95` | Status 2xx. | 9,08 · 8,18 · 10,14 |
| `--cor-erro` | `#FF6B95` | Status 4xx e 5xx, e o botão "Remover" (D-21). | 5,89 · 5,30 · 6,57 |
| `--cor-aviso` | `#F2B736` | Pedido sem resposta. | 8,77 · 7,89 · 9,79 |
| `--cor-apoio` | `#7703FC` | Só as linhas tracejadas decorativas, sem texto. | — |
| `--brilho-forte` | `0 0 4px rgb(137 207 240 / .9), 0 0 14px rgb(137 207 240 / .65), 0 0 34px rgb(137 207 240 / .4)` | `box-shadow` do botão principal, do foco e do filtro ativo (D-2). | — |
| `--brilho-medio` | `0 0 8px rgb(137 207 240 / .45)` | `text-shadow` do título (D-2). | — |

| Família | Pesos | Arquivo | Uso |
|---|---|---|---|
| Montserrat | 600 e 700 | `/fontes/montserrat.woff2` | títulos, rótulos e filtros |
| Roboto Flex | 400 e 500 | `/fontes/roboto-flex.woff2` | texto, campos e botões |

- Cada família tem um `@font-face` por peso, com `font-display: swap` e o mesmo arquivo, como faz o Google Fonts. Sem o arquivo, o texto usa `system-ui`.
- O painel usa a fonte monoespaçada do sistema: `ui-monospace`, `Consolas` e `monospace`.
- Os arquivos vêm da API de CSS do Google Fonts, com `family=Montserrat:wght@600;700&family=Roboto+Flex:wght@400;500`. Valem o bloco `latin` e a versão v31 das duas.
- O texto da licença vem de `github.com/google/fonts`, nas pastas `ofl/montserrat` e `ofl/robotoflex`.

## 3. Contratos

### Rotas novas: a entrega da página

| Rota | Arquivo | `content-type` |
|---|---|---|
| `GET /` | `src/pagina/index.html` | `text/html; charset=utf-8` |
| `GET /estilo.css` | `src/pagina/estilo.css` | `text/css; charset=utf-8` |
| `GET /pagina.js` | `src/pagina/pagina.ts`, sem os tipos | `text/javascript; charset=utf-8` |
| `GET /tela.js` | `src/pagina/tela.ts`, sem os tipos | `text/javascript; charset=utf-8` |
| `GET /cliente.js` | `src/pagina/cliente.ts`, sem os tipos | `text/javascript; charset=utf-8` |
| `GET /fontes/montserrat.woff2` | `src/pagina/fontes/montserrat.woff2` | `font/woff2` |
| `GET /fontes/roboto-flex.woff2` | `src/pagina/fontes/roboto-flex.woff2` | `font/woff2` |

- Todas as respostas da lista trazem `cache-control: no-store`, `x-content-type-options: nosniff` e `referrer-policy: no-referrer`.
- O HTML também traz `content-security-policy: default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`.
- Só o `GET` vale. Outro método, um caminho fora da lista e o texto da licença respondem 404 com `rota_nao_encontrada`, como hoje. Exemplos: `POST /`, `/index.html`, `/pagina.ts` e `/../package.json`.
- As quatro rotas de tarefas seguem o contrato da seção 3 do plano da 001. Nenhuma resposta traz cabeçalho `access-control-*` (CA-4).

### Pedidos da página à API

| Ação na tela | Pedido | Depois de um 2xx |
|---|---|---|
| Abrir a página, escolher um filtro, "Atualizar" | `GET /tarefas?filtro=all\|open\|done` | A lista mostra a resposta. |
| "Criar" | `POST /tarefas`, com `content-type: application/json` e o corpo `{"titulo": <texto como foi digitado>}` | Lista de novo, com o filtro atual. |
| "Concluir", na lista ou no campo livre | `POST /tarefas/<id>/concluir`, sem corpo | Lista de novo. |
| "Remover", na lista ou no campo livre, depois da confirmação | `DELETE /tarefas/<id>` | Lista de novo. |
| "Listar", no campo livre | `GET /tarefas?filtro=<texto>` | Só o painel muda. |

- O `<id>` e o `<texto>` passam por `encodeURIComponent`. O título vai como foi digitado, com os espaços das pontas e com qualquer tamanho.
- Um identificador livre vazio vira `/tarefas//concluir`, e a API responde 404 com `rota_nao_encontrada`.
- Um filtro livre vazio vira `?filtro=`, e a API responde 400 com "O filtro aceita all, open ou done.". A página não corrige nada: a API decide (RF-5).
- Na falha de conexão, o aviso diz "A API não respondeu. Suba a API com `npm run dev` e tente de novo.", e o registro diz "sem resposta".

Exemplo de registro no painel:

```text
POST /tarefas                      201 Created · sucesso · 12 ms
Enviado   {"titulo":"  Comprar pão  "}
Recebido  {
            "id": 1,
            "titulo": "Comprar pão",
            "situacao": "open"
          }
```

### Estrutura do `index.html`

| Região | Marcação | Comportamento |
|---|---|---|
| Barra superior | `<header>` com `<h1>notas-api</h1>` e o rótulo "Página de teste da API" | Fundo `--cor-barra` e borda inferior na cor de destaque. O `h1` tem degradê e brilho médio. |
| Tela de tarefas | `<section>` com o rótulo "Tarefas", `<h2 tabindex="-1">Suas tarefas</h2>`, a criação, os filtros e "Atualizar" | Os filtros são botões com `aria-pressed`. A lista fica em `<ul id="lista">`. |
| Campos livres | Dentro da tela: "Identificador", com "Concluir" e "Remover", e "Filtro", com "Listar" | Texto de apoio: "Envie qualquer valor e veja a resposta da API." |
| Aviso | `<p id="aviso" aria-live="polite">` | Mostra a mensagem da API ou da falha. |
| Painel de pedidos | `<section>` com o rótulo "Pedidos", `<h2>Painel de pedidos</h2>`, "Limpar" e `<div id="painel">` | Registros do mais novo ao mais antigo. |
| Confirmação | `<dialog id="confirmacao">` com o texto, "Cancelar" e "Remover" | Abre com `showModal()`. "Cancelar" recebe o foco, e o Esc fecha sem remover. |
| Decoração | Pontos e uma órbita tracejada, com `aria-hidden="true"` | Só CSS, sem animação (D-18). |

- O documento tem `<html lang="pt-BR">`, `<meta name="color-scheme" content="dark">` e `<link rel="icon" href="data:,">` (D-17).
- Os botões da lista levam `data-acao` e `data-id`. Um ouvinte só, no documento, lê esses atributos e chama `executar()`.

### Log de subida

```ts
{ mensagem: 'API no ar.', content: { url: 'http://localhost:3000/tarefas', pagina: 'http://localhost:3000/', arquivo } }
```

## 4. Decisões e trade-offs (o que se ganha e o que se paga)

- **D-1. Tom A, `#89CFF0` (decisão do Arthur).** É o azul bebê clássico, com 9,25:1 sobre o fundo. **Custo:** brilha menos que o B, `#7DD8FF`, que a IA recomendou.
- **D-2. Brilho forte no botão principal, no foco e no filtro ativo; médio no título (decisão do Arthur).** O halo forte borra a letra em degradê. **Custo:** dois níveis de brilho para manter.
- **D-3. A API apaga os tipos com `stripTypeScriptTypes` (decisão do Arthur).** A página é TypeScript, como o resto do projeto, sem dependência nem etapa de build (princípio 5). No modo `strip`, os tipos viram espaços, e as linhas ficam no lugar. **Custo:** a função é experimental e pede o Node 22.13 (R-1 e R-2).
- **D-4. Fontes no repositório (decisão do Arthur).** A página fica igual sem internet, e a política de segurança libera só o endereço da API. **Custo:** quatro arquivos de terceiros, 72,6 KB de fonte e atualização à mão (R-7).
- **D-5. Lista fixa de caminhos.** Cada caminho aceito aponta para um arquivo conhecido. Nenhum pedaço do endereço vira caminho de disco, então `../` não sai da pasta (princípio 8). **Custo:** um arquivo novo na página pede uma linha nova na lista.
- **D-6. `verbatimModuleSyntax` e `erasableSyntaxOnly` no `tsconfig.json`.** O typecheck recusa o que o Node não consegue apagar: `enum`, `namespace` e import de tipo sem `type`. Sem essa trava, o import errado só quebra no navegador (seção 6). O código atual já passa. **Custo:** a regra vale para todo o projeto.
- **D-7. Pasta `src/pagina/`, com o termo da spec.** O nome segue a linguagem ubíqua: a spec chama essa parte de "página". **Custo:** a estrutura do `CLAUDE.md` muda (seção 7).
- **D-8. Três módulos: contrato, tela e DOM.** `cliente.ts` e `tela.ts` não tocam o DOM e rodam no `node:test`. `pagina.ts` só liga eventos e regiões. **Custo:** três arquivos e três linhas na lista do servidor, para um "html simples".
- **D-9. HTML montado como texto, com o modelo `html`.** O título de uma tarefa é texto livre e não pode virar HTML. O modelo escapa todo valor interpolado, e um trecho já montado entra sem escapar de novo. A política de segurança é a segunda barreira, porque bloqueia script e atributo de evento embutidos. Por isso, o HTML montado não usa o atributo `style`. **Custo:** uma rotina pequena, usada por todo o `desenhar()`, que entra pelo princípio 8, e não pelo 6.
- **D-10. Duas rotinas, e não uma função por botão (princípio 6).** `executar()` trata todas as ações, e `desenhar()` monta todas as regiões. **Custo:** um `switch` com oito casos.
- **D-11. A página não usa zod (princípio 2).** O zod valida a entrada externa na fronteira da API, onde ela vira domínio. A página não tem domínio: ela mostra o que a API devolveu. Levar o zod ao navegador pediria servir `node_modules` ou um empacotador. A página só confere se a resposta da listagem é uma lista. **Custo:** uma resposta fora do contrato aparece crua no painel, sem mensagem de esquema.
- **D-12. Linguagem publicada (DDD-440).** A página declara os próprios tipos do JSON e não importa `src/domain/`. O `Titulo` do domínio é uma marca do zod, e só o esquema do domínio cria um. **Custo:** o formato da tarefa fica escrito em dois lugares (R-5).
- **D-13. O filtro livre muda só o painel.** A lista segue os botões de filtro e nunca mostra um recorte diferente do filtro marcado. **Custo:** para ver o resultado do filtro livre, a pessoa lê o JSON no painel.
- **D-14. Depois de um 2xx que muda tarefas, a página lista de novo.** A lista sempre mostra o que a API tem, sem cópia própria (RF-4), e o painel mostra os dois pedidos. **Custo:** um `GET` a mais por ação.
- **D-15. Diálogo nativo `<dialog>`.** O `showModal()` prende o foco, o Esc fecha, e o foco volta ao botão que abriu. "Cancelar" recebe o foco inicial: um Enter distraído não remove nada (princípio 8). **Custo:** `pagina.ts` abre e fecha o diálogo conforme o estado.
- **D-16. Só três regiões são redesenhadas: lista, painel e aviso.** Os formulários ficam fixos no HTML, e o foco neles não se perde. Se o foco estava num botão da lista que sumiu, ele vai para o título "Suas tarefas". O aviso fica numa região `aria-live="polite"`, que o leitor de tela lê sozinho. **Custo:** uma regra de foco em `pagina.ts`.
- **D-17. Ícone vazio (`data:,`).** O navegador não pede `/favicon.ico`, e a API não registra um 404 a cada abertura. **Custo:** a aba fica sem ícone, porque um logotipo está fora do escopo.
- **D-18. Decoração estática.** Os pontos e a órbita não se mexem. Só há transições de 150 ms em cor e brilho, e o bloco `prefers-reduced-motion: reduce` desliga todas (RF-25). **Custo:** nenhum efeito de neon que pisca.
- **D-19. Larguras.** A tela e o painel ficam em duas colunas a partir de 1024 px, e numa coluna abaixo disso. O corpo dos registros quebra a linha com `white-space: pre-wrap` e `overflow-wrap: anywhere`. Assim, nada força rolagem horizontal em 680 px (RF-27).
- **D-20. Leitura do arquivo a cada pedido, com `no-store`.** Uma mudança na página aparece ao recarregar o navegador, sem reiniciar a API. **Custo:** apagar os tipos leva 4 ms por arquivo, e 43 ms na primeira vez.
- **D-21. Vermelho de erro mais claro que o da referência.** O `#FC0362` da referência dá 3,62:1 no cartão e reprova. O `#FF6B95` dá 5,30:1. **Custo:** o vermelho fica mais rosado.
- **D-22. A ligação com o DOM fica sem teste automático (decisão do Arthur).** Nenhuma biblioteca de DOM entra, e a stack obrigatória não muda. Toda decisão fica em `executar()` e `desenhar()`, que têm teste. **Custo:** cerca de 60 linhas de `pagina.ts` sem teste automático (R-3).
- **D-23. O aviso de função experimental fica escondido (decisão do Arthur).** Os scripts `dev` e `test` passam `--disable-warning=ExperimentalWarning` ao Node. O tsx e o `node --test` repassam a opção (seção 6). **Custo:** o projeto deixa de ver todo aviso de função experimental, e não só este. O risco fica registrado no R-1.
- **D-24. Estilo da constituição.** As dependências vêm por último e desestruturadas, como `{ fetch, agora }: DependenciasDoCliente`. Objetos usam `as Tipo`, o `fetch` usa `.catch()`, e não há `return await`. Um erro inesperado na página vira `console.error({ mensagem, content: { acao, erro } })`.

## 5. Estratégia de testes (node:test)

- As ferramentas são as da spec 001: `node:test`, `node:assert/strict` e o axios nos testes da API.
- O nome de cada teste começa por `003/` e cita o critério, como `it('003/CA-13: desistir da remoção não faz pedido')`. A spec 001 também tem os critérios CA-1 a CA-30.
- Nos testes da página, `fetch` e `agora` são falsos. Nenhum teste usa rede nem espera por tempo.
- A ordem de construção é: `tsconfig.json`, cliente, tela, estilo, entrega pela API e, por último, a ligação com o DOM.
- `npm run typecheck` e `npm test` ficam verdes ao fim de cada tarefa (princípio 7).

| Arquivo | O que prova | Critérios |
|---|---|---|
| `src/pagina/cliente.spec.ts` | Método, caminho, corpo e cabeçalho de cada pedido. Título enviado como foi digitado, com espaços e com 201 caracteres. Id e filtro livres codificados. Tempo medido com o relógio falso. Corpo lido como JSON, 204 sem corpo e corpo que não é JSON. `fetch` que rejeita vira registro sem resposta. | CA-6, CA-17, CA-18, CA-19, CA-21, CA-22, CA-26 |
| `src/pagina/tela.spec.ts` | `executar()` com `fetch` falso: abertura com `all` e filtros. Nova listagem depois do 2xx, e não depois do 4xx. Confirmação com id e título, ou só com o id. Desistência sem pedido. Filtro livre sem mexer na lista. Avisos da API e da falha. `desenhar()`: situação em português e "Concluir" só na aberta. Lista vazia. Título com `<img src=x onerror=…>` escapado. Painel do mais novo ao mais antigo. Sucesso e erro com classe e texto. "Sem corpo." e painel vazio. Os arquivos `.ts` da página não usam `localStorage`, `sessionStorage` nem `indexedDB`. | CA-5 a CA-14, CA-16 a CA-26 |
| `src/pagina/estilo.spec.ts` | Lê as cores do `estilo.css` e confere cada par de texto e fundo da seção 2. O texto comum pede 4,5:1, e o título, 3:1. Confere o bloco `prefers-reduced-motion: reduce`. | CA-31, CA-33 |
| `src/controllers/pagina.spec.ts` | Servidor na porta 0, como nos testes da 001. Cada caminho da lista com o tipo e os cabeçalhos. HTML em `pt-BR`, com `notas-api` no cabeçalho. Caminhos fora da lista e `POST /` com 404. Nenhum `access-control-*`, nem no `OPTIONS /tarefas`. Os `.js` entregues são JavaScript válido: `cliente.js` e `tela.js` importam no Node a partir de uma pasta temporária, e `pagina.js` passa no `node --check`. | CA-1, CA-3, CA-4, CA-29 |
| Testes da spec 001 | Rodam sem mudança, e `git diff --stat src/controllers/tarefas.spec.ts` fica vazio. | CA-2 |
| Sem teste automático (decisão do Arthur) | A ligação com o DOM, em `pagina.ts`, e os critérios de navegador e de olho: visual, teclado, menos movimento, sem internet e 680 px. | CA-15, CA-27, CA-28, CA-32 a CA-35 |
| Comando, sem teste | A busca pelo nome da empresa nos arquivos e nas mensagens de commit, sem diferenciar maiúscula de minúscula, não acha nada. O nome não pode estar num teste, então a busca roda na sessão, antes do commit. | CA-30 |

## 6. Riscos

| Risco | Prova | O que o plano faz |
|---|---|---|
| **R-1.** `stripTypeScriptTypes` é experimental | O Node 24.14.1 avisa: "stripTypeScriptTypes is an experimental feature and might change at any time". Os tipos do Node dizem que a saída pode mudar entre versões. | Só o modo `strip`, a trava do D-6 e o teste dos `.js` entregues. O aviso fica escondido (D-23), e este risco é o registro dele. Se uma versão do Node quebrar a função, a saída é compilar com o tsc. |
| **R-2.** O Node mínimo sobe para 22.13 | `@since v22.13.0` em `node_modules/@types/node/module.d.ts`. Até a revisão, o plano da 002 prometia o Node 22 no `engines` e no selo. | O `engines` fica `>=22.13`. A pedido do Arthur, o plano e as tarefas da 002 já dizem 22.13, e a sessão da 002 recebeu o aviso. |
| **R-3.** Ligação com o DOM sem teste automático | Decisão do Arthur. | D-22: `pagina.ts` fica fino, e toda decisão fica nas rotinas com teste. |
| **R-4.** HTML injetado pelo título | O título é texto livre, com até 200 caracteres. | D-9: escape em todo valor e política de segurança. Um teste usa `<img src=x onerror=…>`. |
| **R-5.** Contrato em dois lugares | O `fetch` falso dos testes da página usa JSON escrito à mão. | Uma mudança nas rotas pede mudança em `cliente.ts`. Os testes da página não pegam essa diferença. |
| **R-6.** O navegador da IA grava arquivos no repositório | Nesta fase, ele gravou capturas na raiz e registros em `.playwright-mcp/`, com o endereço do site de referência. | Depois de usar o navegador da IA, apagar esses arquivos e rodar a busca do CA-30 antes do commit. |
| **R-7.** Fontes copiadas | Versão v31 das duas fontes, com 37 956 e 34 672 bytes. | A origem fica na seção 2, e a atualização é manual. |
| **R-8.** Lista desatualizada | Outra aba ou um comando da CLI muda as tarefas. | O botão "Atualizar" lista de novo. A atualização automática está fora do escopo. |
| **R-9.** Código do navegador com tipos do Node | O `tsconfig.json` tem `"types": ["node"]`, e o lib padrão também traz o DOM. | Um `process` ou `Buffer` em `src/pagina/` passa no typecheck e só quebra no navegador. |
| **R-10.** A política de segurança barra algo da página | — | O teste confere o cabeçalho. Um bloqueio só aparece no console do navegador. |

Provas feitas para este plano, com scripts descartáveis fora do repositório:

- `stripTypeScriptTypes` no Node 24.14.1 apagou `import type`, `type` dentro do import, anotações, `as` e `satisfies`. Ele recusou `enum` com `ERR_UNSUPPORTED_TYPESCRIPT_SYNTAX`. A primeira chamada levou 43,1 ms, e uma entrada de 241 linhas levou 4,4 ms.
- Dois módulos apagados, numa pasta temporária com `"type": "module"`, importaram e rodaram no Node.
- Com `Registro` importado sem `type`, o import falhou: "The requested module './cliente.js' does not provide an export named 'Registro'".
- O `node --check` deu saída 0 num módulo bom e 1 num erro de sintaxe.
- O tsc 7.0.2 do projeto aceitou `document`, `HTMLElement`, `showModal()`, `Response` e `performance` sem `lib` no `tsconfig.json`: o DOM já vem no padrão.
- O código atual passou no typecheck com `--verbatimModuleSyntax --erasableSyntaxOnly`, com saída 0.
- O TypeScript 7 só tem API instável para traduzir código (`./unstable/*`). O esbuild está na árvore só como dependência do tsx.
- O tsx repassa `--disable-warning=ExperimentalWarning` ao Node, e o aviso some.
- O `node --test` repassa a mesma opção ao processo de cada arquivo de teste. Sem ela, o aviso aparece; com ela, some, e o teste passa.
- A rota DDD tem 14 paradas, e a 440 está livre.
- As fontes vieram da API de CSS do Google Fonts, no bloco `latin`. A licença das duas é a SIL OFL 1.1.

## 7. Pontos para decisão humana

Resolvidos em 2026-11-28, antes da escrita:

1. **Tom:** A, `#89CFF0` (D-1).
2. **Brilho:** forte no botão principal, no foco e no filtro ativo, e médio no título (D-2).
3. **Código da página:** a API apaga os tipos com `stripTypeScriptTypes` (D-3).
4. **Fontes:** arquivos no repositório (D-4).

Resolvidos na revisão de 2026-11-28:

5. **`CLAUDE.md`:** aprovado. A mudança entra junto com a pasta `src/pagina/`, no `/implementar`:
   - Na "Estrutura": `src/pagina/` — página de teste da API: HTML, CSS e TypeScript do navegador, entregues pela API.
   - Em "Comandos": `npm run dev` — sobe a API e a página em http://localhost:3000.
6. **Ligação com o DOM:** fica sem teste automático (D-22).
7. **Aviso experimental:** fica escondido (D-23).
8. **Inferências da spec:** o Arthur não fez objeção. O plano segue com a confirmação na remoção, o filtro livre, a página sem internet, os 680 px e a acessibilidade.
9. **Node 22.13:** aprovado (R-2). O plano e as tarefas da 002 já dizem 22.13.

Nenhum ponto fica aberto.
