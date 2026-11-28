import type { IdDaTarefa } from './tarefa.js'

// DDD-140: Erro de domínio. Uma falha prevista é uma classe com nome do negócio, não um texto solto.
// Cada borda decide como mostrar o erro: status HTTP na API, mensagem e código de saída na CLI.
export class TarefaNaoEncontrada extends Error {
  readonly id: IdDaTarefa

  constructor(id: IdDaTarefa) {
    super(`A tarefa ${id} não foi encontrada.`)
    this.name = 'TarefaNaoEncontrada'
    this.id = id
  }
}

// Mora no domínio para a borda HTTP traduzir esta falha sem importar de src/store/.
export class ArmazenamentoIndisponivel extends Error {
  readonly caminho: string

  constructor(caminho: string, causa: unknown) {
    super('Não foi possível acessar o arquivo de tarefas.', { cause: causa })
    this.name = 'ArmazenamentoIndisponivel'
    this.caminho = caminho
  }
}
