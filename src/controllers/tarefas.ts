import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import { json } from 'node:stream/consumers'
import { z } from 'zod'
import { ArmazenamentoIndisponivel, TarefaNaoEncontrada } from '../domain/erros.js'
import { CorpoDeCriacaoSchema, FiltroSchema, IdEmTextoSchema } from '../domain/tarefa.js'
import {
  concluirTarefa,
  criarTarefa,
  listarTarefas,
  removerTarefa,
  type DependenciasDoServico,
} from '../service/tarefas.js'
import { entregarArquivoDaPagina } from './pagina.js'

type Falha = { status: number; erro: string; mensagem: string }

const CABECALHO_JSON = { 'content-type': 'application/json; charset=utf-8' }

class JsonInvalido extends Error {
  constructor(causa: unknown) {
    super('O corpo do pedido não é um JSON válido.', { cause: causa })
    this.name = 'JsonInvalido'
  }
}

class RotaNaoEncontrada extends Error {
  constructor(metodo: string, caminho: string) {
    super(`A rota ${metodo} ${caminho} não existe.`)
    this.name = 'RotaNaoEncontrada'
  }
}

export function criarServidor({ repositorio }: DependenciasDoServico): Server {
  return createServer((pedido, resposta) => {
    atender(pedido, resposta, { repositorio }).catch((erro: unknown) => {
      const falha = traduzirErro(erro)
      const registro = { mensagem: falha.mensagem, content: { metodo: pedido.method, url: pedido.url, status: falha.status, erro } }
      if (falha.status >= 500) console.error(registro)
      else console.warn(registro)
      resposta.writeHead(falha.status, CABECALHO_JSON).end(JSON.stringify({ erro: falha.erro, mensagem: falha.mensagem }))
    })
  })
}

// DDD-410: Validação na fronteira. O que chega pela rede ainda não é domínio e passa antes pelos esquemas.
// Depois disso, o serviço recebe um Titulo e um Filtro válidos, e nenhuma camada de dentro confere de novo.
async function atender(pedido: IncomingMessage, resposta: ServerResponse, { repositorio }: DependenciasDoServico): Promise<void> {
  const { pathname, searchParams } = new URL(pedido.url ?? '/', 'http://localhost')
  const rota = `${pedido.method} ${pathname}`

  if (rota === 'POST /tarefas') {
    const corpo = await json(pedido).catch((causa: unknown) => {
      throw new JsonInvalido(causa)
    })
    const { titulo } = CorpoDeCriacaoSchema.parse(corpo)
    const tarefa = await criarTarefa(titulo, { repositorio })
    resposta.writeHead(201, CABECALHO_JSON).end(JSON.stringify(tarefa))
    return
  }

  if (rota === 'GET /tarefas') {
    const filtro = FiltroSchema.parse(searchParams.get('filtro') ?? undefined)
    const tarefas = await listarTarefas(filtro, { repositorio })
    resposta.writeHead(200, CABECALHO_JSON).end(JSON.stringify(tarefas))
    return
  }

  const concluir = /^POST \/tarefas\/([^/]+)\/concluir$/.exec(rota)
  if (concluir) {
    const tarefa = await concluirTarefa(IdEmTextoSchema.parse(concluir[1]), { repositorio })
    resposta.writeHead(200, CABECALHO_JSON).end(JSON.stringify(tarefa))
    return
  }

  const remover = /^DELETE \/tarefas\/([^/]+)$/.exec(rota)
  if (remover) {
    await removerTarefa(IdEmTextoSchema.parse(remover[1]), { repositorio })
    resposta.writeHead(204).end()
    return
  }

  if (pedido.method === 'GET' && (await entregarArquivoDaPagina(pathname, resposta))) return

  throw new RotaNaoEncontrada(pedido.method ?? '', pathname)
}

// DDD-420: Tradução de erro na borda. Os erros do domínio não carregam status HTTP: esta tabela dá o status.
// Erro fora da tabela vira erro_interno, e o detalhe dele fica só no log, sem vazar para quem chamou.
function traduzirErro(erro: unknown): Falha {
  if (erro instanceof JsonInvalido) return { status: 400, erro: 'entrada_invalida', mensagem: erro.message }
  if (erro instanceof z.ZodError) {
    return { status: 400, erro: 'entrada_invalida', mensagem: erro.issues.map((problema) => problema.message).join(' ') }
  }
  if (erro instanceof TarefaNaoEncontrada) return { status: 404, erro: 'tarefa_nao_encontrada', mensagem: erro.message }
  if (erro instanceof RotaNaoEncontrada) return { status: 404, erro: 'rota_nao_encontrada', mensagem: erro.message }
  if (erro instanceof ArmazenamentoIndisponivel) return { status: 500, erro: 'armazenamento_indisponivel', mensagem: erro.message }
  return { status: 500, erro: 'erro_interno', mensagem: 'Erro interno.' }
}
