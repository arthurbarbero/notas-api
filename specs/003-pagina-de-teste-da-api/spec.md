# 003 — Página de teste da API

- **Fase:** especificação. O Arthur seguiu para o `/planejar` em 2026-11-28, sem mudar a spec. O plano está em [plan.md](plan.md).
- **Data:** 2026-11-28.
- **Pedido:** `/especificar Quero um front que aplique o que foi realizado na nossa api. um html simples mas bem estilizado que possa simplesmente servir para testar a api de forma interativa. A identidade visual será a do [site de referência], mas ao invéz de rosa da paleta, quero um azul bebe. com mais neon. Não quero que "[nome da empresa]" esteja presente nesse repositório, pos ele é pessoal.` Os colchetes substituem o nome da empresa, como o próprio pedido exige. O "front" foi lido como uma página no navegador (em inglês, *front-end*: a parte do sistema que a pessoa vê e usa).

## 1. Contexto e problema

Hoje, para testar a API, a pessoa usa o curl ou outro cliente HTTP. Ela precisa saber as rotas, montar o JSON e ler a resposta crua no terminal.

Esta funcionalidade cria uma página de teste, aberta no navegador. A tela de tarefas usa a API com cliques. O painel de pedidos mostra cada pedido e cada resposta, inclusive os erros.

A página é cliente da API, como o curl: ela só conversa por HTTP com as quatro rotas de tarefas. As regras continuam no domínio, e a borda HTTP continua traduzindo os erros. A API só ganha a entrega da página, e as quatro rotas não mudam.

O visual segue a identidade de um site de referência, escolhido pelo Arthur. A página faz duas trocas: o fundo é escuro, e o rosa vira azul bebê com brilho neon. O nome da empresa dona do site não entra no repositório, porque o repositório é pessoal.

### Fatos de hoje que a página precisa respeitar

- A API responde em `http://localhost:3000`, com quatro rotas, em `src/controllers/tarefas.ts`:

  | Rota | O que faz | Resposta de sucesso |
  |---|---|---|
  | `POST /tarefas`, com o corpo `{"titulo": "..."}` | Cria uma tarefa. | 201, com a tarefa. |
  | `GET /tarefas?filtro=all\|open\|done` | Lista as tarefas. Sem filtro, vale `all`. | 200, com a lista. |
  | `POST /tarefas/{id}/concluir` | Conclui uma tarefa. Repetir o pedido não dá erro. | 200, com a tarefa. |
  | `DELETE /tarefas/{id}` | Remove uma tarefa, sem pedir confirmação. | 204, sem corpo. |

- A tarefa chega como `{"id": 1, "titulo": "Comprar pão", "situacao": "open"}`. A situação é `open` (aberta) ou `done` (concluída).
- O erro chega como `{"erro": "<código>", "mensagem": "<texto em português>"}`. Os códigos são `entrada_invalida` (400), `tarefa_nao_encontrada` (404), `rota_nao_encontrada` (404), `armazenamento_indisponivel` (500) e `erro_interno` (500).
- Hoje, `GET /` responde 404 com `rota_nao_encontrada`. A API não entrega página nem arquivo.
- A API não manda liberação de CORS. Por isso, uma página de outro endereço não lê as respostas dela.
- A CLI e a API usam o mesmo arquivo local. A CLI pode mudar as tarefas com a página aberta.
- A constituição pede TypeScript estrito, `node:test` e teste para toda lógica nova. A página segue as mesmas regras, com uma exceção aceita pelo Arthur: a ligação com o DOM fica sem teste automático (D-22 do plano).

### Identidade de referência

Os traços abaixo saíram da página inicial do site de referência, aberta no navegador em 2026-11-28. Os valores vêm dos estilos que o navegador calculou. O Arthur sabe qual é o site, e o nome dele não entra no repositório.

