# 001 — Gerenciamento de tarefas

- **Fase:** especificação. O Arthur revisou em 2026-11-28, em duas rodadas. O plano está em [plan.md](plan.md).
- **Data:** 2026-11-28.
- **Pedido:** `/especificar gerenciamento de tarefas: criar com título, listar (al/open/done), concluir e remover, via HTTP, e CLI`. O "al" do pedido foi lido como `all`.

## 1. Contexto e problema

O `notas-api` ainda não tem funcionalidade. Esta é a primeira: gerenciar tarefas pela API (HTTP) e pela CLI.

A pessoa precisa registrar o que tem para fazer, ver o que falta, marcar o que fez e limpar a lista. Ela faz isso no terminal, pela CLI. Outro programa faz o mesmo pela API.

A CLI e a API são duas entradas para as mesmas regras de negócio. A CLI não passa pela API. A persistência fica em memória, e as duas leem e gravam o mesmo arquivo local. Por isso, veem a mesma lista, e as tarefas continuam no arquivo depois que os programas param.

Como o domínio é pequeno e tem regras claras, esta funcionalidade também serve de exemplo para a rota DDD do projeto.

### Termos do domínio

| Termo | Significado |
|---|---|
| Tarefa | Algo que a pessoa tem para fazer. Tem identificador, título e situação. |
| Identificador | Código único que o sistema dá à tarefa quando ela nasce. Não muda e não volta a ser usado. |
| Título | Texto que descreve a tarefa, de 1 a 200 caracteres, sem espaços nas pontas. Pode repetir o de outra tarefa. |
| Situação | Aberta ou concluída. Toda tarefa nasce aberta. |
| Concluir | Passar a tarefa de aberta para concluída. Nesta versão, não tem volta. |
| Remover | Tirar a tarefa do sistema. Não tem como desfazer. |
| Filtro | Recorte da listagem pela situação: `all` (todas), `open` (abertas) ou `done` (concluídas). |
| Canal | Por onde a pessoa usa o sistema: a API (HTTP) ou a CLI. |

## 2. Histórias de usuário (HU)

- **HU-1.** Como pessoa que usa a CLI, quero criar uma tarefa só com o título, para registrar rápido o que tenho para fazer.
- **HU-2.** Como pessoa que usa a CLI, quero listar todas as tarefas, só as abertas ou só as concluídas, para ver o que falta e o que já fiz.
- **HU-3.** Como pessoa que usa a CLI, quero concluir uma tarefa, para marcar o que já fiz sem perder o registro.
- **HU-4.** Como pessoa que usa a CLI, quero confirmar antes de remover uma tarefa, para não apagar nada por engano.
- **HU-5.** Como pessoa que integra um programa à API, quero criar, listar, concluir e remover tarefas por HTTP, para gerenciar tarefas a partir de outro sistema.
- **HU-6.** Como pessoa que integra um programa à API, quero repetir a conclusão sem receber erro, para tentar de novo após uma falha de rede.
- **HU-7.** Como pessoa que usa a CLI e a API, quero ver a mesma lista nos dois canais, para não manter duas listas.
- **HU-8.** Como pessoa que usa a CLI, quero usar a CLI sem subir a API, para gerenciar tarefas só pelo terminal.
- **HU-9.** Como pessoa que usa a CLI ou a API, quero encontrar as tarefas depois de fechar o terminal ou reiniciar a API, para não perder o que registrei.

## 3. Requisitos funcionais (RF)

### Criar
- **RF-1.** A pessoa cria uma tarefa informando só o título.
- **RF-2.** O sistema tira os espaços das pontas do título. O título que sobra tem de 1 a 200 caracteres.
- **RF-3.** O sistema aceita título repetido. Cada tarefa tem o próprio identificador.
- **RF-4.** Toda tarefa nasce aberta, com um identificador único dado pelo sistema. O identificador não muda e nunca volta a ser usado.

### Listar
- **RF-5.** A pessoa lista as tarefas com um filtro opcional: `all`, `open` ou `done`. Sem filtro, o sistema usa `all`.
- **RF-6.** A lista segue a ordem de criação, da tarefa mais antiga para a mais nova. Cada tarefa da lista traz identificador, título e situação.

### Concluir
- **RF-7.** A pessoa conclui uma tarefa pelo identificador. A situação passa de aberta para concluída.
- **RF-8.** O sistema aceita concluir uma tarefa já concluída. O pedido não muda nada, e a tarefa continua concluída.

