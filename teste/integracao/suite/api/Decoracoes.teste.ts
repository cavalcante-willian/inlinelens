import assert from 'node:assert/strict';

import { Range, window } from 'vscode';

import { abrirDocumentoDoEspaco } from '@teste/integracao/suporte/abrirDocumentoDoEspaco';
import { fecharTodosOsEditores } from '@teste/integracao/suporte/fecharTodosOsEditores';

/**
 * Caracteriza as linhas `Decoracoes` do catálogo de `runtime/VSCODE.md`: o editor não oferece leitura das decorações
 * aplicadas, e `setDecorations` com um tipo já liberado não lança erro.
 */
describe('Decoracoes', () => {
	after(fecharTodosOsEditores);

	/** Não existe método de leitura das decorações no editor de texto, então o desenhista só se prova com fake. */
	it('não oferece forma de ler as decorações aplicadas', async () => {
		const editor = await window.showTextDocument(await abrirDocumentoDoEspaco('a.txt'));

		const nomes = Object.getOwnPropertyNames(Object.getPrototypeOf(editor)).concat(
			Object.getOwnPropertyNames(editor),
		);

		assert.deepEqual(
			nomes.filter(nome => /decoration/i.test(nome) && nome !== 'setDecorations'),
			[],
		);
	});

	/** Aplicar uma decoração com um tipo já liberado falha em silêncio, em vez de lançar. */
	it('não lança ao aplicar decoração com um tipo já liberado', async () => {
		const editor = await window.showTextDocument(await abrirDocumentoDoEspaco('a.txt'));
		const tipo = window.createTextEditorDecorationType({ backgroundColor: 'red' });
		tipo.dispose();

		assert.doesNotThrow(() => {
			editor.setDecorations(tipo, [{ range: new Range(0, 0, 0, 1) }]);
		});
	});
});
