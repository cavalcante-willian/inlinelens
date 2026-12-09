import assert from 'node:assert/strict';

import { ViewColumn, window } from 'vscode';

import { lerAreaVisivelDoDocumento } from '@/adaptadores/vscode/visibilidade/lerAreaVisivelDoDocumento';

import { abrirDocumentoDoEspaco } from '@teste/integracao/suporte/abrirDocumentoDoEspaco';
import { documentoDoEditor } from '@teste/integracao/suporte/documentoDoEditor';
import { fecharTodosOsEditores } from '@teste/integracao/suporte/fecharTodosOsEditores';

/**
 * Verifica a leitura da área visível contra o editor de verdade: um documento aberto tem área, com linhas válidas e na
 * ordem, e um documento sem editor visível não tem. O que o editor devolve em `visibleRanges` de um arquivo curto
 * depende do tamanho da janela, então só a forma é conferida, e não os números.
 */
describe('AreaVisivelDoEditor', () => {
	afterEach(fecharTodosOsEditores);

	/** Um documento aberto tem área, e a primeira linha não passa da última. */
	it('lê uma área ordenada de um documento visível', async () => {
		const documento = await abrirDocumentoDoEspaco('a.txt');
		await window.showTextDocument(documento);

		const area = lerAreaVisivelDoDocumento(documentoDoEditor(documento.uri));

		assert.ok(area !== undefined, 'o documento aberto tem área visível');
		assert.ok(area.primeiraLinha <= area.ultimaLinha);
	});

	/** Em duas divisões do mesmo documento a leitura continua dando uma área, e não falha por haver dois editores. */
	it('lê uma área de um documento em duas divisões', async () => {
		const documento = await abrirDocumentoDoEspaco('a.txt');
		await window.showTextDocument(documento, ViewColumn.One);
		await window.showTextDocument(documento, { viewColumn: ViewColumn.Beside, preview: false });

		const area = lerAreaVisivelDoDocumento(documentoDoEditor(documento.uri));

		assert.ok(area !== undefined, 'o documento em duas divisões tem área visível');
	});

	/** Um documento que existe mas não está visível não tem área. */
	it('devolve a ausência de área para um documento sem editor visível', async () => {
		const documento = await abrirDocumentoDoEspaco('a.txt');

		assert.equal(lerAreaVisivelDoDocumento(documentoDoEditor(documento.uri)), undefined);
	});
});
