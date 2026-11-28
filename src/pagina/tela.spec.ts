import assert from 'node:assert/strict'
import { readdir, readFile } from 'node:fs/promises'
import { beforeEach, describe, it, mock, type Mock } from 'node:test'
import type { Registro, TarefaDaApi } from './cliente.js'
import { desenhar, estadoInicial, executar, type Estado } from './tela.js'

const comprarPao = { id: 1, titulo: 'Comprar pão', situacao: 'open' } as TarefaDaApi
const pagarLuz = { id: 2, titulo: 'Pagar a luz', situacao: 'done' } as TarefaDaApi
const lerLivro = { id: 3, titulo: 'Ler um livro', situacao: 'open' } as TarefaDaApi
const agora = () => 0

const criacao = {
  pedido: { metodo: 'POST', caminho: '/tarefas', corpo: JSON.stringify({ titulo: '  Ler um livro  ' }) },
  resposta: { status: 201, textoDoStatus: 'Created', corpo: JSON.stringify(lerLivro), dados: lerLivro },
  tempoEmMs: 12.4,
} as Registro
const listagem = {
  pedido: { metodo: 'GET', caminho: '/tarefas?filtro=all' },
  resposta: { status: 200, textoDoStatus: 'OK', corpo: '[]', dados: [] },
  tempoEmMs: 3.6,
} as Registro
const remocao = {
  pedido: { metodo: 'DELETE', caminho: '/tarefas/3' },
  resposta: { status: 204, textoDoStatus: 'No Content', corpo: '', dados: undefined },
  tempoEmMs: 2,
} as Registro
const naoEncontrada = {
  pedido: { metodo: 'POST', caminho: '/tarefas/99/concluir' },
  resposta: {
    status: 404,
    textoDoStatus: 'Not Found',
    corpo: '{"erro":"tarefa_nao_encontrada","mensagem":"A tarefa 99 não foi encontrada."}',
    dados: { erro: 'tarefa_nao_encontrada', mensagem: 'A tarefa 99 não foi encontrada.' },
  },
  tempoEmMs: 1,
} as Registro
const semResposta = { pedido: { metodo: 'GET', caminho: '/tarefas?filtro=all' }, resposta: undefined, tempoEmMs: 4 } as Registro