| Traço | Na referência | Na página de teste |
|---|---|---|
| Fundo | Faixas brancas alternadas com faixas cinza quase preto (`#222225`). Rodapé azul-acinzentado escuro (`#252E3C`). | Escuro, como as faixas escuras. |
| Cor de destaque | Rosa magenta (`#E71D85`), em botões, rótulos, linhas de gráfico e ícones. | Azul bebê vivo, com brilho neon. |
| Degradês | Título com degradê de `#E71D85` a `#860E4C`. Faixa de chamada com degradê de `#E71D85` a `#A2115C`. | Os mesmos, em tons de azul. |
| Texto | Azul-marinho (`#283252`) no fundo claro. No fundo escuro, branco nos títulos e cinza-claro no texto. | Branco e cinza-claro. |
| Tipografia | Montserrat em negrito nos títulos e no menu. Roboto Flex no texto e nos botões. | A mesma. |
| Formas | Cantos de 12 px nos cartões e de cerca de 10 px nos botões. Etiquetas em pílula e círculos. | As mesmas. |
| Efeitos | Sombra na cor de destaque sob o botão principal. Pontos decorativos soltos e linhas tracejadas em órbita. | Os mesmos, com brilho mais forte. |
| Componentes | Rótulo curto na cor de destaque acima do título da seção. Painel com barra superior escura e borda fina na cor de destaque. Caixa de dica escura com borda na cor de destaque. Ícones na cor de destaque, com detalhes em azul-claro. | Os mesmos, na tela de tarefas e no painel de pedidos. |
| Cores de apoio | Roxo (`#7703FC`) em links e linhas tracejadas. Nas variáveis de estilo: verde de sucesso (`#16DF95`), vermelho de perigo (`#FC0362`), amarelo de aviso (`#F2B736`) e azul de informação (`#1677DF`). | O `/planejar` decide quais ficam. |

### Termos

| Termo | Significado |
|---|---|
| Página | A página de teste, aberta no navegador. Ela tem a tela de tarefas e o painel de pedidos. |
| Tela de tarefas | Parte da página para criar, listar, concluir e remover tarefas com cliques. |
| Painel de pedidos | Parte da página que registra cada pedido à API e a resposta dele. |
| Pedido | Uma chamada HTTP da página à API: método, rota e corpo enviado. |
| Resposta | O que a API devolve a um pedido: status, corpo e tempo. |
| Status | Código numérico da resposta HTTP, como 201 ou 404. |
| Campo livre | Campo em que a pessoa digita qualquer valor. A página envia o valor sem conferir. |
| Liberação de CORS | Permissão que uma API dá para a página de outro endereço ler as respostas dela (em inglês, *Cross-Origin Resource Sharing*). |
| Identidade de referência | O visual do site de uma empresa, escolhido pelo Arthur como modelo. O nome da empresa fica fora do repositório. |
| Cor de destaque | A cor que atrai o olhar: botão principal, foco e título. Na referência, rosa; na página, azul bebê. |
| Brilho neon | Halo de luz na cor de destaque em volta de um elemento, como num letreiro de neon. |
| Contraste | Razão entre a luz do texto e a luz do fundo, pela fórmula do WCAG 2, o guia de acessibilidade da web. Texto comum pede no mínimo 4,5:1. |

## 2. Histórias de usuário (HU)

- **HU-1.** Como pessoa que desenvolve o projeto, quero abrir a página com o comando da API, para testar sem instalar nem configurar nada.
- **HU-2.** Como pessoa que testa a API, quero criar, listar, concluir e remover tarefas com cliques, para usar as rotas sem o curl.
- **HU-3.** Como pessoa que testa a API, quero ver método, rota, status, tempo e corpo de cada pedido, para conferir o contrato da API.
- **HU-4.** Como pessoa que testa a API, quero enviar dado inválido e identificador que não existe, para ver os erros que a API devolve.
- **HU-5.** Como pessoa que usa a página, quero confirmar antes de remover uma tarefa, para não apagar nada por engano.
- **HU-6.** Como pessoa que usa a CLI e a página, quero atualizar a lista na página, para ver as mudanças feitas pela CLI.
- **HU-7.** Como pessoa que desenvolve o projeto, quero que a página só fale HTTP com a API, para as regras ficarem no domínio, e não na página.
- **HU-8.** Como pessoa autora do projeto, quero uma página escura, com a identidade de referência e azul bebê neon, para ter uma ferramenta bonita.
- **HU-9.** Como pessoa autora do projeto, quero que o nome da empresa da referência fique fora do repositório, para manter o repositório pessoal.
- **HU-10.** Como pessoa que usa só o teclado, quero usar todas as funções da página, para testar a API sem mouse.

## 3. Requisitos funcionais (RF)

