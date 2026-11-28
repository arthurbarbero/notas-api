import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { after, beforeEach, describe, it, mock } from 'node:test'
import { z } from 'zod'
import { ArmazenamentoIndisponivel } from '../domain/erros.js'
import { TituloSchema, type Tarefa } from '../domain/tarefa.js'
import { RepositorioEmArquivo } from './repositorio-em-arquivo.js'
import { testarContratoDoRepositorio } from './repositorio.contrato.js'

const raiz = await mkdtemp(join(tmpdir(), 'notas-api-repositorio-'))
after(() => rm(raiz, { recursive: true, force: true }))

testarContratoDoRepositorio('em arquivo', async () => new RepositorioEmArquivo(join(await mkdtemp(join(raiz, 'contrato-')), 'tarefas.json')))

describe('repositório em arquivo', () => {
  const comprarPao = TituloSchema.parse('Comprar pão')
  const pagarLuz = TituloSchema.parse('Pagar a luz')
  let caminho: string

  beforeEach(async () => {
    caminho = join(await mkdtemp(join(raiz, 'caso-')), 'dados', 'tarefas.json')
  })

  it('CA-26: sem arquivo, a lista vem vazia, e a primeira gravação cria a pasta e o arquivo', async () => {
    const repositorio = new RepositorioEmArquivo(caminho)
    assert.deepEqual(await repositorio.listar(), [])
    await repositorio.adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa)
    assert.deepEqual(JSON.parse(await readFile(caminho, 'utf8')), {
      proximoId: 2,
      tarefas: [{ id: 1, titulo: 'Comprar pão', situacao: 'open' }],
    })
  })

  it('só grava quando algo muda: consultar ou mexer em tarefa que não existe não cria o arquivo', async () => {
    const repositorio = new RepositorioEmArquivo(caminho)
    await repositorio.listar()
    await repositorio.buscar(1)
    await repositorio.atualizar({ id: 1, titulo: comprarPao, situacao: 'done' } as Tarefa)
    await repositorio.remover(1)
    await assert.rejects(readdir(dirname(caminho)), { code: 'ENOENT' })
  })

  it('CA-25: uma instância nova sobre o mesmo arquivo vê as mesmas tarefas', async () => {
    const primeira = new RepositorioEmArquivo(caminho)
    await primeira.adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa)
    await primeira.adicionar((id) => ({ id, titulo: pagarLuz, situacao: 'open' }) as Tarefa)
    assert.deepEqual(await new RepositorioEmArquivo(caminho).listar(), [
      { id: 1, titulo: 'Comprar pão', situacao: 'open' },
      { id: 2, titulo: 'Pagar a luz', situacao: 'open' },
    ])
  })

  it('CA-27: duas instâncias que se alternam sobre o mesmo arquivo guardam as duas mudanças', async () => {
    const api = new RepositorioEmArquivo(caminho)
    const cli = new RepositorioEmArquivo(caminho)
    await api.adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa)
    await cli.adicionar((id) => ({ id, titulo: pagarLuz, situacao: 'open' }) as Tarefa)
    await api.atualizar({ id: 1, titulo: comprarPao, situacao: 'done' } as Tarefa)
    assert.deepEqual(await cli.listar(), [
      { id: 1, titulo: 'Comprar pão', situacao: 'done' },
      { id: 2, titulo: 'Pagar a luz', situacao: 'open' },
    ])
  })

  it('RF-18: 20 criações simultâneas na mesma instância dão 20 números diferentes', async () => {
    const repositorio = new RepositorioEmArquivo(caminho)
    const criadas = await Promise.all(
      Array.from({ length: 20 }, () => repositorio.adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa)),
    )
    assert.equal(new Set(criadas.map((tarefa) => tarefa.id)).size, 20)
    assert.equal((await repositorio.listar()).length, 20)
  })

  it('CA-29: JSON quebrado dá ArmazenamentoIndisponivel, e o arquivo fica como estava', async () => {
    const quebrado = '{ "proximoId": 2, "tarefas": ['
    await mkdir(dirname(caminho), { recursive: true })
    await writeFile(caminho, quebrado)
    const repositorio = new RepositorioEmArquivo(caminho)
    await assert.rejects(
      repositorio.listar(),
      (erro) => erro instanceof ArmazenamentoIndisponivel && erro.caminho === caminho && erro.cause instanceof SyntaxError,
    )
    await assert.rejects(
      repositorio.adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa),
      ArmazenamentoIndisponivel,
    )
    assert.equal(await readFile(caminho, 'utf8'), quebrado)
  })

  it('CA-29: JSON fora do esquema dá ArmazenamentoIndisponivel', async () => {
    await mkdir(dirname(caminho), { recursive: true })
    await writeFile(caminho, JSON.stringify({ proximoId: 2, tarefas: [{ id: 1, titulo: '', situacao: 'open' }] }))
    await assert.rejects(
      new RepositorioEmArquivo(caminho).listar(),
      (erro) => erro instanceof ArmazenamentoIndisponivel && erro.cause instanceof z.ZodError,
    )
  })

  it('CA-29: arquivo que não pode ser lido dá ArmazenamentoIndisponivel', async () => {
    await mkdir(caminho, { recursive: true })
    await assert.rejects(
      new RepositorioEmArquivo(caminho).listar(),
      (erro) => erro instanceof ArmazenamentoIndisponivel && (erro.cause as NodeJS.ErrnoException).code === 'EISDIR',
    )
  })

  it('nenhum arquivo temporário sobra na pasta', async () => {
    const repositorio = new RepositorioEmArquivo(caminho)
    const tarefa = await repositorio.adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa)
    await repositorio.atualizar({ ...tarefa, situacao: 'done' } as Tarefa)
    await repositorio.remover(tarefa.id)
    assert.deepEqual(await readdir(dirname(caminho)), ['tarefas.json'])
  })
})

