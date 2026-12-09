import { lerLinha } from '@/dominio/valor/lerLinha';
import type { AreaVisivel } from '@/dominio/visibilidade/AreaVisivel';

import type { EditorComAreaVisivel } from './EditorComAreaVisivel';

/**
 * Reúne o que um conjunto de editores mostra numa só área, da menor linha de início à maior linha de fim.
 *
 * Os editores são os de um mesmo documento, e cada um pode mostrar um trecho diferente (numa divisão, por exemplo).
 * A área é o menor trecho contínuo que contém todos eles: quem usa a área só decide se uma linha está perto dela, e
 * um trecho a mais custa pouco, enquanto um a menos deixaria um editor sem mensagem. As linhas passam por `lerLinha`,
 * como toda posição que vem do editor; sem nenhum intervalo, o menor e o maior não são inteiros, `lerLinha` os
 * recusa, e o resultado é a ausência de área, o mesmo de uma linha inválida.
 *
 * @param editores - os editores do documento
 * @returns a área visível, ou `undefined` quando nenhum editor mostra nada ou uma linha não é válida
 */
export function reunirAreaVisivel(editores: readonly EditorComAreaVisivel[]): AreaVisivel | undefined {
	const intervalos = editores.flatMap(editor => editor.visibleRanges);
	const primeiraLinha = lerLinha(Math.min(...intervalos.map(intervalo => intervalo.start.line)));
	const ultimaLinha = lerLinha(Math.max(...intervalos.map(intervalo => intervalo.end.line)));

	return primeiraLinha.tipo === 'sucesso' && ultimaLinha.tipo === 'sucesso'
		? { primeiraLinha: primeiraLinha.valor, ultimaLinha: ultimaLinha.valor }
		: undefined;
}
