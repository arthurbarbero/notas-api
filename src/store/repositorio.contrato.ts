import assert from 'node:assert/strict'
import { beforeEach, describe, it } from 'node:test'
import { TituloSchema, type Tarefa } from '../domain/tarefa.js'
import type { RepositorioDeTarefas } from './repositorio.js'

// DDD-620: Teste de contrato. A mesma suíte roda contra cada implementação do repositório.
// Assim, a versão em memória, que os testes usam, e a versão em arquivo, que roda de verdade, não divergem.
export function testarContratoDoRepositorio(nome: string, criar: () => Promise<RepositorioDeTarefas>): void {
  describe(`contrato do repositório (${nome})`, () => {
    const comprarPao = TituloSchema.parse('Comprar pão')
    const pagarLuz = TituloSchema.parse('Pagar a luz')
    let repositorio: RepositorioDeTarefas

    beforeEach(async () => {
      repositorio = await criar()
    })

    it('adicionar entrega o número para montar e devolve a tarefa montada', async () => {
      const recebidos: number[] = []
      const tarefa = await repositorio.adicionar((id) => {
        recebidos.push(id)
        return { id, titulo: comprarPao, situacao: 'open' } as Tarefa
      })
      assert.deepEqual(recebidos, [1])
      assert.deepEqual(tarefa, { id: 1, titulo: 'Comprar pão', situacao: 'open' })
    })

    it('CA-6: os números crescem e não voltam depois de uma remoção', async () => {
      await repositorio.adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa)
      const segunda = await repositorio.adicionar((id) => ({ id, titulo: pagarLuz, situacao: 'open' }) as Tarefa)
      assert.equal(await repositorio.remover(segunda.id), true)
      const terceira = await repositorio.adicionar((id) => ({ id, titulo: pagarLuz, situacao: 'open' }) as Tarefa)
      assert.equal(terceira.id, 3)
    })

    it('CA-5: títulos iguais ganham números diferentes', async () => {
      const primeira = await repositorio.adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa)
      const segunda = await repositorio.adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa)
      assert.notEqual(primeira.id, segunda.id)
      assert.deepEqual((await repositorio.listar()).map((tarefa) => tarefa.titulo), ['Comprar pão', 'Comprar pão'])
    })

    it('buscar devolve a tarefa pelo número, ou nada', async () => {
      const tarefa = await repositorio.adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa)
      assert.deepEqual(await repositorio.buscar(tarefa.id), tarefa)
      assert.equal(await repositorio.buscar(99), undefined)
    })

    it('atualizar troca a tarefa e mantém a posição dela', async () => {
      await repositorio.adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa)
      const segunda = await repositorio.adicionar((id) => ({ id, titulo: pagarLuz, situacao: 'open' }) as Tarefa)
      await repositorio.adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa)
      assert.equal(await repositorio.atualizar({ ...segunda, situacao: 'done' } as Tarefa), true)
      const lista = (await repositorio.listar()).map((tarefa) => [tarefa.id, tarefa.situacao])
      assert.deepEqual(lista, [[1, 'open'], [2, 'done'], [3, 'open']])
    })

    it('atualizar e remover de uma tarefa que não existe devolvem false', async () => {
      assert.equal(await repositorio.atualizar({ id: 99, titulo: comprarPao, situacao: 'done' } as Tarefa), false)
      assert.equal(await repositorio.remover(99), false)
      assert.deepEqual(await repositorio.listar(), [])
    })

    it('CA-20: listar segue a ordem de criação e não traz a tarefa removida', async () => {
      await repositorio.adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa)
      const segunda = await repositorio.adicionar((id) => ({ id, titulo: pagarLuz, situacao: 'open' }) as Tarefa)
      await repositorio.adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa)
      await repositorio.remover(segunda.id)
      assert.deepEqual((await repositorio.listar()).map((tarefa) => tarefa.id), [1, 3])
    })

    it('listar devolve uma cópia: mexer nela não muda o repositório', async () => {
      await repositorio.adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa)
      const lista = await repositorio.listar()
      lista.pop()
      assert.equal((await repositorio.listar()).length, 1)
    })
  })
}
