export type TarefaDaApi = { id: number; titulo: string; situacao: 'open' | 'done' }
export type ErroDaApi = { erro: string; mensagem: string }

export type Pedido = { metodo: 'GET' | 'POST' | 'DELETE'; caminho: string; corpo?: string }
export type Resposta = { status: number; textoDoStatus: string; corpo: string; dados: unknown }
export type Registro = { pedido: Pedido; resposta?: Resposta; tempoEmMs: number }

export type DependenciasDoCliente = { fetch: typeof globalThis.fetch; agora: () => number }

export async function fazerPedido(pedido: Pedido, { fetch, agora }: DependenciasDoCliente): Promise<Registro> {
  const inicio = agora()
  const opcoes = {
    method: pedido.metodo,
    headers: pedido.corpo === undefined ? undefined : { 'content-type': 'application/json' },
    body: pedido.corpo,
  } as RequestInit
  const resposta = await fetch(pedido.caminho, opcoes)
    .then(async (recebida) => {
      const dados: unknown = await recebida.clone().json().catch(() => undefined)
      return { status: recebida.status, textoDoStatus: recebida.statusText, corpo: await recebida.text(), dados } as Resposta
    })
    .catch(() => undefined)
  return { pedido, resposta, tempoEmMs: agora() - inicio } as Registro
}
