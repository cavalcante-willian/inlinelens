import { garantirPresente } from '@/dominio/invariante/garantirPresente';

/**
 * Associa o valor de cada argumento ao número dele no modelo.
 *
 * Os valores vêm na ordem em que os argumentos aparecem no texto, e os números na ordem em que o modelo os escreve; o
 * primeiro valor é do primeiro número, e assim por diante. Um modelo traduzido pode usar os argumentos em outra ordem,
 * e por isso o valor é achado pelo número.
 *
 * @param indices - o número de cada argumento, na ordem em que aparecem no modelo original
 * @param argumentos - o valor de cada argumento, na ordem em que aparecem no texto
 * @returns o valor de cada argumento, pelo número dele
 */
export function associarArgumentos(
	indices: readonly number[],
	argumentos: readonly string[],
): ReadonlyMap<number, string> {
	return new Map(
		indices.map((indice, posicao) => [
			indice,
			garantirPresente(argumentos[posicao], 'o texto casado tem um argumento por argumento do modelo'),
		]),
	);
}