### Remover
- **RF-9.** A pessoa remove uma tarefa pelo identificador, esteja ela aberta ou concluída. A remoção não tem como desfazer.
- **RF-10.** Na CLI, a remoção exige confirmação. Antes de perguntar, a CLI mostra o identificador e o título da tarefa. Só uma resposta afirmativa remove; resposta vazia vale como não.
- **RF-11.** Na API, o pedido de remoção já é a intenção explícita. A tarefa sai sem pergunta.

### Canais
- **RF-12.** As quatro operações existem nos dois canais: API (HTTP) e CLI.
- **RF-13.** A CLI e a API são duas entradas para as mesmas regras de negócio. A CLI não passa pela API e funciona com ou sem a API em execução.
- **RF-14.** Cada comando da CLI roda e termina. A CLI termina com código de saída 0 quando o comando dá certo e com código diferente de 0 quando ele falha. Desistir da remoção não é falha.
- **RF-15.** Se a pessoa chama a CLI sem comando ou com comando desconhecido, a CLI mostra os comandos aceitos.

### Arquivo local
- **RF-16.** A persistência guarda as tarefas em memória enquanto o programa roda. A CLI e a API leem e gravam o mesmo arquivo local: o que um canal muda, o outro vê.
- **RF-17.** As tarefas continuam no arquivo depois que a CLI termina ou a API para. Se o arquivo ainda não existe, o sistema começa com a lista vazia.
- **RF-18.** A CLI e a API podem rodar ao mesmo tempo. Uma mudança feita por um canal não desfaz a mudança feita pelo outro.
  - *Nota do plano, aceita pelo Arthur em 2026-11-28:* se a CLI e a API gravam no mesmo instante, com poucos milissegundos de diferença, uma das mudanças pode se perder.
- **RF-19.** O arquivo local não entra no repositório git.

### Erros
- **RF-20.** Se um pedido falha por motivo previsível, o sistema não muda nenhuma tarefa e informa o motivo em português. Os motivos previsíveis são: tarefa não encontrada, título inválido, filtro inválido, entrada em formato inválido, arquivo local inacessível e, na CLI, comando desconhecido.

## 4. Critérios de aceite (CA)

Formato EARS (em inglês *Easy Approach to Requirements Syntax*, um modelo de frase para requisito): "Quando <evento>, o sistema <resposta>". Os critérios valem para os dois canais, salvo quando citam a API ou a CLI. Três verbos têm sentido fixo:

- **Devolver:** a API responde com o dado; a CLI mostra o dado no terminal.
- **Informar:** a API responde com a mensagem; a CLI mostra a mensagem.
- **Recusar:** o sistema não muda nenhuma tarefa e informa o motivo em português. Na CLI, o código de saída é diferente de 0.

### Criar
- **CA-1** (RF-1, RF-4). Quando a pessoa cria uma tarefa com título de 1 a 200 caracteres, o sistema guarda a tarefa na situação aberta e devolve identificador, título e situação.
- **CA-2** (RF-2). Quando o título chega com espaços nas pontas, o sistema guarda o título sem esses espaços.
- **CA-3** (RF-2). Quando o título falta, está vazio ou só tem espaços, o sistema recusa a criação e informa que o título é obrigatório.
- **CA-4** (RF-2). Quando o título, sem os espaços das pontas, passa de 200 caracteres, o sistema recusa a criação e informa o limite de 200.
- **CA-5** (RF-3). Quando a pessoa cria duas tarefas com o mesmo título, o sistema guarda as duas, com identificadores diferentes.
- **CA-6** (RF-4). Quando a pessoa cria uma tarefa depois de remover outra, o sistema dá à nova um identificador que nenhuma tarefa anterior usou.

### Listar
- **CA-7** (RF-5, RF-6). Quando a pessoa lista sem filtro ou com `all`, o sistema devolve todas as tarefas, da mais antiga para a mais nova.
- **CA-8** (RF-5). Quando a pessoa lista com `open`, o sistema devolve só as tarefas abertas.
- **CA-9** (RF-5). Quando a pessoa lista com `done`, o sistema devolve só as tarefas concluídas.
- **CA-10** (RF-5, RF-20). Quando o filtro tem outro valor, o sistema recusa a listagem e informa os valores aceitos.
- **CA-11** (RF-6). Quando nenhuma tarefa atende ao filtro, a API devolve uma lista vazia, e a CLI informa que não há tarefas.

