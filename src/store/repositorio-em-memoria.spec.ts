import { RepositorioEmMemoria } from './repositorio-em-memoria.js'
import { testarContratoDoRepositorio } from './repositorio.contrato.js'

testarContratoDoRepositorio('em memória', async () => new RepositorioEmMemoria())
