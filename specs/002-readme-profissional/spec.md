# 002 — README profissional

- **Fase:** especificação. O Arthur respondeu às questões em aberto em 2026-11-28.
- **Data:** 2026-11-28.
- **Pedido:** `/especificar Readme profissional: Quero um readme bonito e bem profissional, com aquelas imagens e tags, como executar o projeto e etc...`. As "tags" do pedido foram lidas como selos (em inglês, *badges*).

## 1. Contexto e problema

O repositório não tem README. Quem abre a página do repositório vê só a lista de pastas e arquivos. Para saber como instalar, executar e testar, a pessoa precisa ler o `package.json`, a spec 001 e o `CLAUDE.md`, que orienta a IA.

Esta funcionalidade cria a porta de entrada do repositório: um README em português, com aparência profissional. Ele apresenta o projeto, mostra a API e a CLI em uso e ensina a instalar, executar e testar.

Fatos de hoje que o README precisa respeitar:

- A spec 001 está pronta: uma API HTTP e uma CLI que gerenciam tarefas e usam o mesmo arquivo local.
- A constituição pede o Node 22. As provas da spec 001 rodaram no Node 24.14.1.
- O repositório está no GitHub, público, em `https://github.com/arthurbarbero/notas-api`. Ele não tem licença nem integração contínua.
- Ao subir, a API mostra no log o caminho completo do arquivo de tarefas. Esse caminho tem o nome da pasta pessoal de quem roda a API.

### Termos

| Termo | Significado |
|---|---|
| README | Arquivo de apresentação na raiz do repositório (em inglês, "leia-me"). O GitHub o mostra na página inicial do repositório. |
| Capa | Imagem no topo do README, com o nome do projeto e uma frase sobre ele. |
| Selo | Etiqueta pequena e colorida com um fato do projeto, como a versão do Node (em inglês, *badge*). |
| Gravação do terminal | Animação curta, feita de uma execução real, com os comandos e as saídas. |
| Diagrama das camadas | Desenho das partes do código e da direção das dependências entre elas. |
| Tema | Aparência do GitHub, clara ou escura, que cada pessoa escolhe. |
| Texto alternativo | Descrição de uma imagem. O leitor de tela lê esse texto, e o navegador o mostra quando a imagem não carrega. |
| Integração contínua | Serviço que roda os testes a cada mudança enviada ao servidor (em inglês, *CI*). |

## 2. Histórias de usuário (HU)

- **HU-1.** Como pessoa que chega ao repositório, quero ver de relance o que é o projeto e suas ferramentas, para decidir se continuo lendo.
- **HU-2.** ~~Como pessoa que avalia o projeto, quero ver a API e a CLI em uso sem instalar nada, para entender o resultado em poucos segundos.~~ Fora do escopo (seção 5).
- **HU-3.** Como pessoa desenvolvedora, quero passos claros para instalar e executar a API e a CLI, para ver o projeto funcionar na minha máquina.
- **HU-4.** Como pessoa desenvolvedora, quero saber como rodar os testes e a conferência de tipos, para confirmar que o projeto está saudável antes de mudar algo.
- **HU-5.** Como pessoa que estuda o código, quero ver as camadas e as pastas, para saber por onde começar a leitura.
- **HU-6.** Como pessoa que quer reaproveitar o código, quero saber a licença, para saber o que posso fazer com ele.
- **HU-7.** Como pessoa que usa leitor de tela, quero texto alternativo nas imagens, para receber a mesma informação de quem vê as imagens.
- **HU-8.** Como pessoa autora do projeto, quero um README com aparência profissional, para apresentar o repositório com confiança.

## 3. Requisitos funcionais (RF)

### Apresentação
- **RF-1.** O repositório tem um README na raiz, em português. O GitHub mostra esse README na página inicial do repositório.
- **RF-2.** O topo do README tem uma capa com o nome do projeto e uma frase sobre ele. A capa fica legível no tema claro e no tema escuro.
- **RF-3.** Abaixo da capa, selos mostram as ferramentas do projeto e a licença: Node, TypeScript, zod, node:test e MIT. Cada selo mostra um fato fixo, que os arquivos do repositório confirmam.
- **RF-4.** O README diz o que o projeto é e para que serve. O projeto é uma API HTTP e uma CLI de tarefas, construídas com IA e usadas para ensinar DDD.

