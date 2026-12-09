import type { TextEditorDecorationType } from 'vscode';

import type { DecoracaoDeLinha } from '@/aplicacao/portas/decoracao/DecoracaoDeLinha';
import type { Severidade } from '@/dominio/diagnostico/Severidade';
import type { Linha } from '@/dominio/valor/Linha';

import type { EditorDeDecoracoes } from './EditorDeDecoracoes';
import { SEVERIDADES_DESENHADAS } from './SEVERIDADES_DESENHADAS';
import { agruparDecoracoesPorSeveridade } from './agruparDecoracoesPorSeveridade';
import { montarOpcoesDoGrupo } from './montarOpcoesDoGrupo';

/**
 * Substitui as decorações de um editor: uma chamada de `setDecorations` por severidade, sempre as quatro.
 *
 * Cada chamada substitui o conjunto inteiro daquele tipo. Uma severidade sem decoração recebe a lista vazia, que limpa
 * o que o tipo mostrava, e é por isso que as quatro são sempre enviadas, e não só as que aparecem. O intervalo de cada
 * linha vem de `criarIntervalo`, que é do editor, e é o que mantém esta função fora do módulo `vscode`.
 *
 * @param editor - o editor onde desenhar
 * @param tipos - o tipo de decoração de cada severidade, de que o chamador é dono
 * @param decoracoes - tudo o que deve ficar desenhado, vazio para limpar
 * @param criarIntervalo - leva o índice de uma linha ao intervalo que o editor entende
 */
export function aplicarDecoracoesNoEditor<I>(
	editor: EditorDeDecoracoes<I>,
	tipos: Readonly<Record<Severidade, TextEditorDecorationType>>,
	decoracoes: readonly DecoracaoDeLinha[],
	criarIntervalo: (linha: Linha) => I,
): void {
	const grupos = agruparDecoracoesPorSeveridade(decoracoes);
	SEVERIDADES_DESENHADAS.forEach(severidade => {
		editor.setDecorations(tipos[severidade], montarOpcoesDoGrupo(grupos[severidade], criarIntervalo));
	});
}
