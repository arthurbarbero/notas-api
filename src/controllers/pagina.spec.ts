import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { get, type IncomingMessage, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { text } from 'node:stream/consumers'
import { afterEach, beforeEach, describe, it, mock } from 'node:test'
import { pathToFileURL } from 'node:url'
import axios, { type AxiosInstance } from 'axios'
import { RepositorioEmMemoria } from '../store/repositorio-em-memoria.js'
import { criarServidor } from './tarefas.js'

const PASTA_DA_PAGINA = new URL('../pagina/', import.meta.url)
const POLITICA = "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"

beforeEach(() => {
  mock.method(console, 'warn', () => undefined)
  mock.method(console, 'error', () => undefined)
})

afterEach(() => {
  mock.restoreAll()
})

describe('entrega da página pela API', () => {
  let servidor: Server
  let api: AxiosInstance

  beforeEach(async () => {
    servidor = criarServidor({ repositorio: new RepositorioEmMemoria() }).listen(0)
    await once(servidor, 'listening')
    api = axios.create({ baseURL: `http://127.0.0.1:${(servidor.address() as AddressInfo).port}`, validateStatus: () => true })
  })

  afterEach(async () => {
    servidor.close()
    await once(servidor, 'close')
  })

  it('003/CA-1 e CA-29: GET / responde 200 com text/html, em pt-BR, com notas-api no cabeçalho', async () => {
    const resposta = await api.get<string>('/', { responseType: 'text' })
    assert.equal(resposta.status, 200)
    assert.equal(resposta.headers['content-type'], 'text/html; charset=utf-8')
    assert.match(resposta.data, /<html lang="pt-BR">/)
    assert.match(resposta.data, /<header class="barra">[\s\S]*>notas-api<[\s\S]*<\/header>/)
  })

  it('003/D-9: o HTML traz a política de segurança, no-store, nosniff e no-referrer, sem script embutido, <style> nem atributo style', async () => {
    const resposta = await api.get<string>('/', { responseType: 'text' })
    assert.equal(resposta.headers['content-security-policy'], POLITICA)
    assert.equal(resposta.headers['cache-control'], 'no-store')
    assert.equal(resposta.headers['x-content-type-options'], 'nosniff')
    assert.equal(resposta.headers['referrer-policy'], 'no-referrer')
    assert.doesNotMatch(resposta.data, /<script(?![^>]*\ssrc=)[^>]*>/)
    assert.doesNotMatch(resposta.data, /<style|\sstyle=|\son[a-z]+=/i)
  })

  it('003/CA-34: o HTML não aponta para endereço de fora', async () => {
    const { data } = await api.get<string>('/', { responseType: 'text' })
    const enderecos = [...data.matchAll(/\s(?:src|href)="([^"]*)"/g)].map(([, endereco]) => endereco)
    assert.deepEqual(enderecos, ['data:,', '/estilo.css', '/pagina.js'])
    assert.doesNotMatch(data, /https?:|\/\/[\w-]+\./)
  })

  it('003/D-5: os outros caminhos da lista respondem com o tipo do plano, e as fontes vêm iguais aos arquivos, byte a byte', async () => {
    const tipos = {
      '/estilo.css': 'text/css; charset=utf-8',
      '/pagina.js': 'text/javascript; charset=utf-8',
      '/cliente.js': 'text/javascript; charset=utf-8',
      '/tela.js': 'text/javascript; charset=utf-8',
      '/fontes/montserrat.woff2': 'font/woff2',
      '/fontes/roboto-flex.woff2': 'font/woff2',
    }
    for (const [caminho, tipo] of Object.entries(tipos)) {
      const { status, headers } = await api.get(caminho, { responseType: 'arraybuffer' })
      assert.equal(status, 200, caminho)
      assert.equal(headers['content-type'], tipo, caminho)
      assert.deepEqual([headers['cache-control'], headers['x-content-type-options'], headers['referrer-policy']], ['no-store', 'nosniff', 'no-referrer'], caminho)
      assert.equal(headers['content-security-policy'], undefined, caminho)
    }
    for (const fonte of ['montserrat.woff2', 'roboto-flex.woff2']) {
      const { data } = await api.get<Buffer>(`/fontes/${fonte}`, { responseType: 'arraybuffer' })
      assert.ok(Buffer.from(data).equals(await readFile(new URL(`fontes/${fonte}`, PASTA_DA_PAGINA))), fonte)
    }
    const { data: css } = await api.get<string>('/estilo.css', { responseType: 'text' })
    assert.equal(css, await readFile(new URL('estilo.css', PASTA_DA_PAGINA), 'utf8'))
  })

  it('003/D-3: cliente.js e tela.js saem sem tipos, nas mesmas linhas do .ts, e importam no Node a partir de uma pasta temporária', async (t) => {
    const pasta = await mkdtemp(join(tmpdir(), 'notas-api-pagina-'))
    t.after(() => rm(pasta, { recursive: true, force: true }))
    await writeFile(join(pasta, 'package.json'), '{ "type": "module" }\n')
    for (const nome of ['cliente', 'tela']) {
      const { data: codigo } = await api.get<string>(`/${nome}.js`, { responseType: 'text' })
      const fonte = await readFile(new URL(`${nome}.ts`, PASTA_DA_PAGINA), 'utf8')
      assert.equal(codigo.split('\n').length, fonte.split('\n').length, nome)
      assert.doesNotMatch(codigo, /\bexport type\b/, nome)
      await writeFile(join(pasta, `${nome}.js`), codigo)
    }
    const tela = await import(pathToFileURL(join(pasta, 'tela.js')).href)
    assert.match(tela.desenhar(tela.estadoInicial).lista, /Não há tarefas com esse filtro\./)
  })

  it('003/D-3: /pagina.js sai sem tipos, nas mesmas linhas do .ts, e passa no node --check', async (t) => {
    const resposta = await api.get<string>('/pagina.js', { responseType: 'text' })
    assert.equal(resposta.status, 200)
    assert.equal(resposta.headers['content-type'], 'text/javascript; charset=utf-8')
    const fonte = await readFile(new URL('pagina.ts', PASTA_DA_PAGINA), 'utf8')
    assert.equal(resposta.data.split('\n').length, fonte.split('\n').length)

    const pasta = await mkdtemp(join(tmpdir(), 'notas-api-pagina-'))
    t.after(() => rm(pasta, { recursive: true, force: true }))
    const arquivo = join(pasta, 'pagina.mjs')
    await writeFile(arquivo, resposta.data)
    const conferencia = spawnSync(process.execPath, ['--check', arquivo], { encoding: 'utf8' })
    assert.equal(conferencia.status, 0, conferencia.stderr)
  })

  it('003/CA-3: caminhos fora da lista e POST / respondem 404 com rota_nao_encontrada', async () => {
    for (const caminho of ['/index.html', '/cliente.ts', '/pagina.ts', '/fontes/', '/fontes/OFL-montserrat.txt']) {
      const resposta = await api.get(caminho)
      assert.deepEqual([resposta.status, resposta.data.erro], [404, 'rota_nao_encontrada'], caminho)
    }
    const post = await api.post('/')
    assert.deepEqual([post.status, post.data.erro], [404, 'rota_nao_encontrada'])

    const porta = (servidor.address() as AddressInfo).port
    const subida = await new Promise<IncomingMessage>((resolver, rejeitar) => {
      get({ host: '127.0.0.1', port: porta, path: '/../package.json' }, resolver).on('error', rejeitar)
    })
    assert.equal(subida.statusCode, 404)
    assert.equal(JSON.parse(await text(subida)).erro, 'rota_nao_encontrada')
  })

  it('003/CA-4: as respostas não trazem cabeçalho access-control-*, e OPTIONS /tarefas responde 404 sem ele', async () => {
    const origem = { origin: 'http://outra-pagina.exemplo' }
    for (const caminho of ['/tarefas', '/', '/tela.js']) {
      const resposta = await api.get(caminho, { headers: origem })
      assert.equal(resposta.status, 200, caminho)
      assert.deepEqual(Object.keys(resposta.headers).filter((nome) => nome.startsWith('access-control-')), [], caminho)
    }
    const previa = await api.options('/tarefas', { headers: { ...origem, 'access-control-request-method': 'POST' } })
    assert.deepEqual([previa.status, previa.data.erro], [404, 'rota_nao_encontrada'])
    assert.deepEqual(Object.keys(previa.headers).filter((nome) => nome.startsWith('access-control-')), [])
  })
})
