import { z } from 'zod'
import { IdDaTarefaSchema, TarefaSchema, type IdDaTarefa, type Tarefa } from '../domain/tarefa.js'

export interface RepositorioDeTarefas {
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
