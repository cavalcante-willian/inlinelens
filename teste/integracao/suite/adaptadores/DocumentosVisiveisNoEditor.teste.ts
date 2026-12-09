import assert from 'node:assert/strict';

import { window } from 'vscode';

import { listarDocumentosVisiveis } from '@/adaptadores/vscode/visibilidade/listarDocumentosVisiveis';

import { abrirDocumentoDoEspaco } from '@teste/integracao/suporte/abrirDocumentoDoEspaco';
import { documentoDoEditor } from '@teste/integracao/suporte/documentoDoEditor';
import { fecharTodosOsEditores } from '@teste/integracao/suporte/fecharTodosOsEditores';

/** Um registrador de aviso que falha o teste se for chamado: nenhum documento aberto aqui deve ser descartado. */
const REGISTRADOR_QUE_FALHA = {
	aviso: (): never => assert.fail('nenhum documento deveria ser descartado'),
};

/** Verifica `listarDocumentosVisiveis` contra o editor de verdade: lista o documento aberto, e só enquanto visível. */
describe('DocumentosVisiveisNoEditor', () => {
	afterEach(fecharTodosOsEditores);

	/** Um documento aberto num editor visível está na lista, na forma textual do endereço. */
	it('lista o documento aberto num editor visível', async () => {
		const documento = await abrirDocumentoDoEspaco('a.txt');
		await window.showTextDocument(documento);

		assert.deepEqual(listarDocumentosVisiveis(REGISTRADOR_QUE_FALHA), [documentoDoEditor(documento.uri)]);
	});

	/** Um documento que existe mas não está num editor visível não está na lista. */
	it('não lista o documento sem editor visível', async () => {
		await abrirDocumentoDoEspaco('a.txt');

		assert.deepEqual(listarDocumentosVisiveis(REGISTRADOR_QUE_FALHA), []);
	});
});
