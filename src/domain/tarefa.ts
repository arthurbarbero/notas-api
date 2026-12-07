import { z } from 'zod'

export const TituloSchema = z
  .string({
    error: (problema) => (problema.input === undefined ? 'O título é obrigatório.' : 'O título deve ser um texto.'),
  })
  .trim()
  .min(1, { error: 'O título é obrigatório.' })
  .max(200, { error: 'O título tem no máximo 200 caracteres.' })
  .brand<'Titulo'>()
export type Titulo = z.infer<typeof TituloSchema>

export const SituacaoSchema = z.enum(['open', 'done'])
export type Situacao = z.infer<typeof SituacaoSchema>

export const IdDaTarefaSchema = z.number().int().positive()
export type IdDaTarefa = z.infer<typeof IdDaTarefaSchema>

export const TarefaSchema = z.object({
  id: IdDaTarefaSchema,
  titulo: TituloSchema,
  situacao: SituacaoSchema,
})
export type Tarefa = Readonly<z.infer<typeof TarefaSchema>>

export const FiltroSchema = z
  .enum(['all', 'open', 'done'], { error: 'O filtro aceita all, open ou done.' })
  .default('all')
export type Filtro = z.infer<typeof FiltroSchema>

// Até 15 dígitos: todo número desse tamanho é inteiro seguro no JavaScript, e a mensagem fica em português.
export const IdEmTextoSchema = z
  .string({ error: 'O identificador é obrigatório.' })
  .regex(/^[1-9][0-9]{0,14}$/, { error: 'O identificador é um número inteiro positivo.' })
  .transform(Number)
  .pipe(IdDaTarefaSchema)

export const CorpoDeCriacaoSchema = z.object(
  { titulo: TituloSchema },
  { error: 'O corpo deve ser um objeto com o campo titulo.' },
)
