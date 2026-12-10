import type { ProgressoDaBusca } from './ProgressoDaBusca';
import { avancarNaBusca } from './avancarNaBusca';

/**
 * Percorre os trechos fixos do meio de um modelo, um a um, capturando o argumento que antecede cada trecho.
 *
 * Uma busca que falha num trecho falha para os seguintes: o resultado é a ausência.
 *
 * @param trechos - os trechos fixos do meio do modelo, na ordem
 * @param texto - o texto a casar
 * @param inicio - a posição do texto em que o primeiro argumento começa
 * @param fim - o limite do texto que os argumentos e os trechos do meio podem ocupar
 * @returns onde a busca fica depois do último trecho, ou `undefined` quando algum trecho não aparece
 */
export function percorrerTrechosDoModelo(
	trechos: readonly string[],
	texto: string,
	inicio: number,
	fim: number,
): ProgressoDaBusca | undefined {
	return trechos.reduce<ProgressoDaBusca | undefined>((atual, trecho) => avancarNaBusca(atual, trecho, texto, fim), {
		desde: inicio,
		argumentos: [],
	});
}