describe('tela da página', () => {
  let respostas: Response[]
  let fetch: Mock<typeof globalThis.fetch>

  beforeEach(() => {
    respostas = []
    fetch = mock.fn<typeof globalThis.fetch>(async () => respostas.shift() ?? Promise.reject(new TypeError('fetch failed')))
  })

  describe('executar', () => {
    it('003/CA-5 e CA-7: abrir a página faz GET /tarefas?filtro=all na API e guarda a lista', async () => {
      respostas.push(Response.json([comprarPao, pagarLuz], { status: 200, statusText: 'OK' }))
      const novo = await executar(estadoInicial, { tipo: 'listar', filtro: 'all' }, { fetch, agora })
      assert.deepEqual(novo.registros.map(({ pedido }) => `${pedido.metodo} ${pedido.caminho}`), ['GET /tarefas?filtro=all'])
      assert.deepEqual(novo.tarefas, [comprarPao, pagarLuz])
      assert.equal(novo.filtro, 'all')
      assert.equal(novo.aviso, undefined)
    })

    it('003/CA-8: listar com open ou done troca o filtro e a lista', async () => {
      const estado = { ...estadoInicial, tarefas: [comprarPao, pagarLuz, lerLivro] }
      respostas.push(Response.json([comprarPao, lerLivro], { status: 200, statusText: 'OK' }))
      const abertas = await executar(estado, { tipo: 'listar', filtro: 'open' }, { fetch, agora })
      assert.equal(abertas.registros[0].pedido.caminho, '/tarefas?filtro=open')
      assert.deepEqual([abertas.filtro, abertas.tarefas], ['open', [comprarPao, lerLivro]])

      respostas.push(Response.json([pagarLuz], { status: 200, statusText: 'OK' }))
      const concluidas = await executar(abertas, { tipo: 'listar', filtro: 'done' }, { fetch, agora })
      assert.equal(concluidas.registros[0].pedido.caminho, '/tarefas?filtro=done')
      assert.deepEqual([concluidas.filtro, concluidas.tarefas], ['done', [pagarLuz]])
    })

    it('003/CA-15: atualizar repete o listar e mostra uma tarefa criada fora da página, como pela CLI', async () => {
      const estado = { ...estadoInicial, tarefas: [comprarPao] }
      respostas.push(Response.json([comprarPao, lerLivro], { status: 200, statusText: 'OK' }))
      const novo = await executar(estado, { tipo: 'listar', filtro: estado.filtro }, { fetch, agora })
      assert.deepEqual(novo.tarefas, [comprarPao, lerLivro])
    })

    it('003/CA-6 e CA-25: criar manda o título sem conferir; depois do 400, não lista de novo, e o aviso é a mensagem da API', async () => {
      const estado = { ...estadoInicial, tarefas: [comprarPao] }
      const recusas = [
        ['', 'O título é obrigatório.'],
        ['   ', 'O título é obrigatório.'],
        ['a'.repeat(201), 'O título tem no máximo 200 caracteres.'],
      ]
      for (const [titulo, mensagem] of recusas) {
        respostas.push(Response.json({ erro: 'entrada_invalida', mensagem }, { status: 400, statusText: 'Bad Request' }))
        const novo = await executar(estado, { tipo: 'criar', titulo }, { fetch, agora })
        assert.deepEqual(novo.registros.map(({ pedido }) => pedido), [{ metodo: 'POST', caminho: '/tarefas', corpo: JSON.stringify({ titulo }) }])
        assert.equal(novo.aviso, mensagem)
        assert.deepEqual(novo.tarefas, [comprarPao])
      }
      assert.equal(fetch.mock.callCount(), 3)
    })

    it('003/CA-9: criar manda os espaços das pontas e, depois do 201, lista de novo com o filtro atual', async () => {
      const estado = { ...estadoInicial, filtro: 'open', tarefas: [comprarPao] } as Estado
      respostas.push(Response.json(lerLivro, { status: 201, statusText: 'Created' }))
      respostas.push(Response.json([comprarPao, lerLivro], { status: 200, statusText: 'OK' }))
      const novo = await executar(estado, { tipo: 'criar', titulo: '  Ler um livro  ' }, { fetch, agora })
      assert.deepEqual(novo.registros.map(({ pedido }) => `${pedido.metodo} ${pedido.caminho}`), ['GET /tarefas?filtro=open', 'POST /tarefas'])
      assert.equal(novo.registros[1].pedido.corpo, JSON.stringify({ titulo: '  Ler um livro  ' }))
      assert.deepEqual([novo.filtro, novo.tarefas], ['open', [comprarPao, lerLivro]])
    })

    it('003/CA-10: concluir lista de novo, e com o filtro open a tarefa concluída sai da lista', async () => {
      const estado = { ...estadoInicial, filtro: 'open', tarefas: [comprarPao, lerLivro] } as Estado
      respostas.push(Response.json({ ...comprarPao, situacao: 'done' }, { status: 200, statusText: 'OK' }))
      respostas.push(Response.json([lerLivro], { status: 200, statusText: 'OK' }))
      const novo = await executar(estado, { tipo: 'concluir', id: '1' }, { fetch, agora })
      assert.deepEqual(novo.registros.map(({ pedido }) => `${pedido.metodo} ${pedido.caminho}`), ['GET /tarefas?filtro=open', 'POST /tarefas/1/concluir'])
      assert.deepEqual(novo.tarefas, [lerLivro])
    })

    it('003/CA-12: pedir a remoção guarda o id e o título de uma tarefa da lista, ou só o id, sem fazer pedido', async () => {
      const estado = { ...estadoInicial, tarefas: [comprarPao, lerLivro] }
      const daLista = await executar(estado, { tipo: 'pedirRemocao', id: '3' }, { fetch, agora })
      assert.deepEqual(daLista.confirmacao, { id: '3', titulo: 'Ler um livro' })
      const foraDaLista = await executar(estado, { tipo: 'pedirRemocao', id: 'abc' }, { fetch, agora })
      assert.deepEqual(foraDaLista.confirmacao, { id: 'abc', titulo: undefined })
      assert.equal(fetch.mock.callCount(), 0)
    })

    it('003/CA-13: desistir da remoção não faz pedido, e a tarefa continua na lista', async () => {
      const estado = { ...estadoInicial, tarefas: [lerLivro], confirmacao: { id: '3', titulo: 'Ler um livro' } }
      const novo = await executar(estado, { tipo: 'desistirDaRemocao' }, { fetch, agora })
      assert.equal(fetch.mock.callCount(), 0)
      assert.equal(novo.confirmacao, undefined)
      assert.deepEqual(novo.tarefas, [lerLivro])
    })

    it('003/CA-14: confirmar a remoção faz DELETE /tarefas/<id>, registra o 204 e lista de novo', async () => {
      const estado = { ...estadoInicial, tarefas: [comprarPao, lerLivro], confirmacao: { id: '3', titulo: 'Ler um livro' } }
      respostas.push(new Response(null, { status: 204, statusText: 'No Content' }))
      respostas.push(Response.json([comprarPao], { status: 200, statusText: 'OK' }))
      const novo = await executar(estado, { tipo: 'confirmarRemocao' }, { fetch, agora })
      assert.deepEqual(novo.registros.map(({ pedido }) => `${pedido.metodo} ${pedido.caminho}`), ['GET /tarefas?filtro=all', 'DELETE /tarefas/3'])
      assert.equal(novo.registros[1].resposta?.status, 204)
      assert.equal(novo.confirmacao, undefined)
      assert.deepEqual(novo.tarefas, [comprarPao])
    })

    it('003/CA-17: listar com o filtro livre "a b" codifica o texto, mostra o 400 e não muda a lista', async () => {
      const estado = { ...estadoInicial, tarefas: [comprarPao] }
      respostas.push(Response.json({ erro: 'entrada_invalida', mensagem: 'O filtro aceita all, open ou done.' }, { status: 400, statusText: 'Bad Request' }))
      const novo = await executar(estado, { tipo: 'listarLivre', filtro: 'a b' }, { fetch, agora })
      assert.equal(novo.registros[0].pedido.caminho, '/tarefas?filtro=a%20b')
      assert.equal(novo.registros[0].resposta?.status, 400)
      assert.equal(novo.aviso, 'O filtro aceita all, open ou done.')
      assert.deepEqual([novo.filtro, novo.tarefas], ['all', [comprarPao]])
    })

    it('003/D-13: o filtro livre não muda a lista nem o filtro marcado, mesmo com 200', async () => {
      const estado = { ...estadoInicial, tarefas: [comprarPao, pagarLuz] }
      respostas.push(Response.json([pagarLuz], { status: 200, statusText: 'OK' }))
      const novo = await executar(estado, { tipo: 'listarLivre', filtro: 'done' }, { fetch, agora })
      assert.deepEqual([novo.filtro, novo.tarefas], ['all', [comprarPao, pagarLuz]])
      assert.equal(fetch.mock.callCount(), 1)
    })

    it('003/D-13: um listar sem resposta não troca o filtro nem a lista', async () => {
      const estado = { ...estadoInicial, tarefas: [comprarPao, pagarLuz] }
      const novo = await executar(estado, { tipo: 'listar', filtro: 'done' }, { fetch, agora })
      assert.deepEqual([novo.filtro, novo.tarefas], ['all', [comprarPao, pagarLuz]])
    })

    it('003/CA-18: concluir ou remover pelo campo livre com abc, 0 ou " 1" codifica o id e mostra o 400', async () => {
      const erro = { erro: 'entrada_invalida', mensagem: 'O identificador é um número inteiro positivo.' }
      for (const [id, caminho] of [['abc', '/tarefas/abc'], ['0', '/tarefas/0'], [' 1', '/tarefas/%201']]) {
        respostas.push(Response.json(erro, { status: 400, statusText: 'Bad Request' }))
        const concluir = await executar(estadoInicial, { tipo: 'concluir', id }, { fetch, agora })
        assert.equal(concluir.registros[0].pedido.caminho, `${caminho}/concluir`)
        assert.equal(concluir.aviso, erro.mensagem)

        const confirmacao = await executar(estadoInicial, { tipo: 'pedirRemocao', id }, { fetch, agora })
        respostas.push(Response.json(erro, { status: 400, statusText: 'Bad Request' }))
        const remover = await executar(confirmacao, { tipo: 'confirmarRemocao' }, { fetch, agora })
        assert.deepEqual(remover.registros[0].pedido, { metodo: 'DELETE', caminho })
        assert.equal(remover.aviso, erro.mensagem)
      }
      assert.equal(fetch.mock.callCount(), 6)
    })

    it('003/CA-19 e CA-20: concluir um id que não existe mostra o 404; uma tarefa já concluída dá 200 e apaga o aviso', async () => {
      respostas.push(Response.json({ erro: 'tarefa_nao_encontrada', mensagem: 'A tarefa 99 não foi encontrada.' }, { status: 404, statusText: 'Not Found' }))
      const inexistente = await executar(estadoInicial, { tipo: 'concluir', id: '99' }, { fetch, agora })
      assert.equal(inexistente.registros[0].resposta?.status, 404)
      assert.equal(inexistente.aviso, 'A tarefa 99 não foi encontrada.')

      respostas.push(Response.json(pagarLuz, { status: 200, statusText: 'OK' }))
      respostas.push(Response.json([pagarLuz], { status: 200, statusText: 'OK' }))
      const jaConcluida = await executar(inexistente, { tipo: 'concluir', id: '2' }, { fetch, agora })
      assert.equal(jaConcluida.registros[1].resposta?.status, 200)
      assert.equal(jaConcluida.aviso, undefined)
      assert.deepEqual(jaConcluida.tarefas, [pagarLuz])
    })

    it('003/CA-26: sem resposta da API, o aviso lembra o npm run dev, e o registro fica sem resposta', async () => {
      const novo = await executar(estadoInicial, { tipo: 'criar', titulo: 'Comprar pão' }, { fetch, agora })
      assert.equal(novo.aviso, 'A API não respondeu. Suba a API com npm run dev e tente de novo.')
      assert.equal(novo.registros[0].resposta, undefined)
      assert.equal(fetch.mock.callCount(), 1)
    })

    it('003/CA-21 e CA-24: os registros ficam do mais novo ao mais antigo, e limpar o painel esvazia a lista deles', async () => {
      respostas.push(Response.json([comprarPao], { status: 200, statusText: 'OK' }))
      respostas.push(Response.json([], { status: 200, statusText: 'OK' }))
      const primeiro = await executar(estadoInicial, { tipo: 'listar', filtro: 'open' }, { fetch, agora })
      const segundo = await executar(primeiro, { tipo: 'listar', filtro: 'done' }, { fetch, agora })
      assert.deepEqual(segundo.registros.map(({ pedido }) => pedido.caminho), ['/tarefas?filtro=done', '/tarefas?filtro=open'])

      const limpo = await executar(segundo, { tipo: 'limparPainel' }, { fetch, agora })
      assert.deepEqual(limpo.registros, [])
      assert.deepEqual([limpo.filtro, limpo.tarefas], ['done', []])
      assert.equal(fetch.mock.callCount(), 2)
    })
  })

  describe('desenhar', () => {
    it('003/CA-7: cada tarefa mostra #id, título e "aberta" ou "concluída"', () => {
      const [aberta, concluida] = desenhar({ ...estadoInicial, tarefas: [comprarPao, pagarLuz] }).lista.split('</li>')
      assert.match(aberta, /#1<[\s\S]*>Comprar pão<[\s\S]*>aberta</)
      assert.match(concluida, /#2<[\s\S]*>Pagar a luz<[\s\S]*>concluída</)
    })

    it('003/CA-11: "Concluir" só aparece na tarefa aberta, e "Remover" aparece em todas, com data-acao e data-id', () => {
      const [aberta, concluida] = desenhar({ ...estadoInicial, tarefas: [comprarPao, pagarLuz] }).lista.split('</li>')
      assert.match(aberta, /<button [^>]*data-acao="concluir" data-id="1"[^>]*>Concluir<\/button>/)
      assert.match(aberta, /<button [^>]*data-acao="pedirRemocao" data-id="1"[^>]*>Remover<\/button>/)
      assert.doesNotMatch(concluida, /Concluir<\/button>|data-acao="concluir"/)
      assert.match(concluida, /<button [^>]*data-acao="pedirRemocao" data-id="2"[^>]*>Remover<\/button>/)
    })

    it('003/CA-16: sem tarefas, a lista diz "Não há tarefas com esse filtro."', () => {
      assert.match(desenhar(estadoInicial).lista, />Não há tarefas com esse filtro\.</)
    })

    it('003/D-9 e R-4: um título com HTML sai escapado em todas as regiões, e nenhum trecho tem o atributo style', () => {
      const titulo = `<img src=x onerror=alert(1)> & "aspas" 'simples'`
      const escapado = '&lt;img src=x onerror=alert(1)&gt; &amp; &quot;aspas&quot; &#39;simples&#39;'
      const tarefa = { id: 4, titulo, situacao: 'open' } as TarefaDaApi
      const registro = {
        pedido: { metodo: 'POST', caminho: '/tarefas', corpo: JSON.stringify({ titulo }) },
        resposta: { status: 201, textoDoStatus: 'Created', corpo: JSON.stringify(tarefa), dados: tarefa },
        tempoEmMs: 1,
      } as Registro
      const desenho = desenhar({ ...estadoInicial, tarefas: [tarefa], registros: [registro], aviso: titulo, confirmacao: { id: '4', titulo } })
      assert.ok(desenho.lista.includes(`>${escapado}<`))
      assert.equal(desenho.aviso, escapado)
      assert.equal(desenho.confirmacao, `Remover a tarefa #4, “${escapado}”?`)
      assert.ok(desenho.painel.includes('&lt;img src=x onerror=alert(1)&gt;'))
      for (const regiao of Object.values(desenho)) {
        assert.doesNotMatch(regiao, /<img/)
        assert.doesNotMatch(regiao, /\sstyle\s*=/i)
      }
    })

    it('003/CA-21: o painel mostra do mais novo ao mais antigo, com método, caminho, status, rótulo, tempo e os dois corpos', () => {
      const [novo, antigo] = desenhar({ ...estadoInicial, registros: [criacao, listagem] }).painel.split('</article>')
      assert.match(novo, />POST<[\s\S]*>\/tarefas<[\s\S]*>201 Created<[\s\S]*>sucesso<[\s\S]*>12 ms</)
      assert.match(novo, /Enviado[\s\S]*>\{&quot;titulo&quot;:&quot;  Ler um livro  &quot;\}</)
      assert.match(novo, /Recebido[\s\S]*&quot;titulo&quot;: &quot;Ler um livro&quot;/)
      assert.match(antigo, />GET<[\s\S]*>\/tarefas\?filtro=all<[\s\S]*>200 OK<[\s\S]*>4 ms</)
    })

    it('003/CA-22: o corpo recebido tem recuo de 2 espaços, e uma resposta sem corpo diz "Sem corpo."', () => {
      const [criado, removido] = desenhar({ ...estadoInicial, registros: [criacao, remocao] }).painel.split('</article>')
      assert.ok(criado.includes('{\n  &quot;id&quot;: 3,\n  &quot;titulo&quot;: &quot;Ler um livro&quot;,\n  &quot;situacao&quot;: &quot;open&quot;\n}'))
      assert.match(removido, /Recebido[\s\S]*>Sem corpo\.</)
    })

    it('003/CA-23 e CA-26: sucesso, erro e pedido sem resposta têm classe e rótulo diferentes', () => {
      const [sucesso, erro, falha] = desenhar({ ...estadoInicial, registros: [criacao, naoEncontrada, semResposta] }).painel.split('</article>')
      assert.match(sucesso, /class="registro registro--sucesso"[\s\S]*>sucesso</)
      assert.match(erro, /class="registro registro--erro"[\s\S]*>404 Not Found<[\s\S]*>erro</)
      assert.match(falha, /class="registro registro--falha"[\s\S]*>sem resposta</)
      assert.doesNotMatch(falha, /registro__status|Recebido/)
    })

    it('003/CA-24: o painel vazio diz "Nenhum pedido ainda."', () => {
      assert.match(desenhar(estadoInicial).painel, />Nenhum pedido ainda\.</)
    })

    it('003/CA-25: o aviso mostra o texto do estado, e sem aviso fica vazio', () => {
      assert.equal(desenhar({ ...estadoInicial, aviso: 'O título é obrigatório.' }).aviso, 'O título é obrigatório.')
      assert.equal(desenhar(estadoInicial).aviso, '')
    })

    it('003/CA-12: a confirmação mostra o id e, quando há, o título', () => {
      assert.equal(desenhar({ ...estadoInicial, confirmacao: { id: '3', titulo: 'Comprar pão' } }).confirmacao, 'Remover a tarefa #3, “Comprar pão”?')
      assert.equal(desenhar({ ...estadoInicial, confirmacao: { id: 'abc' } }).confirmacao, 'Remover a tarefa #abc?')
      assert.equal(desenhar(estadoInicial).confirmacao, '')
    })
  })

  it('003/CA-5: os .ts da página, menos os testes, não usam localStorage, sessionStorage nem indexedDB', async () => {
    const pasta = new URL('.', import.meta.url)
    const nomes = (await readdir(pasta)).filter((nome) => nome.endsWith('.ts') && !nome.endsWith('.spec.ts'))
    assert.ok(nomes.includes('tela.ts') && nomes.includes('cliente.ts'))
    for (const nome of nomes) assert.doesNotMatch(await readFile(new URL(nome, pasta), 'utf8'), /\b(localStorage|sessionStorage|indexedDB)\b/, nome)
  })

  it('003/D-8: fora pagina.ts, os .ts da página não usam document nem window', async () => {
    const pasta = new URL('.', import.meta.url)
    const nomes = (await readdir(pasta)).filter((nome) => nome.endsWith('.ts') && !nome.endsWith('.spec.ts') && nome !== 'pagina.ts')
    assert.ok(nomes.includes('tela.ts') && nomes.includes('cliente.ts'))
    for (const nome of nomes) assert.doesNotMatch(await readFile(new URL(nome, pasta), 'utf8'), /\b(document|window)\b/, nome)
  })
})
