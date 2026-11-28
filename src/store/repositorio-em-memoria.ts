import type { IdDaTarefa, Tarefa } from '../domain/tarefa.js'
import type { EstadoDasTarefas, RepositorioDeTarefas } from './repositorio.js'

// Só os testes usam esta versão: ela cumpre o mesmo contrato da versão em arquivo, sem tocar o disco.
export class RepositorioEmMemoria implements RepositorioDeTarefas {
  #estado = { proximoId: 1, tarefas: [] } as EstadoDasTarefas

  async adicionar(montar: (id: IdDaTarefa) => Tarefa): Promise<Tarefa> {
    const tarefa = montar(this.#estado.proximoId)
    this.#estado.proximoId += 1
    this.#estado.tarefas.push(tarefa)
    return tarefa
  }

  async atualizar(tarefa: Tarefa): Promise<boolean> {
    const posicao = this.#estado.tarefas.findIndex((atual) => atual.id === tarefa.id)
    if (posicao === -1) return false
    this.#estado.tarefas[posicao] = tarefa
    return true
  }

  async buscar(id: IdDaTarefa): Promise<Tarefa | undefined> {
    return this.#estado.tarefas.find((tarefa) => tarefa.id === id)
  }

  async listar(): Promise<Tarefa[]> {
    return [...this.#estado.tarefas]
  }

  async remover(id: IdDaTarefa): Promise<boolean> {
    const posicao = this.#estado.tarefas.findIndex((tarefa) => tarefa.id === id)
    if (posicao === -1) return false
    this.#estado.tarefas.splice(posicao, 1)
    return true
  }
}
