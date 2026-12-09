import assert from 'node:assert/strict';

import { ViewColumn, commands, window } from 'vscode';

import { abrirDocumentoDoEspaco } from '@teste/integracao/suporte/abrirDocumentoDoEspaco';
import { enderecoDoEspaco } from '@teste/integracao/suporte/enderecoDoEspaco';
import { fecharTodosOsEditores } from '@teste/integracao/suporte/fecharTodosOsEditores';
import { pausar } from '@teste/integracao/suporte/pausar';

/**
 * Caracteriza a linha `ColunaDoEditor` do catálogo de `runtime/VSCODE.md`: `viewColumn` é a primeira coluna num editor
 * normal e é `undefined` nos dois lados de um editor de diferenças. É por isso que a opção de habilitar em visão de
 * diferenças decide se o editor é ignorado.
 */
describe('ColunaDoEditor', () => {
	afterEach(fecharTodosOsEditores);

	/** Num editor normal, a coluna é a primeira. */
	it('devolve a primeira coluna num editor normal', async () => {
		const editor = await window.showTextDocument(await abrirDocumentoDoEspaco('a.txt'));

		assert.equal(editor.viewColumn, ViewColumn.One);
	});

	/** Os dois lados de um editor de diferenças têm `viewColumn` indefinida. */
	it('devolve undefined nos dois lados de um editor de diferenças', async () => {
		await commands.executeCommand('vscode.diff', enderecoDoEspaco('a.txt'), enderecoDoEspaco('b.txt'), 'a e b');
		await pausar(1200);

		const colunas = window.visibleTextEditors.map(editor => editor.viewColumn);

		assert.deepEqual(colunas, [undefined, undefined]);
	});
});
