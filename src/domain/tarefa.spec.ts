import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { CorpoDeCriacaoSchema, FiltroSchema, IdEmTextoSchema, TituloSchema } from './tarefa.js'

describe('título', () => {
  it('CA-2: tira os espaços das pontas', () => {
    assert.equal(TituloSchema.parse('  Comprar pão  '), 'Comprar pão')
  })

  it('CA-3: recusa título vazio, só com espaços ou ausente', () => {
    for (const entrada of ['', '   ', undefined]) {
      const mensagens = TituloSchema.safeParse(entrada).error?.issues.map((problema) => problema.message)
      assert.deepEqual(mensagens, ['O título é obrigatório.'], `entrada: ${JSON.stringify(entrada)}`)
    }
  })

  it('CA-1: aceita título com 200 caracteres, também com espaços nas pontas', () => {
    assert.equal(TituloSchema.parse('a'.repeat(200)).length, 200)
    assert.equal(TituloSchema.parse(` ${'a'.repeat(200)} `).length, 200)
  })

  it('CA-4: recusa título com 201 caracteres e informa o limite', () => {
    const mensagens = TituloSchema.safeParse('a'.repeat(201)).error?.issues.map((problema) => problema.message)
    assert.deepEqual(mensagens, ['O título tem no máximo 200 caracteres.'])
  })

  it('CA-30: recusa título que não é texto', () => {
    for (const entrada of [42, null, ['Comprar pão'], { texto: 'Comprar pão' }]) {
      const mensagens = TituloSchema.safeParse(entrada).error?.issues.map((problema) => problema.message)
      assert.deepEqual(mensagens, ['O título deve ser um texto.'], `entrada: ${JSON.stringify(entrada)}`)
    }
  })
})

describe('filtro', () => {
  it('CA-7: sem filtro, o filtro vale all', () => {
    assert.equal(FiltroSchema.parse(undefined), 'all')
  })

  it('aceita all, open e done', () => {
    for (const entrada of ['all', 'open', 'done']) {
      assert.equal(FiltroSchema.parse(entrada), entrada)
    }
  })

  it('CA-10: recusa outro valor e informa os valores aceitos', () => {
    for (const entrada of ['xyz', '', 'OPEN']) {
      const mensagens = FiltroSchema.safeParse(entrada).error?.issues.map((problema) => problema.message)
      assert.deepEqual(mensagens, ['O filtro aceita all, open ou done.'], `entrada: ${JSON.stringify(entrada)}`)
    }
  })
})

describe('identificador em texto', () => {
  it('lê o número', () => {
    assert.equal(IdEmTextoSchema.parse('7'), 7)
    assert.equal(IdEmTextoSchema.parse('42'), 42)
    assert.equal(IdEmTextoSchema.parse('999999999999999'), 999999999999999)
  })

  it('CA-30: recusa identificador fora do formato', () => {
    for (const entrada of ['007', ' 7', '0', '-3', '1.5', 'abc', '', '1234567890123456']) {
      const mensagens = IdEmTextoSchema.safeParse(entrada).error?.issues.map((problema) => problema.message)
      assert.deepEqual(mensagens, ['O identificador é um número inteiro positivo.'], `entrada: ${JSON.stringify(entrada)}`)
    }
  })

  it('CA-30: recusa identificador ausente', () => {
    const mensagens = IdEmTextoSchema.safeParse(undefined).error?.issues.map((problema) => problema.message)
    assert.deepEqual(mensagens, ['O identificador é obrigatório.'])
  })
})

describe('corpo de criação', () => {
  it('CA-2: lê o título sem os espaços das pontas e descarta campo a mais', () => {
    assert.deepEqual(CorpoDeCriacaoSchema.parse({ titulo: ' Comprar pão ', prioridade: 1 }), { titulo: 'Comprar pão' })
  })

  it('CA-3: recusa corpo sem título', () => {
    const mensagens = CorpoDeCriacaoSchema.safeParse({}).error?.issues.map((problema) => problema.message)
    assert.deepEqual(mensagens, ['O título é obrigatório.'])
  })

  it('CA-30: recusa corpo que não é objeto', () => {
    for (const entrada of ['abc', [], null, 42]) {
      const mensagens = CorpoDeCriacaoSchema.safeParse(entrada).error?.issues.map((problema) => problema.message)
      assert.deepEqual(mensagens, ['O corpo deve ser um objeto com o campo titulo.'], `entrada: ${JSON.stringify(entrada)}`)
    }
  })
})
