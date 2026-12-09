import assert from 'node:assert/strict';

import { window, workspace } from 'vscode';

import { abrirDocumentoDoEspaco } from '@teste/integracao/suporte/abrirDocumentoDoEspaco';
import { abrirDocumentoPeloEditor } from '@teste/integracao/suporte/abrirDocumentoPeloEditor';
import { aguardarAte } from '@teste/integracao/suporte/aguardarAte';
import { fecharTodosOsEditores } from '@teste/integracao/suporte/fecharTodosOsEditores';
import { registrarObservacao } from '@teste/integracao/suporte/registrarObservacao';

/**
 * Caracteriza as linhas `FechamentoDeDocumento` do catálogo de `runtime/VSCODE.md`: quando o editor entrega
 * `onDidCloseTextDocument` depois de os editores de um documento fecharem. O tempo medido é registrado, e só o que
 * decide o comportamento da extensão é afirmado: o documento aberto como o usuário o abre fecha, e o aberto por
 * `workspace.openTextDocument` não fecha dentro do limite.
 */
describe('FechamentoDeDocumento', () => {
	afterEach(fecharTodosOsEditores);

	/** Um documento aberto por `vscode.open` fecha, e o evento chega, depois de o último editor fechar. */
	it('fecha o documento aberto pelo editor quando o último editor fecha', async () => {
		let fechou = false;
		const ouvinte = workspace.onDidCloseTextDocument(() => {
			fechou = true;
		});
		await abrirDocumentoPeloEditor('fechamento.txt');
		const inicio = Date.now();

		await fecharTodosOsEditores();
		const chegou = await aguardarAte(() => fechou, 5000);
		ouvinte.dispose();

		registrarObservacao('FechamentoDeDocumento.viaVscodeOpen.ms', chegou ? Date.now() - inicio : undefined);
		assert.ok(chegou, 'o evento de fechamento chegou');
	});

	/** Um documento aberto por `openTextDocument` não fecha, dentro do limite, quando o último editor fecha. */
	it('não fecha, dentro do limite, o documento aberto por openTextDocument', async () => {
		let fechou = false;
		const ouvinte = workspace.onDidCloseTextDocument(() => {
			fechou = true;
		});
		await window.showTextDocument(await abrirDocumentoDoEspaco('a.txt'));

		await fecharTodosOsEditores();
		const chegou = await aguardarAte(() => fechou, 5000);
		ouvinte.dispose();

		registrarObservacao('FechamentoDeDocumento.viaOpenTextDocument.fechouEm5s', chegou);
		assert.equal(chegou, false);
	});
});
