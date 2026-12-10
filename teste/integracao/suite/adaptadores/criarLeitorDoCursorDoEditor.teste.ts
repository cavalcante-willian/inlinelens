import assert from 'node:assert/strict';

import { Selection, window } from 'vscode';

import { criarLeitorDoCursorDoEditor } from '@/adaptadores/vscode/cursor/criarLeitorDoCursorDoEditor';

import { abrirDocumentoDoEspaco } from '@teste/integracao/suporte/abrirDocumentoDoEspaco';
import { documentoDoEditor } from '@teste/integracao/suporte/documentoDoEditor';
import { fecharTodosOsEditores } from '@teste/integracao/suporte/fecharTodosOsEditores';

/**
 * Verifica `criarLeitorDoCursorDoEditor` contra o editor de verdade: lê o documento e a linha do cursor do editor
 * ativo, acompanha o cursor quando ele se move, e a ausência de editor ativo é a ausência de posição.
 */
describe('criarLeitorDoCursorDoEditor', () => {
	afterEach(fecharTodosOsEditores);

	/** Com um documento aberto e o cursor numa linha, a leitura é o documento e essa linha. */
	it('lê o documento e a linha do cursor do editor ativo', async () => {
		const documento = await abrirDocumentoDoEspaco('a.txt');
		const editor = await window.showTextDocument(documento);
		editor.selection = new Selection(2, 1, 2, 1);

		const posicao = criarLeitorDoCursorDoEditor().ler();

		assert.deepEqual(posicao, { documento: documentoDoEditor(documento.uri), linha: 2 });
	});

	/** O leitor não guarda a posição: depois de o cursor se mover, a leitura seguinte é a nova linha. */
	it('lê a posição de agora a cada chamada', async () => {
		const editor = await window.showTextDocument(await abrirDocumentoDoEspaco('a.txt'));
		const leitor = criarLeitorDoCursorDoEditor();
		editor.selection = new Selection(0, 0, 0, 0);
		const primeira = leitor.ler()?.linha;

		editor.selection = new Selection(1, 0, 1, 0);

		assert.equal(primeira, 0);
		assert.equal(leitor.ler()?.linha, 1);
	});

	/** Numa seleção que cobre várias linhas, o cursor é a extremidade ativa, e não o começo. */
	it('usa a extremidade ativa de uma seleção de várias linhas', async () => {
		const editor = await window.showTextDocument(await abrirDocumentoDoEspaco('a.txt'));
		editor.selection = new Selection(0, 0, 2, 0);

		assert.equal(criarLeitorDoCursorDoEditor().ler()?.linha, 2);
	});

	/** Sem nenhum editor de texto aberto, não há cursor. */
	it('devolve a ausência quando não há editor de texto ativo', async () => {
		await fecharTodosOsEditores();

		assert.equal(criarLeitorDoCursorDoEditor().ler(), undefined);
	});
});
