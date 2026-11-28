import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { TarefaNaoEncontrada } from '../domain/erros.js'
import { TituloSchema } from '../domain/tarefa.js'
import { RepositorioEmMemoria } from '../store/repositorio-em-memoria.js'
import { buscarTarefa, concluirTarefa, criarTarefa, listarTarefas, removerTarefa } from './tarefas.js'

// DDD-610: Teste como especificação. Cada teste leva no nome o critério de aceite que prova.
// Quem lê a lista de testes lê a spec, e um teste vermelho aponta o critério quebrado.
describe('serviço de tarefas', () => {
  const comprarPao = TituloSchema.parse('Comprar pão')
  const pagarLuz = TituloSchema.parse('Pagar a luz')
  const lerLivro = TituloSchema.parse('Ler um livro')
  let repositorio: RepositorioEmMemoria

  beforeEach(() => {
    repositorio = new RepositorioEmMemoria()
  })

  it('CA-1: a tarefa nasce aberta e fica guardada', async () => {
    const tarefa = await criarTarefa(comprarPao, { repositorio })
    assert.deepEqual(tarefa, { id: 1, titulo: 'Comprar pão', situacao: 'open' })
    assert.deepEqual(await repositorio.listar(), [tarefa])
  })

  it('CA-5: títulos iguais ganham números diferentes', async () => {
    const primeira = await criarTarefa(comprarPao, { repositorio })
    const segunda = await criarTarefa(comprarPao, { repositorio })
    assert.notEqual(primeira.id, segunda.id)
    assert.equal((await listarTarefas('all', { repositorio })).length, 2)
  })

  it('CA-6: depois de uma remoção, a tarefa nova ganha um número que nenhuma outra usou', async () => {
    await criarTarefa(comprarPao, { repositorio })
    const segunda = await criarTarefa(pagarLuz, { repositorio })
    await removerTarefa(segunda.id, { repositorio })
    assert.equal((await criarTarefa(lerLivro, { repositorio })).id, 3)
  })

  describe('listar com filtro', () => {
    beforeEach(async () => {
      await criarTarefa(comprarPao, { repositorio })
      await criarTarefa(pagarLuz, { repositorio })
      await criarTarefa(lerLivro, { repositorio })
      await concluirTarefa(2, { repositorio })
    })

    it('CA-7: all devolve todas, da mais antiga para a mais nova', async () => {
      assert.deepEqual((await listarTarefas('all', { repositorio })).map((tarefa) => tarefa.id), [1, 2, 3])
    })

    it('CA-8: open devolve só as abertas, na ordem de criação', async () => {
      assert.deepEqual((await listarTarefas('open', { repositorio })).map((tarefa) => tarefa.id), [1, 3])
    })

    it('CA-9: done devolve só as concluídas', async () => {
      assert.deepEqual((await listarTarefas('done', { repositorio })).map((tarefa) => tarefa.id), [2])
    })
  })

  it('CA-11: um filtro sem resultado devolve lista vazia', async () => {
    await criarTarefa(comprarPao, { repositorio })
    assert.deepEqual(await listarTarefas('done', { repositorio }), [])
  })

  it('CA-12: concluir uma tarefa aberta devolve a tarefa concluída e grava a mudança', async () => {
    await criarTarefa(comprarPao, { repositorio })
    const concluida = await concluirTarefa(1, { repositorio })
    assert.deepEqual(concluida, { id: 1, titulo: 'Comprar pão', situacao: 'done' })
    assert.deepEqual(await repositorio.listar(), [concluida])
  })

  it('CA-13: concluir uma tarefa já concluída devolve a tarefa, sem gravar de novo', async (t) => {
    await criarTarefa(comprarPao, { repositorio })
    await concluirTarefa(1, { repositorio })
    const atualizar = t.mock.method(repositorio, 'atualizar')
    assert.deepEqual(await concluirTarefa(1, { repositorio }), { id: 1, titulo: 'Comprar pão', situacao: 'done' })
    assert.equal(atualizar.mock.callCount(), 0)
  })

  it('CA-14: concluir uma tarefa que não existe lança TarefaNaoEncontrada', async () => {
    await assert.rejects(concluirTarefa(99, { repositorio }), (erro) => erro instanceof TarefaNaoEncontrada && erro.id === 99)
  })

  it('CA-19: remover uma tarefa que não existe lança TarefaNaoEncontrada, e a lista não muda', async () => {
    await criarTarefa(comprarPao, { repositorio })
    await assert.rejects(removerTarefa(99, { repositorio }), (erro) => erro instanceof TarefaNaoEncontrada && erro.id === 99)
    assert.equal((await repositorio.listar()).length, 1)
  })

  it('CA-20: remover devolve a tarefa, e ela some da lista', async () => {
    await criarTarefa(comprarPao, { repositorio })
    await criarTarefa(pagarLuz, { repositorio })
    assert.deepEqual(await removerTarefa(1, { repositorio }), { id: 1, titulo: 'Comprar pão', situacao: 'open' })
    assert.deepEqual((await listarTarefas('all', { repositorio })).map((tarefa) => tarefa.id), [2])
  })

  it('buscar devolve a tarefa pelo número, ou lança TarefaNaoEncontrada', async () => {
    const tarefa = await criarTarefa(comprarPao, { repositorio })
    assert.deepEqual(await buscarTarefa(1, { repositorio }), tarefa)
    await assert.rejects(buscarTarefa(99, { repositorio }), TarefaNaoEncontrada)
  })

  it('concluir e remover lançam TarefaNaoEncontrada se a tarefa some antes da gravação', async (t) => {
    await criarTarefa(comprarPao, { repositorio })
    t.mock.method(repositorio, 'atualizar', async () => false)
    t.mock.method(repositorio, 'remover', async () => false)
    await assert.rejects(concluirTarefa(1, { repositorio }), TarefaNaoEncontrada)
    await assert.rejects(removerTarefa(1, { repositorio }), TarefaNaoEncontrada)
  })
})