### Uso
- **RF-5.** ~~O README tem uma gravação do terminal, feita de uma execução real, com até 30 segundos. Nela, a CLI cria uma tarefa, o curl mostra a mesma tarefa pela API, e a CLI remove a tarefa depois da confirmação.~~ Fora do escopo (seção 5).
- **RF-6.** O README lista os pré-requisitos, com a versão mínima de cada ferramenta.
- **RF-7.** O README dá os passos para instalar o projeto a partir de uma cópia do repositório do GitHub.
- **RF-8.** O README mostra como subir a API e em que endereço ela responde. Ele lista as quatro rotas, cada uma com uma frase, e aponta para o plano da spec 001, que tem o contrato completo.
- **RF-9.** O README mostra como chamar a CLI e lista os quatro comandos, cada um com uma frase.
- **RF-10.** O README diz onde as tarefas ficam guardadas, que a API e a CLI usam o mesmo arquivo e como trocar esse arquivo.
- **RF-11.** O README mostra como rodar os testes e a conferência de tipos.

### Estrutura
- **RF-12.** O README tem um diagrama das camadas: as bordas (API e CLI), o serviço, o repositório e o domínio. As setas seguem a direção das dependências da constituição.
- **RF-13.** O README descreve as pastas do código e das especificações, cada uma com uma frase.

### Licença
- **RF-14.** O repositório tem o texto da licença MIT, com a conta pessoal do GitHub, `arthurbarbero`, como titular. O fim do README diz a licença e aponta para esse texto.

### Qualidade
- **RF-15.** Toda imagem do README tem um texto alternativo que descreve o que ela mostra.
- **RF-16.** Os comandos e as saídas do README são reais: quem segue os passos vê o mesmo resultado.
- **RF-17.** Todo link do README para um arquivo ou uma pasta do repositório abre um caminho que existe.
- **RF-18.** O README e as imagens não mostram segredo, e-mail nem caminho de pasta pessoal.
- **RF-19.** O README segue o padrão de escrita do projeto: frases curtas, voz ativa e um termo para cada coisa. Ele não tem palavra inventada, e cada termo técnico em inglês tem tradução ou explicação na primeira vez.

### Autoria
- **RF-20.** O fim do README cita a pessoa autora pelo nome do perfil do GitHub, Arthur Barbero, com o link do LinkedIn.

## 4. Critérios de aceite (CA)

Formato EARS (em inglês *Easy Approach to Requirements Syntax*, um modelo de frase para requisito): "Quando <evento>, o sistema <resposta>". Aqui, o sistema é o README, com as imagens e os arquivos para os quais ele aponta. A pessoa é quem lê o README.

### Apresentação
- **CA-1** (RF-1, RF-2, RF-3, RF-4). Quando a pessoa abre a página do repositório, o README aparece em português e começa pela capa, pelos selos e pela descrição do projeto.
- **CA-2** (RF-2, RF-12). Quando a pessoa troca o tema entre claro e escuro, a capa e o diagrama continuam legíveis.
- **CA-3** (RF-3). Quando um selo mostra uma versão ou a licença, o mesmo valor aparece nos arquivos do repositório, e nenhum selo depende de integração contínua.

