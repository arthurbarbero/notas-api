import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import type { Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { text } from 'node:stream/consumers'
import { after, afterEach, beforeEach, describe, it } from 'node:test'
import axios, { type AxiosInstance } from 'axios'
import { criarServidor } from './controllers/tarefas.js'
import { TituloSchema } from './domain/tarefa.js'
import { concluirTarefa, criarTarefa } from './service/tarefas.js'
import { RepositorioEmArquivo } from './store/repositorio-em-arquivo.js'

type OpcoesDaCli = { arquivo: string; entrada?: string }
type ResultadoDaCli = { codigo: number | null; saida: string; erro: string }

const USO = [
  'Uso: npm run cli -- <comando>',
  '  criar <título>           cria uma tarefa',
  '  listar [all|open|done]   lista as tarefas (padrão: all)',
  '  concluir <id>            conclui uma tarefa',
  '  remover <id>             remove uma tarefa, depois de confirmar',
].join('\n')

const raizDoProjeto = join(import.meta.dirname, '..')
const raiz = await mkdtemp(join(tmpdir(), 'notas-api-cli-'))
after(() => rm(raiz, { recursive: true, force: true }))

// Um processo de verdade prova também os argumentos, a saída e o código de saída, como a pessoa os vê.
async function rodarCli(argumentos: string[], { arquivo, entrada = '' }: OpcoesDaCli): Promise<ResultadoDaCli> {
  const filho = spawn(process.execPath, ['--import', 'tsx', 'src/cli.ts', ...argumentos], {
    cwd: raizDoProjeto,
    env: { ...process.env, TAREFAS_ARQUIVO: arquivo },
  })
  // A CLI pode terminar sem ler a entrada. Aí a escrita falha com EPIPE, e essa falha não interessa ao teste.
  filho.stdin.on('error', () => undefined)
  filho.stdin.end(entrada)
  const [saida, erro, [codigo]] = await Promise.all([text(filho.stdout), text(filho.stderr), once(filho, 'close')])
  return { codigo, saida, erro } as ResultadoDaCli
}

describe('CLI, sem a API no ar (CA-22)', () => {
  const comprarPao = TituloSchema.parse('Comprar pão')
  let arquivo: string

  beforeEach(async () => {
    arquivo = join(await mkdtemp(join(raiz, 'caso-')), 'tarefas.json')
  })

  it('CA-1, CA-2 e CA-23: criar mostra a tarefa criada, sem os espaços das pontas, e sai com código 0', async () => {
    assert.deepEqual(await rodarCli(['criar', 'Comprar', 'pão'], { arquivo }), {
      codigo: 0,
      saida: 'Criada: #1 [aberta] Comprar pão\n',
      erro: '',
    })
    assert.deepEqual(await rodarCli(['criar', '  Comprar pão  '], { arquivo }), {
      codigo: 0,
      saida: 'Criada: #2 [aberta] Comprar pão\n',
      erro: '',
    })
  })

  it('CA-3 e CA-4: criar sem título ou com 201 caracteres mostra o erro e sai com código 1', async () => {
    assert.deepEqual(await rodarCli(['criar'], { arquivo }), { codigo: 1, saida: '', erro: 'Erro: O título é obrigatório.\n' })
    assert.deepEqual(await rodarCli(['criar', 'a'.repeat(201)], { arquivo }), {
      codigo: 1,
      saida: '',
      erro: 'Erro: O título tem no máximo 200 caracteres.\n',
    })
    await assert.rejects(readFile(arquivo), { code: 'ENOENT' })
  })

  describe('listar', () => {
    beforeEach(async () => {
      const repositorio = new RepositorioEmArquivo(arquivo)
      await criarTarefa(comprarPao, { repositorio })
      await criarTarefa(TituloSchema.parse('Pagar a luz'), { repositorio })
      await criarTarefa(TituloSchema.parse('Ler um livro'), { repositorio })
      await concluirTarefa(2, { repositorio })
    })

    it('CA-7: listar e listar all mostram todas, da mais antiga para a mais nova', async () => {
      const todas = '#1 [aberta] Comprar pão\n#2 [concluída] Pagar a luz\n#3 [aberta] Ler um livro\n'
      assert.deepEqual(await rodarCli(['listar'], { arquivo }), { codigo: 0, saida: todas, erro: '' })
      assert.deepEqual(await rodarCli(['listar', 'all'], { arquivo }), { codigo: 0, saida: todas, erro: '' })
    })

    it('CA-8: listar open mostra só as abertas', async () => {
      assert.deepEqual(await rodarCli(['listar', 'open'], { arquivo }), {
        codigo: 0,
        saida: '#1 [aberta] Comprar pão\n#3 [aberta] Ler um livro\n',
        erro: '',
      })
    })

    it('CA-9: listar done mostra só as concluídas', async () => {
      assert.deepEqual(await rodarCli(['listar', 'done'], { arquivo }), { codigo: 0, saida: '#2 [concluída] Pagar a luz\n', erro: '' })
    })
  })

  it('CA-11: sem tarefas, listar mostra "Nenhuma tarefa."', async () => {
    assert.deepEqual(await rodarCli(['listar'], { arquivo }), { codigo: 0, saida: 'Nenhuma tarefa.\n', erro: '' })
  })

  it('CA-10: listar xyz mostra os valores aceitos e sai com código 1', async () => {
    assert.deepEqual(await rodarCli(['listar', 'xyz'], { arquivo }), {
      codigo: 1,
      saida: '',
      erro: 'Erro: O filtro aceita all, open ou done.\n',
    })
  })

  it('CA-12 e CA-13: concluir funciona com tarefa aberta e com tarefa já concluída', async () => {
    await criarTarefa(comprarPao, { repositorio: new RepositorioEmArquivo(arquivo) })
    const concluida = { codigo: 0, saida: 'Concluída: #1 Comprar pão\n', erro: '' }
    assert.deepEqual(await rodarCli(['concluir', '1'], { arquivo }), concluida)
    assert.deepEqual(await rodarCli(['concluir', '1'], { arquivo }), concluida)
    assert.deepEqual(await rodarCli(['listar', 'done'], { arquivo }), { codigo: 0, saida: '#1 [concluída] Comprar pão\n', erro: '' })
  })

  it('CA-14: concluir uma tarefa que não existe mostra o erro e sai com código 1', async () => {
    assert.deepEqual(await rodarCli(['concluir', '9'], { arquivo }), {
      codigo: 1,
      saida: '',
      erro: 'Erro: A tarefa 9 não foi encontrada.\n',
    })
  })

  it('CA-30: argumento fora do formato ou a mais mostra o problema e sai com código 1', async () => {
    const casos = [
      [['concluir', 'abc'], 'Erro: O identificador é um número inteiro positivo.\n'],
      [['concluir', '1', '2'], 'Erro: O comando concluir aceita só um argumento.\n'],
      [['concluir'], 'Erro: O identificador é obrigatório.\n'],
      [['listar', 'open', 'done'], 'Erro: O comando listar aceita só um argumento.\n'],
      [['remover', 'abc'], 'Erro: O identificador é um número inteiro positivo.\n'],
      [['remover', '1', '2'], 'Erro: O comando remover aceita só um argumento.\n'],
    ] as Array<[string[], string]>
    for (const [argumentos, erro] of casos) {
      assert.deepEqual(await rodarCli(argumentos, { arquivo }), { codigo: 1, saida: '', erro })
    }
  })

  describe('remover', () => {
    beforeEach(async () => {
      const repositorio = new RepositorioEmArquivo(arquivo)
      await criarTarefa(comprarPao, { repositorio })
      await criarTarefa(TituloSchema.parse('Pagar a luz'), { repositorio })
      await concluirTarefa(2, { repositorio })
    })

    it('CA-16 e CA-17: com "s" e com " SIM ", a CLI pergunta, remove a tarefa aberta e a concluída e sai com código 0', async () => {
      assert.deepEqual(await rodarCli(['remover', '1'], { arquivo, entrada: 's\n' }), {
        codigo: 0,
        saida: 'Remover #1 "Comprar pão"? (s/N) Removida: #1 Comprar pão\n',
        erro: '',
      })
      assert.deepEqual(await rodarCli(['remover', '2'], { arquivo, entrada: ' SIM \n' }), {
        codigo: 0,
        saida: 'Remover #2 "Pagar a luz"? (s/N) Removida: #2 Pagar a luz\n',
        erro: '',
      })
      assert.deepEqual(await new RepositorioEmArquivo(arquivo).listar(), [])
    })

    it('CA-18: com "n", com resposta vazia e com a entrada fechada sem resposta, nada muda, e a CLI sai com código 0', async () => {
      for (const entrada of ['n\n', '\n']) {
        assert.deepEqual(await rodarCli(['remover', '1'], { arquivo, entrada }), {
          codigo: 0,
          saida: 'Remover #1 "Comprar pão"? (s/N) Nada mudou.\n',
          erro: '',
        })
      }
      // Com a entrada fechada, o readline cancela a pergunta e escreve \r\n antes da resposta da CLI.
      assert.deepEqual(await rodarCli(['remover', '1'], { arquivo, entrada: '' }), {
        codigo: 0,
        saida: 'Remover #1 "Comprar pão"? (s/N) \r\nNada mudou.\n',
        erro: '',
      })
      assert.equal((await new RepositorioEmArquivo(arquivo).listar()).length, 2)
    })

    it('CA-19: para uma tarefa que não existe, a CLI mostra o erro e sai com código 1, sem fazer a pergunta', async () => {
      assert.deepEqual(await rodarCli(['remover', '9'], { arquivo, entrada: 's\n' }), {
        codigo: 1,
        saida: '',
        erro: 'Erro: A tarefa 9 não foi encontrada.\n',
      })
      assert.equal((await new RepositorioEmArquivo(arquivo).listar()).length, 2)
    })
  })

  it('CA-24: sem comando, a CLI mostra os comandos aceitos e sai com código 1', async () => {
    assert.deepEqual(await rodarCli([], { arquivo }), { codigo: 1, saida: '', erro: `${USO}\n` })
  })

  it('CA-24: com um comando desconhecido, a CLI diz que ele não existe e mostra os comandos aceitos', async () => {
    assert.deepEqual(await rodarCli(['apagar', '1'], { arquivo }), {
      codigo: 1,
      saida: '',
      erro: `Erro: O comando "apagar" não existe.\n${USO}\n`,
    })
  })

  it('CA-29: com o arquivo quebrado, a CLI mostra o erro, deixa um log e sai com código 1', async () => {
    await writeFile(arquivo, '{ "proximoId": 2, "tarefas": [')
    const resultado = await rodarCli(['listar'], { arquivo })
    assert.equal(resultado.codigo, 1)
    assert.equal(resultado.saida, '')
    assert.match(resultado.erro, /mensagem: 'Não foi possível acessar o arquivo de tarefas\.'/)
    assert.ok(resultado.erro.endsWith('Erro: Não foi possível acessar o arquivo de tarefas.\n'))
  })
})

describe('CLI com a API no ar, sobre o mesmo arquivo', () => {
  let arquivo: string
  let servidor: Server
  let api: AxiosInstance

  beforeEach(async () => {
    arquivo = join(await mkdtemp(join(raiz, 'caso-')), 'tarefas.json')
    servidor = criarServidor({ repositorio: new RepositorioEmArquivo(arquivo) }).listen(0)
    await once(servidor, 'listening')
    api = axios.create({ baseURL: `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`, validateStatus: () => true })
  })

  afterEach(async () => {
    servidor.close()
    await once(servidor, 'close')
  })

  it('CA-21: a tarefa criada por um canal aparece na listagem seguinte do outro', async () => {
    assert.equal((await api.post('/tarefas', { titulo: 'Comprar pão' })).status, 201)
    assert.deepEqual(await rodarCli(['listar'], { arquivo }), { codigo: 0, saida: '#1 [aberta] Comprar pão\n', erro: '' })
    assert.equal((await rodarCli(['criar', 'Pagar a luz'], { arquivo })).codigo, 0)
    assert.deepEqual((await api.get('/tarefas')).data, [
      { id: 1, titulo: 'Comprar pão', situacao: 'open' },
      { id: 2, titulo: 'Pagar a luz', situacao: 'open' },
    ])
  })

  it('CA-21: a tarefa concluída por um canal aparece concluída na listagem seguinte do outro', async () => {
    await api.post('/tarefas', { titulo: 'Comprar pão' })
    await api.post('/tarefas', { titulo: 'Pagar a luz' })
    assert.equal((await api.post('/tarefas/1/concluir')).status, 200)
    assert.deepEqual(await rodarCli(['listar', 'done'], { arquivo }), { codigo: 0, saida: '#1 [concluída] Comprar pão\n', erro: '' })
    assert.equal((await rodarCli(['concluir', '2'], { arquivo })).codigo, 0)
    assert.deepEqual((await api.get('/tarefas?filtro=done')).data, [
      { id: 1, titulo: 'Comprar pão', situacao: 'done' },
      { id: 2, titulo: 'Pagar a luz', situacao: 'done' },
    ])
  })

  it('CA-21: a tarefa removida por um canal some da listagem seguinte do outro', async () => {
    await api.post('/tarefas', { titulo: 'Comprar pão' })
    await api.post('/tarefas', { titulo: 'Pagar a luz' })
    await api.post('/tarefas', { titulo: 'Ler um livro' })
    assert.equal((await api.delete('/tarefas/1')).status, 204)
    assert.deepEqual(await rodarCli(['listar'], { arquivo }), {
      codigo: 0,
      saida: '#2 [aberta] Pagar a luz\n#3 [aberta] Ler um livro\n',
      erro: '',
    })
    assert.equal((await rodarCli(['remover', '2'], { arquivo, entrada: 's\n' })).codigo, 0)
    assert.deepEqual((await api.get('/tarefas')).data, [{ id: 3, titulo: 'Ler um livro', situacao: 'open' }])
  })

  it('CA-25: depois que a CLI termina e a API reinicia, um servidor novo sobre o mesmo arquivo lista as mesmas tarefas', async () => {
    await api.post('/tarefas', { titulo: 'Comprar pão' })
    assert.equal((await rodarCli(['criar', 'Pagar a luz'], { arquivo })).codigo, 0)
    servidor.close()
    await once(servidor, 'close')
    // O servidor novo fica na mesma variável, para o afterEach fechá-lo.
    servidor = criarServidor({ repositorio: new RepositorioEmArquivo(arquivo) }).listen(0)
    await once(servidor, 'listening')
    api = axios.create({ baseURL: `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`, validateStatus: () => true })
    assert.deepEqual((await api.get('/tarefas')).data, [
      { id: 1, titulo: 'Comprar pão', situacao: 'open' },
      { id: 2, titulo: 'Pagar a luz', situacao: 'open' },
    ])
  })

  it('CA-27: a CLI cria uma tarefa com a API no ar, depois a API cria outra, e as duas ficam', async () => {
    // A API lê o arquivo antes da gravação da CLI. Com uma cópia guardada, a gravação da API apagaria a tarefa da CLI.
    assert.deepEqual((await api.get('/tarefas')).data, [])
    assert.deepEqual(await rodarCli(['criar', 'Comprar pão'], { arquivo }), {
      codigo: 0,
      saida: 'Criada: #1 [aberta] Comprar pão\n',
      erro: '',
    })
    const resposta = await api.post('/tarefas', { titulo: 'Pagar a luz' })
    assert.equal(resposta.status, 201)
    assert.deepEqual(resposta.data, { id: 2, titulo: 'Pagar a luz', situacao: 'open' })
    assert.deepEqual(await rodarCli(['listar'], { arquivo }), {
      codigo: 0,
      saida: '#1 [aberta] Comprar pão\n#2 [aberta] Pagar a luz\n',
      erro: '',
    })
  })
})
