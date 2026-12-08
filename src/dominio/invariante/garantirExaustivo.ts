/**
 * Garante, na compilação, que todos os casos de uma união foram tratados, e falha na execução se um valor
 * impossível chegar mesmo assim.
 *
 * É o último ramo (`default`) de um `switch` sobre uma união: enquanto cada variante tem o seu `case`, o valor que
 * sobra tem o tipo `never` e o código compila; acrescentar uma variante sem tratá-la deixa de compilar. Serve só
 * para invariante interna: entrada externa nunca chega aqui, porque é validada na borda e vira `Resultado`.
 *
 * @param valor - o que sobrou do `switch` depois de todos os casos
 * @returns nunca devolve: a função sempre lança
 * @throws `Error` sempre; chegar aqui significa que um valor fora do tipo escapou (um `as` indevido, ou um dado que
 *   não foi validado) e a mensagem traz o valor que escapou
 */
export function garantirExaustivo(valor: never): never {
	throw new Error(`Caso não tratado: ${String(valor)}`);
}
