# Rota DDD nos comentários

O projeto ensina DDD. Os comentários didáticos formam uma rota numerada: lidos em ordem, contam como o código aplica DDD e viram o roteiro do vídeo "DDD nesse projeto codado com IA".

Uma parada por conceito, com no máximo 4 linhas e o nome do conceito logo depois do número:

```ts
// DDD-110: Objeto de valor. Não tem identidade: dois valores iguais são o mesmo valor.
// Por isso é imutável e se valida ao nascer.
```

- A centena é a estação, na direção das dependências (nenhuma estação depende de uma posterior): 100 domínio · 200 store · 300 service · 400 bordas (controllers e CLI) · 500 montagem (`src/index.ts`, onde as peças se ligam) · 600 testes.
- Dentro da estação, de 10 em 10 (110, 120…), para caber parada nova sem renumerar.
- A parada explica o conceito e o porquê da escolha; nunca narra o que a linha faz.
- Um conceito, uma parada: fica no melhor exemplo e não se repete em outro arquivo.
- Antes de criar ou mudar uma parada, busque `DDD-` em `src/` para ver a rota atual.
- Fora da rota, comentário só quando guarda o porquê de uma decisão que o código não mostra.

## Notas do vídeo
Ao fim de cada fase do fluxo e de cada mudança de estrutura ou de convenção, acrescente um episódio ao diário de `docs/video/notes.md`: o pedido, o que a IA fez, o que a revisão humana mudou e a prova (arquivo:linha, ou comando e saída).
