/**
 * O resultado de uma operação que pode falhar, como dado: ou o valor (`sucesso`), ou o erro tipado (`falha`).
 *
 * É o que toda função falível de `dominio` e `aplicacao` devolve quando há mais de um caminho de erro distinto, no
 * lugar de lançar uma exceção. O tipo carrega a causa, e a checagem do discriminante `tipo` obriga o consumidor a
 * decidir o que fazer com cada falha.
 */
export type Resultado<T, E> =
	{ readonly tipo: 'sucesso'; readonly valor: T } | { readonly tipo: 'falha'; readonly erro: E };