### Abertura e contrato
- **RF-1.** Com a API no ar (`npm run dev`), a pessoa abre a página em `http://localhost:3000/`. Não há comando novo. Os textos da página estão em português.
- **RF-2.** As quatro rotas de tarefas mantêm o contrato da spec 001. Fora a página e os arquivos dela, rota que não existe continua com 404 e `rota_nao_encontrada`.
- **RF-3.** A API continua sem liberação de CORS: uma página de outro endereço não lê as respostas dela.

### Cliente da API
- **RF-4.** A página é cliente da API, como o curl. Ela só conversa por HTTP com as quatro rotas de tarefas e não guarda tarefas.
- **RF-5.** A página não confere dado antes de enviar. Ela envia o que a pessoa digitou, e a API aceita ou recusa.

### Tela de tarefas
- **RF-6.** Ao abrir, a página lista todas as tarefas. Cada tarefa mostra identificador, título e situação: aberta ou concluída. A pessoa troca o filtro entre todas, abertas e concluídas.
- **RF-7.** A pessoa cria uma tarefa digitando o título.
- **RF-8.** Cada tarefa aberta da lista tem a ação de concluir. Cada tarefa da lista, aberta ou concluída, tem a ação de remover.
- **RF-9.** Antes de remover, a página pede confirmação. A confirmação mostra o identificador e, para uma tarefa da lista, também o título. Só a confirmação envia o pedido.
- **RF-10.** Depois de criar, concluir ou remover, a lista mostra o resultado, de acordo com o filtro, sem recarregar a página. A pessoa também atualiza a lista quando quer, para ver mudanças feitas pela CLI.
- **RF-11.** Quando nenhuma tarefa atende ao filtro, a página informa que não há tarefas.

### Campos livres
- **RF-12.** A página tem campos livres para concluir e remover por um identificador digitado e para listar com um filtro digitado. Eles aceitam qualquer valor, inclusive os que a API recusa.

### Painel de pedidos
- **RF-13.** Cada pedido às rotas de tarefas entra no painel de pedidos, com método, rota, corpo enviado, status, tempo em milissegundos e corpo recebido.
- **RF-14.** O pedido mais novo fica em cima. O corpo recebido aparece como JSON com recuo. Uma resposta sem corpo, como o 204, informa que não há corpo.
- **RF-15.** Sucesso (2xx) e erro (4xx e 5xx) têm cores diferentes e um texto que os distingue. A diferença não depende só da cor.
- **RF-16.** A pessoa limpa o painel. O painel começa vazio a cada abertura da página e não guarda nada entre aberturas.

### Falhas
- **RF-17.** Quando a API recusa um pedido, a página mostra a `mensagem` da resposta.
- **RF-18.** Quando a API não responde, a página informa que a API não respondeu e lembra o comando `npm run dev`. O painel registra o pedido sem status.

### Identidade visual
- **RF-19.** A página segue a linguagem visual da identidade de referência, descrita na seção 1: tipografia, formas, efeitos e componentes.
- **RF-20.** O fundo é escuro, como as faixas escuras da referência. A cor de destaque é um azul bebê vivo, em todo lugar em que a referência usa o rosa.
- **RF-21.** O botão principal, o foco do teclado e o título têm brilho neon azul, mais forte que o do botão da referência.
- **RF-22.** O cabeçalho mostra o nome do projeto, `notas-api`. Nenhum arquivo do repositório e nenhuma mensagem de commit têm o nome, o logotipo ou o endereço da empresa da referência.

### Qualidade
- **RF-23.** Texto comum tem contraste de no mínimo 4,5:1 com o fundo, e texto grande, de no mínimo 3:1. O brilho não atrapalha a leitura.
- **RF-24.** Todas as ações funcionam só com o teclado, e o foco fica visível.
- **RF-25.** Se a página tem animação, ela para quando a pessoa liga a opção de reduzir movimento no sistema operacional.
- **RF-26.** A página funciona sem internet. Sem conexão, só a fonte pode trocar por uma fonte do sistema.
- **RF-27.** A página funciona numa janela com 680 px de largura, sem rolagem horizontal. É a metade de uma tela de notebook, ao lado do terminal.

## 4. Critérios de aceite (CA)

