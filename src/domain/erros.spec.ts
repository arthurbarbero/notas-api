import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { ArmazenamentoIndisponivel, TarefaNaoEncontrada } from './erros.js'

describe('erros de domínio', () => {
  it('CA-14: tarefa não encontrada traz o id e a mensagem em português', () => {
    const erro = new TarefaNaoEncontrada(7)
    assert.ok(erro instanceof Error)
    assert.equal(erro.name, 'TarefaNaoEncontrada')
    assert.equal(erro.id, 7)
    assert.equal(erro.message, 'A tarefa 7 não foi encontrada.')
  })

  it('CA-29: armazenamento indisponível traz o caminho, a causa e a mensagem em português', () => {
    const causa = new Error('EPERM')
    const erro = new ArmazenamentoIndisponivel('data/tarefas.json', causa)
    assert.ok(erro instanceof Error)
    assert.equal(erro.name, 'ArmazenamentoIndisponivel')
    assert.equal(erro.caminho, 'data/tarefas.json')
    assert.equal(erro.cause, causa)
    assert.equal(erro.message, 'Não foi possível acessar o arquivo de tarefas.')
  })
})
