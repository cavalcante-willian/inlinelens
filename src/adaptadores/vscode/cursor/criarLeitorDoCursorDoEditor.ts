import { window } from 'vscode';

import type { LeitorDoCursor } from '@/aplicacao/portas/editor/LeitorDoCursor';

import { lerPosicaoDoCursor } from './lerPosicaoDoCursor';

/**
 * Cria a implementação de `LeitorDoCursor` sobre o editor de texto ativo.
 *
 * Lê a cada chamada, e não guarda nada: o editor ativo e o cursor mudam o tempo todo. Sem editor de texto ativo, a
 * leitura é a ausência.
 *
 * @returns o leitor do cursor
 */
export function criarLeitorDoCursorDoEditor(): LeitorDoCursor {
	return {
		ler: () => {
			const editor = window.activeTextEditor;

			return editor === undefined ? undefined : lerPosicaoDoCursor(editor);
		},
	};
}