Formato EARS (em inglês *Easy Approach to Requirements Syntax*, um modelo de frase para requisito): "Quando <evento>, o sistema <resposta>". Aqui, o sistema é a página com a API no ar. A pessoa é quem usa a página. Os critérios visuais, CA-27 e CA-28, pedem a conferência do Arthur, com a página e a referência lado a lado.

### Abertura e contrato
- **CA-1** (RF-1). Quando a pessoa sobe a API com `npm run dev` e abre `http://localhost:3000/`, o sistema mostra a página em português, sem outro comando.
- **CA-2** (RF-2). Quando os testes da spec 001 rodam, todos passam, e nenhum teste das quatro rotas muda.
- **CA-3** (RF-2). Quando alguém pede uma rota que não existe, fora a página e os arquivos dela, a API responde 404 com `rota_nao_encontrada`.
- **CA-4** (RF-3). Quando uma página de outro endereço chama a API, a resposta vem sem liberação de CORS, e o navegador bloqueia a leitura.

### Cliente da API
- **CA-5** (RF-4). Quando a pessoa recarrega a página, o sistema busca a lista na API, e não numa cópia guardada no navegador.
- **CA-6** (RF-5, RF-7). Quando a pessoa cria uma tarefa com título vazio, só com espaços ou com mais de 200 caracteres, o painel mostra o 400 da API. A página não bloqueia o envio.

### Tela de tarefas
- **CA-7** (RF-6). Quando a página abre, o sistema lista todas as tarefas, da mais antiga para a mais nova, com identificador, título e situação.
- **CA-8** (RF-6). Quando a pessoa escolhe abertas ou concluídas, o sistema lista só as tarefas nessa situação.
- **CA-9** (RF-7, RF-10). Quando a pessoa cria uma tarefa com título válido, o sistema guarda a tarefa. Com o filtro todas ou abertas, a lista mostra a tarefa nova sem recarregar a página.
- **CA-10** (RF-8, RF-10). Quando a pessoa conclui uma tarefa aberta da lista, o sistema muda a situação. Com o filtro todas, a lista mostra a tarefa concluída; com o filtro abertas, a tarefa sai da lista.
- **CA-11** (RF-8). Quando uma tarefa da lista já está concluída, o sistema não oferece a ação de concluir para ela.
- **CA-12** (RF-9). Quando a pessoa pede uma remoção, a página pede confirmação antes de enviar. A confirmação mostra o identificador e, para uma tarefa da lista, o título.
- **CA-13** (RF-9). Quando a pessoa desiste da remoção, a página não envia pedido, e a tarefa continua na lista.
- **CA-14** (RF-9, RF-10). Quando a pessoa confirma a remoção, o sistema remove a tarefa, o painel mostra o 204, e a lista deixa de mostrar a tarefa.
- **CA-15** (RF-10). Quando a pessoa cria uma tarefa pela CLI e depois atualiza a lista na página, com o filtro todas, a página mostra a tarefa nova.
- **CA-16** (RF-11). Quando nenhuma tarefa atende ao filtro, a página informa que não há tarefas.

### Campos livres
- **CA-17** (RF-5, RF-12). Quando a pessoa lista com um filtro digitado fora de `all`, `open` e `done`, o painel mostra o 400 com os valores aceitos.
- **CA-18** (RF-5, RF-12). Quando a pessoa conclui ou remove pelo campo livre um identificador inválido, como `abc` ou `0`, o painel mostra o 400 da API. Na remoção, o pedido sai depois da confirmação.
- **CA-19** (RF-12). Quando a pessoa conclui ou remove pelo campo livre um identificador que não existe, o painel mostra o 404 com `tarefa_nao_encontrada`.
- **CA-20** (RF-12). Quando a pessoa conclui pelo campo livre uma tarefa já concluída, o painel mostra o 200, e a tarefa continua concluída.

### Painel de pedidos
- **CA-21** (RF-13, RF-14). Quando a página faz um pedido, o painel mostra em cima método, rota, corpo enviado, status, tempo em milissegundos e corpo recebido com recuo.
- **CA-22** (RF-14). Quando a resposta não tem corpo, como o 204 da remoção, o painel informa que não há corpo.
- **CA-23** (RF-15). Quando o painel mostra uma resposta, a cor e um texto indicam se ela é de sucesso ou de erro.
- **CA-24** (RF-16). Quando a pessoa limpa o painel ou recarrega a página, o painel fica vazio.

