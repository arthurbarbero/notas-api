import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { setTimeout as esperar } from 'node:timers/promises'
import { ArmazenamentoIndisponivel } from '../domain/erros.js'
import type { IdDaTarefa, Tarefa } from '../domain/tarefa.js'
import { EstadoDasTarefasSchema, type EstadoDasTarefas, type RepositorioDeTarefas } from './repositorio.js'

type Operacao<T> = (estado: EstadoDasTarefas) => { resultado: T; mudou: boolean }
type Trocar = (de: string, para: string) => Promise<void>
export type OpcoesDoArquivo = { trocar?: Trocar }

const CODIGOS_DE_ARQUIVO_OCUPADO = ['EPERM', 'EBUSY', 'EACCES']

// DDD-230: Implementação trocável. Arquivo, fila e troca atômica são detalhes desta classe.
// Nenhum deles aparece na interface, e por isso o domínio e o serviço continuam sem saber que existe um disco.
export class RepositorioEmArquivo implements RepositorioDeTarefas {
  readonly #caminho: string
  readonly #trocar: Trocar
  #fila: Promise<unknown> = Promise.resolve()

  constructor(caminho: string, { trocar = rename }: OpcoesDoArquivo = {}) {
    this.#caminho = caminho
    this.#trocar = trocar
  }

  adicionar(montar: (id: IdDaTarefa) => Tarefa): Promise<Tarefa> {
    return this.#operar((estado) => {
      const tarefa = montar(estado.proximoId)
      estado.proximoId += 1
      estado.tarefas.push(tarefa)
      return { resultado: tarefa, mudou: true }
    })
  }

  atualizar(tarefa: Tarefa): Promise<boolean> {
    return this.#operar((estado) => {
      const posicao = estado.tarefas.findIndex((atual) => atual.id === tarefa.id)
      if (posicao === -1) return { resultado: false, mudou: false }
      estado.tarefas[posicao] = tarefa
      return { resultado: true, mudou: true }
    })
  }

  buscar(id: IdDaTarefa): Promise<Tarefa | undefined> {
    return this.#operar((estado) => ({ resultado: estado.tarefas.find((tarefa) => tarefa.id === id), mudou: false }))
  }

  listar(): Promise<Tarefa[]> {
    return this.#operar((estado) => ({ resultado: estado.tarefas, mudou: false }))
  }

  remover(id: IdDaTarefa): Promise<boolean> {
    return this.#operar((estado) => {
      const posicao = estado.tarefas.findIndex((tarefa) => tarefa.id === id)
      if (posicao === -1) return { resultado: false, mudou: false }
      estado.tarefas.splice(posicao, 1)
      return { resultado: true, mudou: true }
    })
  }

  // Cada operação lê o arquivo de novo, sem cópia guardada: assim a API vê o que a CLI gravou.
  // A fila faz as operações desta instância rodarem uma de cada vez, e uma gravação não apaga a outra.
  #operar<T>(operacao: Operacao<T>): Promise<T> {
    const vez = this.#fila
      .then(() => readFile(this.#caminho, 'utf8'))
      .then((texto) => EstadoDasTarefasSchema.parse(JSON.parse(texto)))
      .catch((erro: unknown) => {
        if ((erro as NodeJS.ErrnoException).code === 'ENOENT') return { proximoId: 1, tarefas: [] } as EstadoDasTarefas
        throw new ArmazenamentoIndisponivel(this.#caminho, erro)
      })
      .then((estado) => {
        const { resultado, mudou } = operacao(estado)
        if (!mudou) return resultado
        // O temporário fica na mesma pasta, porque o rename só troca o arquivo de uma vez dentro do mesmo disco.
        // Se o programa parar no meio, o arquivo antigo continua inteiro.
        const temporario = `${this.#caminho}.${randomUUID()}.tmp`
        // No Windows, o rename falha com EPERM enquanto outro processo lê o arquivo. Pouco depois, ele passa.
        const trocarComNovaTentativa = (restantes: number): Promise<void> =>
          this.#trocar(temporario, this.#caminho).catch((erro: unknown) => {
            if (restantes === 0 || !CODIGOS_DE_ARQUIVO_OCUPADO.includes((erro as NodeJS.ErrnoException).code ?? '')) throw erro
            return esperar(20).then(() => trocarComNovaTentativa(restantes - 1))
          })
        return mkdir(dirname(this.#caminho), { recursive: true })
          .then(() => writeFile(temporario, `${JSON.stringify(estado, null, 2)}\n`))
          .then(() => trocarComNovaTentativa(5))
          .catch((erro: unknown) =>
            rm(temporario, { force: true }).finally(() => {
              throw new ArmazenamentoIndisponivel(this.#caminho, erro)
            }),
          )
          .then(() => resultado)
      })
    this.#fila = vez.catch(() => undefined)
    return vez
  }
}
