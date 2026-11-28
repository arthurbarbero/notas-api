import { z } from 'zod'
import { IdDaTarefaSchema, TarefaSchema, type IdDaTarefa, type Tarefa } from '../domain/tarefa.js'

// DDD-210: Repositório. O serviço guarda e busca tarefas por esta interface, sem saber onde elas moram.
// Trocar a memória por um arquivo, ou por um banco, não muda uma linha do serviço.
export interface RepositorioDeTarefas {
  // DDD-220: Identidade dada pelo repositório. Quem guarda as tarefas sabe qual número vem depois.
  // O serviço entrega só a regra de nascimento, e o número e a gravação acontecem juntos.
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
