import type { Linha } from '@/dominio/valor/Linha';

import type { AreaVisivel } from './AreaVisivel';

/**
 * Diz se uma linha está na área visível, contando também uma folga de linhas de cada lado.
 *
 * @param linha - a linha que se quer saber
 * @param area - o trecho que o usuário está vendo
 * @param folga - quantas linhas além de cada borda ainda contam como visíveis
 * @returns `true` se a linha está entre a primeira e a última visíveis, ou na folga delas
 */
export function estaNaAreaVisivel(linha: Linha, area: AreaVisivel, folga: number): boolean {
	return linha >= area.primeiraLinha - folga && linha <= area.ultimaLinha + folga;
}
