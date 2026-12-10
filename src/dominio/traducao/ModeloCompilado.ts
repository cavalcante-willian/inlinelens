/**
 * Um modelo de mensagem pronto para casar com um texto: os trechos fixos do modelo original, a ordem dos argumentos
 * dele e o modelo traduzido.
 *
 * Um modelo é um texto com argumentos numerados entre chaves, como `Type '{0}' is not assignable to type '{1}'.`.
 * `partes` são os trechos fixos que cercam os argumentos, sempre um a mais que `indices`: o modelo
 * `'{0}' expected.` tem as partes `'` e `' expected.` e o índice `0`. O modelo traduzido pode usar os argumentos em
 * outra ordem.
 */
export interface ModeloCompilado {
	/** Os trechos fixos do modelo original, entre os argumentos; o primeiro e o último podem ser vazios. */
	readonly partes: readonly string[];
	/** O número de cada argumento do modelo original, na ordem em que aparecem no texto. */
	readonly indices: readonly number[];
	/** O modelo na língua de destino, com os mesmos argumentos numerados. */
	readonly traduzido: string;
}
