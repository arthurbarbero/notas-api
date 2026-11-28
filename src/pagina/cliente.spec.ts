import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { describe, it, mock } from 'node:test'
import { fazerPedido, type Pedido } from './cliente.js'

describe('cliente da página', () => {
  it('003/CA-6: o fetch recebe o método, o caminho e o corpo sem mudança, com content-type JSON', async () => {
    const corpo = JSON.stringify({ titulo: `  ${'a'.repeat(201)}  ` })
    const fetch = mock.fn<typeof globalThis.fetch>(async () => new Response('{}', { status: 400, statusText: 'Bad Request' }))
    await fazerPedido({ metodo: 'POST', caminho: '/tarefas', corpo }, { fetch, agora: () => 0 })
    assert.equal(fetch.mock.callCount(), 1)
    const [caminho, opcoes] = fetch.mock.calls[0].arguments
    assert.equal(caminho, '/tarefas')
    assert.equal(opcoes?.method, 'POST')
    assert.equal(opcoes?.body, corpo)
    assert.equal(new Headers(opcoes?.headers).get('content-type'), 'application/json')
  })

  it('003/CA-17: sem corpo, o caminho vai sem mudança, e o pedido não leva content-type', async () => {
    const fetch = mock.fn<typeof globalThis.fetch>(async () => new Response('{}', { status: 400, statusText: 'Bad Request' }))
    await fazerPedido({ metodo: 'GET', caminho: '/tarefas?filtro=a%20b' }, { fetch, agora: () => 0 })
    const [caminho, opcoes] = fetch.mock.calls[0].arguments
    assert.equal(caminho, '/tarefas?filtro=a%20b')
    assert.equal(opcoes?.method, 'GET')
    assert.equal(opcoes?.body, undefined)
    assert.equal(new Headers(opcoes?.headers).has('content-type'), false)
  })

  it('003/CA-21: o tempo é a diferença entre a leitura do relógio antes do fetch e a leitura do fim', async () => {
    const leituras = [100, 112.5]
    const agora = mock.fn(() => leituras.shift() ?? Number.NaN)
    let leiturasAntesDoFetch = 0
    const fetch = mock.fn<typeof globalThis.fetch>(async () => {
      leiturasAntesDoFetch = agora.mock.callCount()
      return new Response('[]', { status: 200, statusText: 'OK' })
    })
    const registro = await fazerPedido({ metodo: 'GET', caminho: '/tarefas?filtro=all' }, { fetch, agora })
    assert.equal(leiturasAntesDoFetch, 1)
    assert.equal(agora.mock.callCount(), 2)
    assert.equal(registro.tempoEmMs, 12.5)
  })

  it('003/CA-19: a resposta JSON vira dados, e o status e o texto do status vêm da resposta', async () => {
    const erro = { erro: 'tarefa_nao_encontrada', mensagem: 'A tarefa 99 não foi encontrada.' }
    const fetch = mock.fn<typeof globalThis.fetch>(
      async () => new Response(JSON.stringify(erro), { status: 404, statusText: 'Not Found', headers: { 'content-type': 'application/json; charset=utf-8' } }),
    )
    const registro = await fazerPedido({ metodo: 'POST', caminho: '/tarefas/99/concluir' }, { fetch, agora: () => 0 })
    assert.deepEqual(registro.resposta, { status: 404, textoDoStatus: 'Not Found', corpo: JSON.stringify(erro), dados: erro })
  })

  it('003/CA-22: um 204 vira corpo vazio, sem dados', async () => {
    const fetch = mock.fn<typeof globalThis.fetch>(async () => new Response(null, { status: 204, statusText: 'No Content' }))
    const registro = await fazerPedido({ metodo: 'DELETE', caminho: '/tarefas/1' }, { fetch, agora: () => 0 })
    assert.deepEqual(registro.resposta, { status: 204, textoDoStatus: 'No Content', corpo: '', dados: undefined })
  })

  it('003/CA-21: um corpo que não é JSON fica cru, sem dados', async () => {
    const fetch = mock.fn<typeof globalThis.fetch>(async () => new Response('<h1>Bad Gateway</h1>', { status: 502, statusText: 'Bad Gateway' }))
    const registro = await fazerPedido({ metodo: 'GET', caminho: '/tarefas?filtro=all' }, { fetch, agora: () => 0 })
    assert.deepEqual(registro.resposta, { status: 502, textoDoStatus: 'Bad Gateway', corpo: '<h1>Bad Gateway</h1>', dados: undefined })
  })

  it('003/CA-26: um fetch que rejeita vira um registro sem resposta', async () => {
    const pedido = { metodo: 'DELETE', caminho: '/tarefas/1' } as Pedido
    const leituras = [5, 7]
    const fetch = mock.fn<typeof globalThis.fetch>(() => Promise.reject(new TypeError('fetch failed')))
    const registro = await fazerPedido(pedido, { fetch, agora: () => leituras.shift() ?? Number.NaN })
    assert.deepEqual(registro, { pedido, resposta: undefined, tempoEmMs: 2 })
  })

  it('003/D-12: cliente.ts não importa nada', async () => {
    const fonte = await readFile(new URL('./cliente.ts', import.meta.url), 'utf8')
    assert.doesNotMatch(fonte, /^\s*import\b|\bfrom\s+['"]|\bimport\(/m)
  })
})
