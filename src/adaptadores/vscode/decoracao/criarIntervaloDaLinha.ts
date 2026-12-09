import { Range } from 'vscode';

import type { Linha } from '@/dominio/valor/Linha';

/**
 * Cria o intervalo, vazio, no começo de uma linha, que o editor usa para ancorar a decoração dela.
 *
 * A decoração ocupa a linha inteira por causa do tipo (`isWholeLine`), então o intervalo só precisa estar nela.
 *
 * @param linha - o índice da linha, base zero
 * @returns o intervalo da linha
 */
export function criarIntervaloDaLinha(linha: Linha): Range {
	return new Range(linha, 0, linha, 0);
}
