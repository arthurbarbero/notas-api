import { desenhar, estadoInicial, executar, type Acao, type Estado, type Filtro } from './tela.js'

// O fetch do navegador exige o this da janela: sem o bind, uma chamada como dependencias.fetch() falha.
const dependencias = { fetch: globalThis.fetch.bind(globalThis), agora: () => performance.now() }

const regioes = {
  lista: document.querySelector('#lista') as HTMLUListElement,
  painel: document.querySelector('#painel') as HTMLDivElement,
  aviso: document.querySelector('#aviso') as HTMLParagraphElement,
}
const tituloDaLista = document.querySelector('#titulo-tarefas') as HTMLHeadingElement
const dialogo = document.querySelector('#confirmacao') as HTMLDialogElement
const textoDaConfirmacao = document.querySelector('#texto-confirmacao') as HTMLParagraphElement
const filtros = [...document.querySelectorAll<HTMLButtonElement>('button[data-acao="listar"]')]

let estado = estadoInicial
let desenhoAnterior = { lista: '', painel: '', aviso: '', confirmacao: '' }
let fila = Promise.resolve()

function mostrar(novo: Estado): void {
  const desenho = desenhar(novo)
  if (novo.confirmacao === undefined && dialogo.open) dialogo.close()

  const focado = regioes.lista.contains(document.activeElement) ? (document.activeElement as HTMLElement) : undefined
  for (const regiao of ['lista', 'painel', 'aviso'] as const) {
    if (desenho[regiao] !== desenhoAnterior[regiao]) regioes[regiao].innerHTML = desenho[regiao]
  }
  desenhoAnterior = desenho
  if (focado !== undefined && !focado.isConnected) {
    const botoes = [...regioes.lista.querySelectorAll<HTMLButtonElement>('button[data-acao]')]
    const alvo = botoes.find((botao) => botao.dataset.acao === focado.dataset.acao && botao.dataset.id === focado.dataset.id) ?? tituloDaLista
    alvo.focus()
  }

  for (const botao of filtros) botao.setAttribute('aria-pressed', String(botao.dataset.filtro === novo.filtro))
  if (novo.confirmacao !== undefined && !dialogo.open) {
    textoDaConfirmacao.innerHTML = desenho.confirmacao
    dialogo.showModal()
  }
}

function despachar(acao: Acao): void {
  fila = fila
    .then(() => executar(estado, acao, dependencias))
    .then((novo) => {
      estado = novo
      mostrar(novo)
    })
    .catch((erro: unknown) => console.error({ mensagem: 'A página não conseguiu executar a ação.', content: { acao, erro } }))
}

document.addEventListener('click', (evento) => {
  const botao = (evento.target as Element).closest<HTMLButtonElement>('button[data-acao]')
  if (botao === null) return
  const { acao, id = '', filtro = 'all' } = botao.dataset
  switch (acao) {
    case 'listar':
      despachar({ tipo: 'listar', filtro: filtro as Filtro })
      break
    case 'atualizar':
      despachar({ tipo: 'listar', filtro: estado.filtro })
      break
    case 'concluir':
    case 'pedirRemocao':
      despachar({ tipo: acao, id })
      break
    case 'confirmarRemocao':
    case 'desistirDaRemocao':
    case 'limparPainel':
      despachar({ tipo: acao })
      break
  }
})

document.addEventListener('submit', (evento) => {
  evento.preventDefault()
  const formulario = evento.target as HTMLFormElement
  const dados = new FormData(formulario)
  switch (formulario.dataset.acao) {
    case 'criar':
      despachar({ tipo: 'criar', titulo: String(dados.get('titulo') ?? '') })
      break
    case 'idLivre': {
      const id = String(dados.get('id') ?? '')
      const remover = (evento.submitter as HTMLButtonElement | null)?.value === 'remover'
      despachar(remover ? { tipo: 'pedirRemocao', id } : { tipo: 'concluir', id })
      break
    }
    case 'listarLivre':
      despachar({ tipo: 'listarLivre', filtro: String(dados.get('filtro') ?? '') })
      break
  }
})

// O Esc fecha o diálogo sozinho. Se o estado ainda pede confirmação, a pessoa desistiu da remoção.
dialogo.addEventListener('close', () => {
  if (estado.confirmacao !== undefined) despachar({ tipo: 'desistirDaRemocao' })
})

mostrar(estado)
despachar({ tipo: 'listar', filtro: 'all' })
