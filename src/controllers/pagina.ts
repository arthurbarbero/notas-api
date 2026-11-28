import { readFile } from 'node:fs/promises'
import type { ServerResponse } from 'node:http'
import { stripTypeScriptTypes } from 'node:module'

const PASTA_DA_PAGINA = new URL('../pagina/', import.meta.url)

// Lista fixa (D-5): nenhum pedaço do endereço vira caminho de disco, então um "../" não sai da pasta da página.
const ARQUIVOS_DA_PAGINA = new Map([
  ['/', { arquivo: 'index.html', tipo: 'text/html; charset=utf-8' }],
  ['/estilo.css', { arquivo: 'estilo.css', tipo: 'text/css; charset=utf-8' }],
  ['/pagina.js', { arquivo: 'pagina.ts', tipo: 'text/javascript; charset=utf-8' }],
  ['/cliente.js', { arquivo: 'cliente.ts', tipo: 'text/javascript; charset=utf-8' }],
  ['/tela.js', { arquivo: 'tela.ts', tipo: 'text/javascript; charset=utf-8' }],
  ['/fontes/montserrat.woff2', { arquivo: 'fontes/montserrat.woff2', tipo: 'font/woff2' }],
  ['/fontes/roboto-flex.woff2', { arquivo: 'fontes/roboto-flex.woff2', tipo: 'font/woff2' }],
])

const CABECALHOS_DE_SEGURANCA = {
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'no-referrer',
}

const POLITICA_DE_SEGURANCA = "default-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"

export async function entregarArquivoDaPagina(caminho: string, resposta: ServerResponse): Promise<boolean> {
  const entrada = ARQUIVOS_DA_PAGINA.get(caminho)
  if (entrada === undefined) return false

  const endereco = new URL(entrada.arquivo, PASTA_DA_PAGINA)
  // No modo strip, os tipos viram espaços: o navegador aponta erros nas mesmas linhas do .ts (D-3).
  const conteudo = entrada.arquivo.endsWith('.ts')
    ? await readFile(endereco, 'utf8').then((fonte) => stripTypeScriptTypes(fonte, { mode: 'strip' }))
    : await readFile(endereco)
  const politica = entrada.arquivo.endsWith('.html') ? { 'content-security-policy': POLITICA_DE_SEGURANCA } : {}
  resposta.writeHead(200, { 'content-type': entrada.tipo, ...CABECALHOS_DE_SEGURANCA, ...politica }).end(conteudo)
  return true
}
