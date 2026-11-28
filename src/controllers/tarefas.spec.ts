import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { afterEach, beforeEach, describe, it, mock, type Mock } from 'node:test'
import axios, { type AxiosInstance } from 'axios'
import { z } from 'zod'
import { ArmazenamentoIndisponivel } from '../domain/erros.js'
import { TituloSchema } from '../domain/tarefa.js'
import { concluirTarefa, criarTarefa } from '../service/tarefas.js'
import { RepositorioEmMemoria } from '../store/repositorio-em-memoria.js'
import type { RepositorioDeTarefas } from '../store/repositorio.js'
import { criarServidor } from './tarefas.js'

let avisos: Mock<typeof console.warn>
let erros: Mock<typeof console.error>

beforeEach(() => {
  avisos = mock.method(console, 'warn', () => undefined)
  erros = mock.method(console, 'error', () => undefined)
})

afterEach(() => {
  mock.restoreAll()
})

describe('API de tarefas', () => {
  let repositorio: RepositorioEmMemoria
  let servidor: Server
  let api: AxiosInstance

  beforeEach(async () => {
    repositorio = new RepositorioEmMemoria()
    servidor = criarServidor({ repositorio }).listen(0)
    await once(servidor, 'listening')
    api = axios.create({ baseURL: `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`, validateStatus: () => true })
  })

  afterEach(async () => {
    servidor.close()
    await once(servidor, 'close')
  })

  it('CA-1 e CA-2: criar responde 201 com a tarefa aberta e o título sem os espaços das pontas', async () => {
    const resposta = await api.post('/tarefas', { titulo: '  Comprar pão  ' })
    assert.equal(resposta.status, 201)
    assert.match(String(resposta.headers['content-type']), /^application\/json/)
    assert.deepEqual(resposta.data, { id: 1, titulo: 'Comprar pão', situacao: 'open' })
  })

  it('CA-3: título ausente, vazio ou só com espaços responde 400 com "O título é obrigatório."', async () => {
    for (const corpo of [{}, { titulo: '' }, { titulo: '   ' }]) {
      const resposta = await api.post('/tarefas', corpo)
      assert.equal(resposta.status, 400)
      assert.deepEqual(resposta.data, { erro: 'entrada_invalida', mensagem: 'O título é obrigatório.' })
    }
    assert.deepEqual(await repositorio.listar(), [])
  })

  it('CA-4: título com 201 caracteres responde 400 com o limite', async () => {
    const resposta = await api.post('/tarefas', { titulo: 'a'.repeat(201) })
    assert.equal(resposta.status, 400)
    assert.deepEqual(resposta.data, { erro: 'entrada_invalida', mensagem: 'O título tem no máximo 200 caracteres.' })
  })

  it('CA-5: dois títulos iguais ganham números diferentes', async () => {
    const primeira = await api.post('/tarefas', { titulo: 'Comprar pão' })
    const segunda = await api.post('/tarefas', { titulo: 'Comprar pão' })
    assert.deepEqual([primeira.data.id, segunda.data.id], [1, 2])
  })

  describe('listar', () => {
    beforeEach(async () => {
      await criarTarefa(TituloSchema.parse('Comprar pão'), { repositorio })
      await criarTarefa(TituloSchema.parse('Pagar a luz'), { repositorio })
      await criarTarefa(TituloSchema.parse('Ler um livro'), { repositorio })
      await concluirTarefa(2, { repositorio })
    })

    it('CA-7: sem filtro e com all responde 200 com todas, da mais antiga para a mais nova', async () => {
      for (const caminho of ['/tarefas', '/tarefas?filtro=all']) {
        const resposta = await api.get(caminho)
        assert.equal(resposta.status, 200)
        assert.deepEqual(resposta.data.map((tarefa: { id: number }) => tarefa.id), [1, 2, 3])
      }
    })

    it('CA-8: com open responde 200 só com as abertas', async () => {
      const resposta = await api.get('/tarefas?filtro=open')
      assert.equal(resposta.status, 200)
      assert.deepEqual(resposta.data.map((tarefa: { id: number }) => tarefa.id), [1, 3])
    })

    it('CA-9: com done responde 200 só com as concluídas', async () => {
      const resposta = await api.get('/tarefas?filtro=done')
      assert.equal(resposta.status, 200)
      assert.deepEqual(resposta.data, [{ id: 2, titulo: 'Pagar a luz', situacao: 'done' }])
    })
  })

  it('CA-11: listar sem resultado responde 200 com lista vazia', async () => {
    const resposta = await api.get('/tarefas?filtro=done')
    assert.equal(resposta.status, 200)
    assert.deepEqual(resposta.data, [])
  })

  it('CA-10: o filtro xyz responde 400 com os valores aceitos, e a recusa gera um aviso no log', async () => {
    const resposta = await api.get('/tarefas?filtro=xyz')
    assert.equal(resposta.status, 400)
    assert.deepEqual(resposta.data, { erro: 'entrada_invalida', mensagem: 'O filtro aceita all, open ou done.' })
    assert.equal(avisos.mock.callCount(), 1)
    assert.equal(erros.mock.callCount(), 0)
    const [registro] = avisos.mock.calls[0].arguments
    const { erro, ...dados } = registro.content
    assert.equal(registro.mensagem, 'O filtro aceita all, open ou done.')
    assert.deepEqual(dados, { metodo: 'GET', url: '/tarefas?filtro=xyz', status: 400 })
    assert.ok(erro instanceof z.ZodError)
  })

  it('CA-30: corpo que não é JSON responde 400 entrada_invalida', async () => {
    for (const corpo of ['{ "titulo": ', undefined]) {
      const resposta = await api.post('/tarefas', corpo, { headers: { 'content-type': 'text/plain' } })
      assert.equal(resposta.status, 400)
      assert.deepEqual(resposta.data, { erro: 'entrada_invalida', mensagem: 'O corpo do pedido não é um JSON válido.' })
    }
  })

  it('CA-30: corpo fora do formato responde 400 com o problema', async () => {
    const lista = await api.post('/tarefas', [])
    assert.equal(lista.status, 400)
    assert.deepEqual(lista.data, { erro: 'entrada_invalida', mensagem: 'O corpo deve ser um objeto com o campo titulo.' })
    const numero = await api.post('/tarefas', { titulo: 42 })
    assert.equal(numero.status, 400)
    assert.deepEqual(numero.data, { erro: 'entrada_invalida', mensagem: 'O título deve ser um texto.' })
  })

  it('CA-12: concluir uma tarefa aberta responde 200 com a tarefa concluída', async () => {
    await criarTarefa(TituloSchema.parse('Comprar pão'), { repositorio })
    const resposta = await api.post('/tarefas/1/concluir')
    assert.equal(resposta.status, 200)
    assert.deepEqual(resposta.data, { id: 1, titulo: 'Comprar pão', situacao: 'done' })
  })

  it('CA-13: concluir de novo responde 200, e a tarefa continua concluída', async () => {
    await criarTarefa(TituloSchema.parse('Comprar pão'), { repositorio })
    await api.post('/tarefas/1/concluir')
    const resposta = await api.post('/tarefas/1/concluir')
    assert.equal(resposta.status, 200)
    assert.deepEqual(resposta.data, { id: 1, titulo: 'Comprar pão', situacao: 'done' })
  })

  it('CA-14 e CA-19: concluir e remover uma tarefa que não existe respondem 404 tarefa_nao_encontrada', async () => {
    for (const resposta of [await api.post('/tarefas/9/concluir'), await api.delete('/tarefas/9')]) {
      assert.equal(resposta.status, 404)
      assert.deepEqual(resposta.data, { erro: 'tarefa_nao_encontrada', mensagem: 'A tarefa 9 não foi encontrada.' })
    }
  })

  it('CA-15: remover uma tarefa aberta e uma concluída responde 204, sem corpo e sem pergunta', async () => {
    await criarTarefa(TituloSchema.parse('Comprar pão'), { repositorio })
    await criarTarefa(TituloSchema.parse('Pagar a luz'), { repositorio })
    await concluirTarefa(2, { repositorio })
    for (const resposta of [await api.delete('/tarefas/1'), await api.delete('/tarefas/2')]) {
      assert.equal(resposta.status, 204)
      assert.equal(resposta.data, '')
    }
    assert.deepEqual(await repositorio.listar(), [])
  })

  it('CA-20: a listagem depois da remoção não traz a tarefa removida', async () => {
    await criarTarefa(TituloSchema.parse('Comprar pão'), { repositorio })
    await criarTarefa(TituloSchema.parse('Pagar a luz'), { repositorio })
    await api.delete('/tarefas/1')
    const resposta = await api.get('/tarefas')
    assert.deepEqual(resposta.data, [{ id: 2, titulo: 'Pagar a luz', situacao: 'open' }])
  })

  it('CA-30: o identificador abc responde 400 entrada_invalida', async () => {
    for (const resposta of [await api.post('/tarefas/abc/concluir'), await api.delete('/tarefas/abc')]) {
      assert.equal(resposta.status, 400)
      assert.deepEqual(resposta.data, { erro: 'entrada_invalida', mensagem: 'O identificador é um número inteiro positivo.' })
    }
  })

  it('uma rota desconhecida responde 404 rota_nao_encontrada', async () => {
    const caminho = await api.get('/x')
    assert.equal(caminho.status, 404)
    assert.deepEqual(caminho.data, { erro: 'rota_nao_encontrada', mensagem: 'A rota GET /x não existe.' })
    const metodo = await api.put('/tarefas', {})
    assert.equal(metodo.status, 404)
    assert.deepEqual(metodo.data, { erro: 'rota_nao_encontrada', mensagem: 'A rota PUT /tarefas não existe.' })
  })
})