### Concluir
- **CA-12** (RF-7). Quando a pessoa conclui uma tarefa aberta, o sistema muda a situação para concluída e devolve a tarefa.
- **CA-13** (RF-8). Quando a pessoa conclui uma tarefa já concluída, o sistema responde com sucesso e devolve a tarefa, ainda concluída.
- **CA-14** (RF-7, RF-20). Quando a pessoa conclui uma tarefa que não existe, o sistema recusa e informa que a tarefa não foi encontrada.

### Remover
- **CA-15** (RF-9, RF-11). Quando a pessoa remove pela API uma tarefa que existe, aberta ou concluída, o sistema remove a tarefa sem pedir confirmação.
- **CA-16** (RF-10). Quando a pessoa pede pela CLI a remoção de uma tarefa que existe, a CLI mostra identificador e título e pede confirmação.
- **CA-17** (RF-9, RF-10). Quando a pessoa confirma a remoção na CLI, o sistema remove a tarefa, aberta ou concluída, e informa a remoção.
- **CA-18** (RF-10, RF-14). Quando a pessoa não confirma, com resposta vazia ou não afirmativa, a CLI não remove a tarefa, informa que nada mudou e termina com código 0.
- **CA-19** (RF-9, RF-20). Quando a pessoa remove uma tarefa que não existe, o sistema recusa e informa que a tarefa não foi encontrada, sem pedir confirmação.
- **CA-20** (RF-9). Quando a pessoa lista as tarefas depois de uma remoção, o sistema não devolve a tarefa removida.

### Canais
- **CA-21** (RF-12, RF-16). Quando a pessoa cria, conclui ou remove uma tarefa por um canal, o outro canal mostra a mudança na listagem seguinte.
- **CA-22** (RF-13). Quando a API não está em execução, a CLI executa o comando normalmente.
- **CA-23** (RF-14). Quando um comando da CLI dá certo, a CLI termina com código de saída 0.
- **CA-24** (RF-15). Quando a pessoa chama a CLI sem comando ou com comando desconhecido, a CLI recusa e mostra os comandos aceitos.

### Arquivo local
- **CA-25** (RF-17). Quando a CLI termina ou a API reinicia, o sistema mantém as tarefas no arquivo, e a listagem seguinte devolve as mesmas tarefas.
- **CA-26** (RF-17). Quando o arquivo local ainda não existe, o sistema trata a lista como vazia e cria o arquivo na primeira gravação.
- **CA-27** (RF-18). Quando a CLI muda uma tarefa com a API em execução e depois a API muda outra, o sistema guarda as duas mudanças.
- **CA-28** (RF-19). Quando o sistema grava tarefas, o arquivo local fica fora do controle do git.
- **CA-29** (RF-20). Quando o arquivo local existe, mas não pode ser lido ou gravado, o sistema recusa o pedido e informa que não conseguiu acessar o arquivo.

### Erros
- **CA-30** (RF-20). Quando a entrada chega em formato inválido, o sistema recusa o pedido e informa o problema.

## 5. Fora do escopo

- Editar o título de uma tarefa.
- Reabrir uma tarefa concluída.
- Banco de dados, arquivo fora da máquina local, cópia de segurança e migração de dados.
- Login, permissão e uma lista por pessoa: há uma lista só, para quem usa a máquina.
- Paginação, busca por texto e outra ordem na listagem.
- Campos além de título e situação, como descrição, prazo, prioridade ou etiqueta.
- Remover várias tarefas de uma vez ou desfazer uma remoção.
- Opção da CLI para remover sem confirmação, para uso automatizado.

## 6. Questões em aberto

Nenhuma. As decisões da revisão humana estão abaixo.

### Resolvidas na revisão humana de 2026-11-28

- **Caminho da CLI:** a CLI usa a mesma camada de serviço da API, com entrada própria, sem passar pela API (RF-13). O "cli → service" da constituição e do `CLAUDE.md` continua certo.
- **Onde as tarefas ficam:** a persistência fica em memória, como diz o `CLAUDE.md`. A CLI e a API leem e gravam o mesmo arquivo local (RF-16 a RF-19). Sem banco de dados, a "Stack obrigatória" da constituição não muda.
- **Remover tarefa que não existe:** o sistema recusa com "não encontrada" (CA-19). Concluir aceita repetição; remover, não.
- **Termo do domínio:** "tarefa" é o termo desta funcionalidade. A descrição do projeto no `CLAUDE.md` continua "API e CLI de notas".
- **Formato do identificador da tarefa:** o `/planejar` decide e justifica, pensando em quem digita o identificador na CLI.
