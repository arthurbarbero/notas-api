import { fazerPedido, type DependenciasDoCliente, type ErroDaApi, type Pedido, type Registro, type TarefaDaApi } from './cliente.js'

export type Filtro = 'all' | 'open' | 'done'

export type Estado = Readonly<{
  filtro: Filtro
  tarefas: readonly TarefaDaApi[]
  registros: readonly Registro[]
  aviso?: string
  confirmacao?: { id: string; titulo?: string }
}>

export type Acao =
  | { tipo: 'listar'; filtro: Filtro }
  | { tipo: 'listarLivre'; filtro: string }
  | { tipo: 'criar'; titulo: string }
  | { tipo: 'concluir'; id: string }
  | { tipo: 'pedirRemocao'; id: string }
  | { tipo: 'confirmarRemocao' }
  | { tipo: 'desistirDaRemocao' }
  | { tipo: 'limparPainel' }

export const estadoInicial = { filtro: 'all', tarefas: [], registros: [] } as Estado

export async function executar(estado: Estado, acao: Acao, { fetch, agora }: DependenciasDoCliente): Promise<Estado> {
  let pedido = {} as Pedido
  switch (acao.tipo) {
    case 'pedirRemocao': {
      const titulo = estado.tarefas.find((tarefa) => String(tarefa.id) === acao.id)?.titulo
      return { ...estado, confirmacao: { id: acao.id, titulo } }
    }
    case 'desistirDaRemocao':
      return { ...estado, confirmacao: undefined }
    case 'limparPainel':
      return { ...estado, registros: [] }
    case 'listar':
    case 'listarLivre':
      pedido = { metodo: 'GET', caminho: `/tarefas?filtro=${encodeURIComponent(acao.filtro)}` }
      break
    case 'criar':
      pedido = { metodo: 'POST', caminho: '/tarefas', corpo: JSON.stringify({ titulo: acao.titulo }) }
      break
    case 'concluir':
      pedido = { metodo: 'POST', caminho: `/tarefas/${encodeURIComponent(acao.id)}/concluir` }
      break
    case 'confirmarRemocao':
      if (estado.confirmacao === undefined) return estado
      pedido = { metodo: 'DELETE', caminho: `/tarefas/${encodeURIComponent(estado.confirmacao.id)}` }
      break
  }

  const registro = await fazerPedido(pedido, { fetch, agora })
  const { resposta } = registro
  const deuCerto = resposta !== undefined && resposta.status >= 200 && resposta.status < 300
  const mensagemDaApi = (resposta?.dados as Partial<ErroDaApi> | null | undefined)?.mensagem
  const novo = {
    ...estado,
    registros: [registro, ...estado.registros],
    aviso: deuCerto
      ? undefined
      : resposta === undefined
        ? 'A API não respondeu. Suba a API com npm run dev e tente de novo.'
        : typeof mensagemDaApi === 'string'
          ? mensagemDaApi
          : `A API respondeu com o status ${resposta.status}.`,
    confirmacao: acao.tipo === 'confirmarRemocao' ? undefined : estado.confirmacao,
  } as Estado

  if (acao.tipo === 'listar' && resposta?.status === 200 && Array.isArray(resposta.dados)) {
    return { ...novo, filtro: acao.filtro, tarefas: resposta.dados as TarefaDaApi[] }
  }
  if (deuCerto && acao.tipo !== 'listar' && acao.tipo !== 'listarLivre') {
    return executar(novo, { tipo: 'listar', filtro: novo.filtro }, { fetch, agora })
  }
  return novo
}