### Uso
- **CA-4** (RF-5). ~~Quando a gravação roda, a CLI cria uma tarefa, o curl mostra essa tarefa pela API, e a CLI remove a tarefa, nessa ordem.~~ Fora do escopo (seção 5).
- **CA-5** (RF-5, RF-16). ~~Quando a pessoa repete os comandos da gravação com a API no ar, o projeto devolve as mesmas saídas da gravação.~~ Fora do escopo (seção 5).
- **CA-6** (RF-6, RF-7, RF-8, RF-16). Quando a pessoa segue os passos de instalação e execução com a versão mínima do Node, a API responde no endereço do README.
- **CA-7** (RF-8). Quando a lista de rotas do README é comparada com as rotas da API, as duas têm as mesmas rotas.
- **CA-8** (RF-9, RF-16). Quando a pessoa roda cada comando da CLI como o README mostra, a CLI faz o que a frase do comando diz.
- **CA-9** (RF-9). Quando a lista de comandos do README é comparada com a lista que a própria CLI mostra, as duas têm os mesmos comandos.
- **CA-10** (RF-10). Quando a pessoa troca o arquivo de tarefas como o README ensina, a API e a CLI passam a usar o arquivo novo.
- **CA-11** (RF-11). Quando a pessoa roda os comandos de teste e de conferência de tipos do README, os dois terminam sem erro.

### Estrutura
- **CA-12** (RF-12). Quando a pessoa compara o diagrama com o código, cada camada é uma parte de `src/`, e cada seta é uma dependência real.
- **CA-13** (RF-13). Quando a pessoa compara a descrição das pastas com o repositório, cada pasta descrita existe e guarda o que a frase diz.
- **CA-14** (RF-17). Quando a pessoa segue um link do README para um arquivo ou uma pasta do repositório, o link abre um caminho que existe.

### Licença
- **CA-15** (RF-14). Quando a pessoa segue o link da licença, o repositório mostra a licença MIT, com o ano de 2026 e o titular `arthurbarbero`.

### Qualidade
- **CA-16** (RF-15). Quando uma imagem não carrega, ou a pessoa usa leitor de tela, o texto alternativo descreve o que a imagem mostra.
- **CA-17** (RF-18). Quando a pessoa lê o README ou vê uma imagem, o README não mostra segredo, e-mail nem caminho de pasta pessoal.
- **CA-18** (RF-19). Quando a pessoa lê o README, o texto não tem palavra inventada nem termo técnico em inglês sem tradução ou explicação.

### Autoria
- **CA-19** (RF-20). Quando a pessoa segue o link da autoria, o link abre o perfil `linkedin.com/in/arthur-barbero` no LinkedIn.

## 5. Fora do escopo

- Integração contínua e os selos que dependem dela, como "testes passando" e cobertura de testes.
- Mudanças no comportamento da API e da CLI. O README descreve o que existe.
- Guia de contribuição, código de conduta e site de documentação.
- Gravação do terminal (HU-2, RF-5, CA-4 e CA-5). Depois da implementação, o Arthur tirou a gravação da 002.

## 6. Questões em aberto

Nenhuma. As decisões do Arthur estão abaixo.

### Resolvidas antes da escrita, em 2026-11-28

- **Idioma:** português, o mesmo do código, das specs e do vídeo.
- **Imagens:** a capa, que se adapta ao tema claro e ao escuro; o diagrama das camadas, que o GitHub desenha a partir de texto; e a gravação do terminal, com a CLI e o curl.
- **Seções:** só as básicas: o que é o projeto, ferramentas, instalação, execução da API e da CLI, testes, estrutura de pastas e licença.
- **Licença:** MIT.

### Resolvidas na revisão humana de 2026-11-28

- **Endereço do repositório:** o repositório já está na conta pessoal do GitHub, em `https://github.com/arthurbarbero/notas-api`. O `main` de lá já tem o commit inaugural.
- **Titular da licença MIT:** a conta pessoal do GitHub, `arthurbarbero` (RF-14).
- **Autoria no README:** o README cita a pessoa autora com o link do LinkedIn (RF-20). A resposta não deu o nome, e a spec usa o nome do perfil do GitHub.

### Mudança depois da implementação, em 2026-11-28

- **Gravação do terminal:** sai da 002. O Arthur decidiu: "Não vou fazer o 6, pode deixar sem fazer". A HU-2, o RF-5, o CA-4 e o CA-5 ficam riscados, e o CA-2 deixa de citar a gravação.
