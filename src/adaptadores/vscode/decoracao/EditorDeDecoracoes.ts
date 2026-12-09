import type { TextEditorDecorationType } from 'vscode';

import type { OpcaoDeDecoracao } from './OpcaoDeDecoracao';

/**
 * O que a aplicação das decorações usa de um editor de texto: só o `setDecorations`, por estrutura.
 *
 * O `TextEditor` do editor o satisfaz sem conversão, e um objeto comum o satisfaz nos testes, em Node. O tipo do
 * intervalo é um parâmetro, pelo mesmo motivo de `OpcaoDeDecoracao`.
 */
export interface EditorDeDecoracoes<I> {
	/**
	 * Substitui o conjunto de decorações de um tipo, neste editor.
	 *
	 * @param tipo - o tipo de decoração cujo conjunto é substituído
	 * @param opcoes - tudo o que o tipo deve mostrar; vazia, para limpar
	 */
	setDecorations(tipo: TextEditorDecorationType, opcoes: readonly OpcaoDeDecoracao<I>[]): void;
}
