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

const ENTIDADES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as Record<string, string>

class HtmlSeguro {
  readonly html: string

  constructor(html: string) {
    this.html = html
  }
}

// O título é texto livre e não pode virar HTML (D-9). A política de segurança da página é a segunda barreira.
function html(partes: TemplateStringsArray, ...valores: unknown[]): HtmlSeguro {
  const escapar = (valor: unknown): string => {
    if (valor instanceof HtmlSeguro) return valor.html
    if (Array.isArray(valor)) return valor.map(escapar).join('')
    return String(valor ?? '').replace(/[&<>"']/g, (caractere) => ENTIDADES[caractere])
  }
  return new HtmlSeguro(partes.reduce((texto, parte, indice) => texto + escapar(valores[indice - 1]) + parte))
}

export function desenhar(estado: Estado): { lista: string; painel: string; aviso: string; confirmacao: string } {
  const tarefas = estado.tarefas.map((tarefa) => {
    const aberta = tarefa.situacao === 'open'
    const concluir = aberta
      ? html`<button type="button" class="botao botao--secundario" data-acao="concluir" data-id="${tarefa.id}" aria-label="Concluir a tarefa #${tarefa.id}">Concluir</button>`
      : ''
    return html`<li class="tarefa tarefa--${aberta ? 'aberta' : 'concluida'}">
  <span class="tarefa__id">#${tarefa.id}</span>
  <span class="tarefa__titulo">${tarefa.titulo}</span>
  <span class="tarefa__situacao">${aberta ? 'aberta' : 'concluída'}</span>
  <span class="tarefa__acoes">${concluir}<button type="button" class="botao botao--perigo" data-acao="pedirRemocao" data-id="${tarefa.id}" aria-label="Remover a tarefa #${tarefa.id}">Remover</button></span>
</li>`
  })

  const registros = estado.registros.map(({ pedido, resposta, tempoEmMs }) => {
    const tipo = resposta === undefined ? 'falha' : resposta.status >= 200 && resposta.status < 300 ? 'sucesso' : 'erro'
    let recebido = resposta?.corpo || 'Sem corpo.'
    if (resposta?.dados !== undefined) recebido = JSON.stringify(resposta.dados, null, 2)
    return html`<article class="registro registro--${tipo}">
  <p class="registro__linha">
    <span class="registro__metodo">${pedido.metodo}</span>
    <span class="registro__caminho">${pedido.caminho}</span>
    ${resposta === undefined ? '' : html`<span class="registro__status">${resposta.status} ${resposta.textoDoStatus}</span>`}
    <span class="registro__rotulo">${{ sucesso: 'sucesso', erro: 'erro', falha: 'sem resposta' }[tipo]}</span>
    <span class="registro__tempo">${Math.round(tempoEmMs)} ms</span>
  </p>
  <p class="registro__nome">Enviado</p>
  <pre class="registro__corpo">${pedido.corpo ?? 'Sem corpo.'}</pre>
  ${resposta === undefined ? '' : html`<p class="registro__nome">Recebido</p>
  <pre class="registro__corpo">${recebido}</pre>`}
</article>`
  })

  let confirmacao = html``
  if (estado.confirmacao !== undefined) {
    const { id, titulo } = estado.confirmacao
    confirmacao = titulo === undefined ? html`Remover a tarefa #${id}?` : html`Remover a tarefa #${id}, “${titulo}”?`
  }

  return {
    lista: (tarefas.length === 0 ? html`<li class="lista__vazia">Não há tarefas com esse filtro.</li>` : html`${tarefas}`).html,
    painel: (registros.length === 0 ? html`<p class="painel__vazio">Nenhum pedido ainda.</p>` : html`${registros}`).html,
    aviso: html`${estado.aviso}`.html,
    confirmacao: confirmacao.html,
  }
}
