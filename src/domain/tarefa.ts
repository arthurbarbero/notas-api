import { z } from 'zod'

// DDD-110: Linguagem ubíqua. Os nomes deste arquivo são os termos do glossário da spec:
// tarefa, título, situação, filtro. Quem lê a spec e quem lê o código usa as mesmas palavras.

// DDD-120: Objeto de valor. O título não tem identidade: vale só pelo texto.
// Ele se valida ao nascer, e a marca do zod impede que um texto cru circule como título.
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

// DDD-130: Entidade. A tarefa tem identidade: o id não muda e nunca se repete.
// Duas tarefas com o mesmo título continuam diferentes, porque o id as separa.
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
