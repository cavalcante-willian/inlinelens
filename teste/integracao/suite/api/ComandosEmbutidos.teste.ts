import assert from 'node:assert/strict';

import { commands } from 'vscode';

/** Os identificadores de comandos embutidos que o produto usa. */
const COMANDOS_USADOS: readonly string[] = [
	'editor.action.quickFix',
	'workbench.actions.view.problems',
	'editor.action.marker.next',
	'editor.action.marker.prev',
	'editor.action.marker.nextInFiles',
	'workbench.action.focusActiveEditorGroup',
	'vscode.open',
	'vscode.diff',
];

/**
 * Caracteriza a linha `ComandosEmbutidos` do catálogo de `runtime/VSCODE.md`: os comandos embutidos usados existem
 * na lista pública. Não há garantia de estabilidade futura, e é por isso que o teste falha se algum sumir.
 */
describe('ComandosEmbutidos', () => {
	/** Cada comando usado está na lista pública de comandos do editor. */
	it('lista todos os comandos embutidos que o produto usa', async () => {
		const existentes = new Set(await commands.getCommands(true));

		const ausentes = COMANDOS_USADOS.filter(comando => !existentes.has(comando));

		assert.deepEqual(ausentes, []);
	});
});
