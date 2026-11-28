# Constitution - Notas API

Princípios não negociáveis que toda spec, plano, tarefa e código seguem.

1. Camadas explícitas. Dependências fluem http/cli -> service -> store. Domínio não faz IO.
2. Validações na fronteira. Toda entrada externa é validada com zod antes de virar domínio.
3. Erros são de domínio. Falhas previsíveis viram classes de erro, traduzidas em status/saída na borda.
4. Sempre dar preferência para `.catch()` de funções assíncronas em vez de abrir `try/catch`. Logs eu prefiro que sejam bem organizados e limpos, mas contendo sempre um objeto `content` contendo as infos usadas e o erro. Eu prefiro tipagens assim, como exemplo:

   ```ts
   async function xpto(x:number, y: string, { a, b, c}: TipoInterno): Promise<alguma_coisa/string/TipoInterno/etc> {
   ```

   Prefiro assim: `const x = {} as Tipo`.

   Nunca faça:

   ```ts
   return await something(); //Se something retornar uma Promise, não dê return await.
   ```

5. Prefiro que siga sempre as coisas mais novas de Node e ECMAScript sempre.
6. Função de reaproveitamento só para rotina grande usada em mais de um lugar; nada de função minúscula que resolve "um parafuso".
7. Teste é parte da tarefa. Nenhuma lógica nova entra sem teste. `typecheck` e `test` sempre verdes.
8. Segurança por padrão. Sem segredos no repo. Ações destrutivas passam por guardrails.
9. Spec antes de código. Mudanças relevantes passam por spec -> plan -> task -> implement, com revisão humana entre as fases.
10. Pequeno e reversível. Cada tarefa cabe em um Commit.

## Stack obrigatória

Node 22, TypeScript ESM strict, zod, node:test via tsx, axios.
