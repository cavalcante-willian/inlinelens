declare const simboloDaMarca: unique symbol;

/**
 * Distingue, só no sistema de tipos, um valor de outros do mesmo tipo base.
 *
 * O tipo de marca não existe em execução: não há alocação nem objeto extra. A garantia que ele representa vale porque
 * o valor só nasce de uma função `ler...`, que valida o dado cru uma única vez, na borda.
 */
export type Marca<T, Nome extends string> = T & { readonly [simboloDaMarca]: Nome };
