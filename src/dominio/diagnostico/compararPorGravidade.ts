import type { Diagnostico } from './Diagnostico';
import { POSICAO_NA_ORDEM_DE_GRAVIDADE } from './POSICAO_NA_ORDEM_DE_GRAVIDADE';

/**
 * Compara dois diagnósticos pela gravidade, para ordenar do mais grave para o menos grave.
 *
 * @param a - o primeiro diagnóstico
 * @param b - o segundo diagnóstico
 * @returns negativo quando `a` é mais grave, positivo quando `b` é mais grave, zero quando têm a mesma gravidade
 */
export function compararPorGravidade(a: Diagnostico, b: Diagnostico): number {
	return POSICAO_NA_ORDEM_DE_GRAVIDADE[a.severidade] - POSICAO_NA_ORDEM_DE_GRAVIDADE[b.severidade];
}
