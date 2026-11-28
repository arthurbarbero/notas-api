import { TarefaNaoEncontrada } from '../domain/erros.js'
import type { Filtro, IdDaTarefa, Tarefa, Titulo } from '../domain/tarefa.js'
import type { RepositorioDeTarefas } from '../store/repositorio.js'

export type DependenciasDoServico = { repositorio: RepositorioDeTarefas }

// DDD-310: Serviço de aplicação. Cada função é um caso de uso da spec e guarda as regras dele,
// como "a tarefa nasce aberta". O serviço coordena o domínio e o repositório, e nenhuma regra fica na borda.
export async function criarTarefa(titulo: Titulo, { repositorio }: DependenciasDoServico): Promise<Tarefa> {
  return repositorio.adicionar((id) => ({ id, titulo, situacao: 'open' }) as Tarefa)
}

export async function listarTarefas(filtro: Filtro, { repositorio }: DependenciasDoServico): Promise<Tarefa[]> {
  const tarefas = await repositorio.listar()
  return filtro === 'all' ? tarefas : tarefas.filter((tarefa) => tarefa.situacao === filtro)
}

export async function buscarTarefa(id: IdDaTarefa, { repositorio }: DependenciasDoServico): Promise<Tarefa> {
  const tarefa = await repositorio.buscar(id)
  if (tarefa === undefined) throw new TarefaNaoEncontrada(id)
  return tarefa
}

export async function concluirTarefa(id: IdDaTarefa, { repositorio }: DependenciasDoServico): Promise<Tarefa> {
  const tarefa = await buscarTarefa(id, { repositorio })
  if (tarefa.situacao === 'done') return tarefa
  const concluida = { ...tarefa, situacao: 'done' } as Tarefa
  // Entre a busca e a gravação, outro processo pode ter removido a tarefa.
  const gravou = await repositorio.atualizar(concluida)
  if (!gravou) throw new TarefaNaoEncontrada(id)
  return concluida
}

export async function removerTarefa(id: IdDaTarefa, { repositorio }: DependenciasDoServico): Promise<Tarefa> {
  const tarefa = await buscarTarefa(id, { repositorio })
  const removeu = await repositorio.remover(id)
  if (!removeu) throw new TarefaNaoEncontrada(id)
  return tarefa
}
