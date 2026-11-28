import { join } from 'node:path'
import { createInterface } from 'node:readline/promises'
import { z } from 'zod'
import { ArmazenamentoIndisponivel, TarefaNaoEncontrada } from './domain/erros.js'
import { FiltroSchema, IdEmTextoSchema, TituloSchema, type Situacao } from './domain/tarefa.js'
import {
  buscarTarefa,
  concluirTarefa,
  criarTarefa,
  listarTarefas,
  removerTarefa,
  type DependenciasDoServico,
} from './service/tarefas.js'
import { RepositorioEmArquivo } from './store/repositorio-em-arquivo.js'

const USO = [
  'Uso: npm run cli -- <comando>',
  '  criar <título>           cria uma tarefa',
  '  listar [all|open|done]   lista as tarefas (padrão: all)',
  '  concluir <id>            conclui uma tarefa',
  '  remover <id>             remove uma tarefa, depois de confirmar',
].join('\n')

const NOME_DA_SITUACAO = { open: 'aberta', done: 'concluída' } as Record<Situacao, string>

class ComandoDesconhecido extends Error {
  readonly comando: string | undefined

  constructor(comando: string | undefined) {
    super(comando === undefined ? 'Nenhum comando informado.' : `O comando "${comando}" não existe.`)
    this.name = 'ComandoDesconhecido'
    this.comando = comando
  }
}

class ArgumentoAMais extends Error {
  constructor(comando: string) {
    super(`O comando ${comando} aceita só um argumento.`)
    this.name = 'ArgumentoAMais'
  }
}

// DDD-430: Duas bordas, um domínio. A CLI valida com os mesmos esquemas e chama o mesmo serviço da API.
// Nenhuma regra de negócio mora aqui: a CLI só traduz argumentos em pedidos, e erros em texto e código de saída.
async function executar(comando: string | undefined, argumentos: string[], { repositorio }: DependenciasDoServico): Promise<void> {
  if (comando === 'criar') {
    const tarefa = await criarTarefa(TituloSchema.parse(argumentos.join(' ')), { repositorio })
    console.log(`Criada: #${tarefa.id} [${NOME_DA_SITUACAO[tarefa.situacao]}] ${tarefa.titulo}`)
    return
  }

  if (comando === 'listar') {
    if (argumentos.length > 1) throw new ArgumentoAMais(comando)
    const tarefas = await listarTarefas(FiltroSchema.parse(argumentos[0]), { repositorio })
    const linhas = tarefas.map((tarefa) => `#${tarefa.id} [${NOME_DA_SITUACAO[tarefa.situacao]}] ${tarefa.titulo}`)
    console.log(linhas.length === 0 ? 'Nenhuma tarefa.' : linhas.join('\n'))
    return
  }

  if (comando === 'concluir') {
    if (argumentos.length > 1) throw new ArgumentoAMais(comando)
    const tarefa = await concluirTarefa(IdEmTextoSchema.parse(argumentos[0]), { repositorio })
    console.log(`Concluída: #${tarefa.id} ${tarefa.titulo}`)
    return
  }

  if (comando === 'remover') {
    if (argumentos.length > 1) throw new ArgumentoAMais(comando)
    const tarefa = await buscarTarefa(IdEmTextoSchema.parse(argumentos[0]), { repositorio })
    const leitor = createInterface({ input: process.stdin, output: process.stdout })
    // Sem o sinal, a pergunta nunca termina se a entrada fecha sem resposta, e o Node sai com código 13.
    // O Ctrl+C também fecha o leitor, e por isso também vale como "não".
    const fechou = new AbortController()
    leitor.once('close', () => fechou.abort())
    const resposta = await leitor
      .question(`Remover #${tarefa.id} "${tarefa.titulo}"? (s/N) `, { signal: fechou.signal })
      .catch((erro: unknown) => {
        if ((erro as Error).name === 'AbortError') return ''
        throw erro
      })
    leitor.close()
    if (!['s', 'sim'].includes(resposta.trim().toLowerCase())) {
      console.log('Nada mudou.')
      return
    }
    const removida = await removerTarefa(tarefa.id, { repositorio })
    console.log(`Removida: #${removida.id} ${removida.titulo}`)
    return
  }

  throw new ComandoDesconhecido(comando)
}

const arquivo = process.env.TAREFAS_ARQUIVO || join(import.meta.dirname, '..', 'data', 'tarefas.json')
const [comando, ...argumentos] = process.argv.slice(2)

await executar(comando, argumentos, { repositorio: new RepositorioEmArquivo(arquivo) }).catch((erro: unknown) => {
  process.exitCode = 1
  if (erro instanceof ComandoDesconhecido) {
    if (erro.comando !== undefined) console.error(`Erro: ${erro.message}`)
    console.error(USO)
    return
  }
  if (erro instanceof z.ZodError) {
    console.error(`Erro: ${erro.issues.map((problema) => problema.message).join(' ')}`)
    return
  }
  if (erro instanceof TarefaNaoEncontrada || erro instanceof ArgumentoAMais) {
    console.error(`Erro: ${erro.message}`)
    return
  }
  const mensagem = erro instanceof ArmazenamentoIndisponivel ? erro.message : 'Erro interno.'
  console.error({ mensagem, content: { comando, argumentos, arquivo, erro } })
  console.error(`Erro: ${mensagem}`)
})