describe('repositório em arquivo: nova tentativa na troca do arquivo', () => {
  const comprarPao = TituloSchema.parse('Comprar pão')
  const pagarLuz = TituloSchema.parse('Pagar a luz')
  const ocupado = Object.assign(new Error('arquivo em uso'), { code: 'EPERM' })
  let caminho: string

  beforeEach(async () => {
    caminho = join(await mkdtemp(join(raiz, 'troca-')), 'dados', 'tarefas.json')
  })

  it('com EPERM duas vezes e depois sucesso, a tarefa fica gravada', async () => {
    const trocar = mock.fn(rename)
    trocar.mock.mockImplementationOnce(() => Promise.reject(ocupado), 0)
    trocar.mock.mockImplementationOnce(() => Promise.reject(ocupado), 1)
    await new RepositorioEmArquivo(caminho, { trocar }).adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa)
    assert.equal(trocar.mock.callCount(), 3)
    assert.deepEqual(await new RepositorioEmArquivo(caminho).listar(), [{ id: 1, titulo: 'Comprar pão', situacao: 'open' }])
  })

  it('CA-29: com EPERM sempre, o erro é ArmazenamentoIndisponivel, o arquivo antigo fica inteiro e nenhum temporário sobra', async () => {
    await new RepositorioEmArquivo(caminho).adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa)
    const trocar = mock.fn(() => Promise.reject(ocupado))
    await assert.rejects(
      new RepositorioEmArquivo(caminho, { trocar }).adicionar((id) => ({ id, titulo: pagarLuz, situacao: 'open' }) as Tarefa),
      (erro) => erro instanceof ArmazenamentoIndisponivel && erro.cause === ocupado,
    )
    assert.equal(trocar.mock.callCount(), 6)
    assert.deepEqual(await new RepositorioEmArquivo(caminho).listar(), [{ id: 1, titulo: 'Comprar pão', situacao: 'open' }])
    assert.deepEqual(await readdir(dirname(caminho)), ['tarefas.json'])
  })

  it('com outro código de erro, a falha vem na primeira chamada, sem nova tentativa', async () => {
    const semEspaco = Object.assign(new Error('disco cheio'), { code: 'ENOSPC' })
    const trocar = mock.fn(() => Promise.reject(semEspaco))
    await assert.rejects(
      new RepositorioEmArquivo(caminho, { trocar }).adicionar((id) => ({ id, titulo: comprarPao, situacao: 'open' }) as Tarefa),
      (erro) => erro instanceof ArmazenamentoIndisponivel && erro.cause === semEspaco,
    )
    assert.equal(trocar.mock.callCount(), 1)
    assert.deepEqual(await readdir(dirname(caminho)), [])
  })
})
