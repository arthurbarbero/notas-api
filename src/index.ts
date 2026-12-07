import { join } from 'node:path'
import { criarServidor } from './controllers/tarefas.js'
import { RepositorioEmArquivo } from './store/repositorio-em-arquivo.js'

const arquivo = process.env.TAREFAS_ARQUIVO || join(import.meta.dirname, '..', 'data', 'tarefas.json')
const porta = 3000

criarServidor({ repositorio: new RepositorioEmArquivo(arquivo) }).listen(porta, () => {
  console.info({ mensagem: 'API no ar.', content: { url: `http://localhost:${porta}/tarefas`, pagina: `http://localhost:${porta}/`, arquivo } })
})