describe('API de tarefas com falha no repositório', () => {
  let falhaDoRepositorio: unknown
  let servidor: Server
  let api: AxiosInstance

  beforeEach(async () => {
    const repositorio = {
      adicionar: () => Promise.reject(falhaDoRepositorio),
      atualizar: () => Promise.reject(falhaDoRepositorio),
      buscar: () => Promise.reject(falhaDoRepositorio),
      listar: () => Promise.reject(falhaDoRepositorio),
      remover: () => Promise.reject(falhaDoRepositorio),
    } as RepositorioDeTarefas
    servidor = criarServidor({ repositorio }).listen(0)
    await once(servidor, 'listening')
    api = axios.create({ baseURL: `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`, validateStatus: () => true })
  })

  afterEach(async () => {
    servidor.close()
    await once(servidor, 'close')
  })

  it('CA-29: com o arquivo inacessível, listar e criar respondem 500 armazenamento_indisponivel, e cada falha gera um erro no log', async () => {
    falhaDoRepositorio = new ArmazenamentoIndisponivel('/dados/tarefas.json', new Error('EACCES'))
    for (const resposta of [await api.get('/tarefas'), await api.post('/tarefas', { titulo: 'Comprar pão' })]) {
      assert.equal(resposta.status, 500)
      assert.deepEqual(resposta.data, { erro: 'armazenamento_indisponivel', mensagem: 'Não foi possível acessar o arquivo de tarefas.' })
    }
    assert.equal(erros.mock.callCount(), 2)
    assert.equal(avisos.mock.callCount(), 0)
    assert.equal(erros.mock.calls[0].arguments[0].content.erro, falhaDoRepositorio)
  })

  it('um erro inesperado responde 500 erro_interno, e o detalhe fica só no log', async () => {
    falhaDoRepositorio = new Error('detalhe interno que não pode vazar')
    const resposta = await api.get('/tarefas')
    assert.equal(resposta.status, 500)
    assert.deepEqual(resposta.data, { erro: 'erro_interno', mensagem: 'Erro interno.' })
    assert.equal(erros.mock.calls[0].arguments[0].content.erro, falhaDoRepositorio)
  })
})