### Falhas
- **CA-25** (RF-17). Quando a API recusa um pedido, a página mostra a mensagem em português que veio na resposta.
- **CA-26** (RF-18). Quando a API para e a pessoa faz um pedido, a página informa que a API não respondeu e lembra o `npm run dev`. O painel registra o pedido sem status.

### Identidade visual
- **CA-27** (RF-19, RF-20). Quando a pessoa compara a página com a referência, a página mostra a mesma tipografia, as mesmas formas e os mesmos efeitos. O fundo é escuro, e o azul bebê ocupa os lugares do rosa.
- **CA-28** (RF-21). Quando a pessoa compara o brilho com a referência, o botão principal, o foco do teclado e o título brilham mais, em azul neon.
- **CA-29** (RF-22). Quando a página abre, o cabeçalho mostra `notas-api`, e nenhum nome, logotipo ou endereço da empresa da referência aparece.
- **CA-30** (RF-22). Quando alguém busca o nome da empresa nos arquivos e nas mensagens de commit, sem diferenciar maiúscula de minúscula, o repositório não tem ocorrência.

### Qualidade
- **CA-31** (RF-23). Quando alguém mede o contraste de cada texto com o fundo, o texto comum tem no mínimo 4,5:1, e o texto grande, no mínimo 3:1.
- **CA-32** (RF-24). Quando a pessoa usa só o teclado, a página permite todas as ações e mantém o foco visível.
- **CA-33** (RF-25). Quando a pessoa liga a opção de reduzir movimento no sistema operacional, a página não mostra animação.
- **CA-34** (RF-26). Quando o computador está sem internet, a página mantém todas as funções, e só a fonte pode mudar.
- **CA-35** (RF-27). Quando a janela tem 680 px de largura, a página mostra todas as funções sem rolagem horizontal.

## 5. Fora do escopo

- Mudar as regras, as rotas ou o contrato da API de tarefas.
- Abrir a página direto do disco ou de outro endereço. Liberar a API para páginas de outros endereços (CORS).
- Tema claro e troca de tema.
- Corpo de pedido escrito à mão, cabeçalhos, outros métodos e rotas fora das quatro rotas de tarefas.
- Guardar ou exportar o histórico do painel e gerar o comando curl de um pedido.
- Atualização automática da lista quando a CLI muda uma tarefa. A pessoa atualiza a lista.
- Layout para celular. A largura mínima é de 680 px.
- Logotipo do projeto. O cabeçalho mostra o nome em texto.
- Login, outro endereço de API e publicação da página na internet.

## 6. Questões em aberto

Nenhuma pergunta impede o `/planejar`. As decisões do Arthur, as inferências da IA e os pontos do plano estão abaixo.

### Resolvidas antes da escrita, em 2026-11-28

- **Formato:** tela de tarefas e painel de pedidos, com campos livres para ver os erros da API (RF-6 a RF-16).
- **Abertura:** a API entrega a página em `http://localhost:3000/`, sem liberação de CORS (RF-1 e RF-3).
- **Fundo:** escuro (RF-20). Com `#89CFF0`, um azul bebê comum, o contraste é de 9,25:1 sobre o cinza escuro da referência e de 1,71:1 sobre branco.
- **Validação:** a página não confere dado, e a API decide (RF-5).

### Inferências da IA, para confirmar na revisão

- A página pede confirmação antes de remover, como a CLI. O motivo é o princípio 8 da constituição: ação destrutiva passa por proteção (RF-9).
- Os campos livres também cobrem o filtro, para mostrar o 400 do filtro inválido (RF-12).
- A página funciona sem internet, e só a fonte pode mudar (RF-26).
- A largura mínima é de 680 px, para a página caber ao lado do terminal (RF-27).
- Contraste, uso só com teclado e redução de movimento entram como requisitos (RF-23 a RF-25).

### Para o `/planejar`

- O tom exato do azul bebê e a força do brilho. O plano mostra amostras, e o Arthur escolhe.
- Como escrever o código da página na stack obrigatória, com TypeScript estrito, e como testá-lo com `node:test` (princípio 7).
- De onde vêm as fontes da referência, sem quebrar o RF-26.
- Onde a página fica no repositório e como a API a entrega.
