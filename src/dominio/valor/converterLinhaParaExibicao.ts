import type { Linha } from './Linha';

/**
 * Converte uma linha (base zero) no número mostrado ao usuário (base um).
 *
 * É o único ponto do código autorizado a somar 1 a uma linha. O resultado é um `number` comum e não pode voltar a ser
 * usado como `Linha`.
 *
 * @param linha - a linha, como o editor a numera
 * @returns o número da linha como a pessoa a lê: a primeira linha é `1`
 */
export function converterLinhaParaExibicao(linha: Linha): number {
	return linha + 1;
}
