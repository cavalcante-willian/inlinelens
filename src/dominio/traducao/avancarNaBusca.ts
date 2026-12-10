import type { ProgressoDaBusca } from './ProgressoDaBusca';
import { acharProximaParte } from './acharProximaParte';

/**
 * Dá um passo na busca de argumentos: acha o próximo trecho fixo do modelo e captura o argumento que o antecede.
 *
 * Uma busca que já falhou continua falhada: o resultado de um passo sobre `undefined` é `undefined`.
 *
 * @param atual - onde a busca estava, ou `undefined` quando já falhou
 * @param trecho - o próximo trecho fixo do modelo
 * @param texto - o texto a casar
 * @param fim - o limite do texto que os argumentos e os trechos do meio podem ocupar
 * @returns onde a busca fica depois do trecho, ou `undefined` quando o trecho não aparece
 */
export function avancarNaBusca(
	atual: ProgressoDaBusca | undefined,
	trecho: string,
	texto: string,
	fim: number,
): ProgressoDaBusca | undefined {
	const posicao = atual === undefined ? undefined : acharProximaParte(texto, trecho, atual.desde, fim);

	return atual === undefined || posicao === undefined
		? undefined
		: { desde: posicao + trecho.length, argumentos: [...atual.argumentos, texto.slice(atual.desde, posicao)] };
}
