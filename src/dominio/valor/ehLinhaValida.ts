import type { Linha } from './Linha';

/**
 * Diz se um valor desconhecido pode ser uma linha: um número inteiro maior ou igual a zero.
 *
 * @param valor - o valor a examinar, como chegou de fora
 * @returns `true` quando o valor é uma `Linha`, o que também o estreita para esse tipo
 */
export function ehLinhaValida(valor: unknown): valor is Linha {
	return typeof valor === 'number' && Number.isInteger(valor) && valor >= 0;
}
