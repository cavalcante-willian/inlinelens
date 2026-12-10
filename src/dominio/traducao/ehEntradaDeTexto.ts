/**
 * Diz se uma entrada de um objeto, o par chave e valor, tem um texto como valor.
 *
 * @param entrada - o par chave e valor, como `Object.entries` o devolve
 * @returns `true` quando o valor é um texto
 */
export function ehEntradaDeTexto(entrada: readonly [string, unknown]): entrada is readonly [string, string] {
	return typeof entrada[1] === 'string';
}
