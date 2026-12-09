import assert from 'node:assert/strict';

import { Range, TextEditorRevealType, window, workspace } from 'vscode';

import { observarRolagemDoEditor } from '@/adaptadores/vscode/eventos/observarRolagemDoEditor';
import type { Documento } from '@/dominio/valor/Documento';

import { aguardarAte } from '@teste/integracao/suporte/aguardarAte';
import { documentoDoEditor } from '@teste/integracao/suporte/documentoDoEditor';
import { fecharTodosOsEditores } from '@teste/integracao/suporte/fecharTodosOsEditores';
import { pausar } from '@teste/integracao/suporte/pausar';

/** O documento do cenário tem linhas de sobra para que haja o que rolar, qualquer que seja o tamanho da janela. */
const LINHAS_DO_DOCUMENTO = 2000;

/**
 * Abre um documento comprido num editor visível, e entrega o editor e o documento dele.
 *
 * @returns o editor e o documento na forma textual do endereço
 */
async function abrirDocumentoComprido(): Promise<{
	readonly editor: Awaited<ReturnType<typeof window.showTextDocument>>;
	readonly documento: Documento;
}> {
	const aberto = await workspace.openTextDocument({ content: 'linha\n'.repeat(LINHAS_DO_DOCUMENTO) });
	const editor = await window.showTextDocument(aberto);
	await pausar(300);

	return { editor, documento: documentoDoEditor(aberto.uri) };
}

/**
 * Rola o editor para o fim do documento.
 *
 * @param editor - o editor a rolar
 */
function rolarParaOFim(editor: Awaited<ReturnType<typeof window.showTextDocument>>): void {
	const ultima = LINHAS_DO_DOCUMENTO - 1;
	editor.revealRange(new Range(ultima, 0, ultima, 0), TextEditorRevealType.AtTop);
}

/**
 * Verifica `observarRolagemDoEditor` contra o editor de verdade: rolar avisa a estratégia do documento rolado, deixa de
 * avisar depois de descartado, e a falha da estratégia é registrada sem derrubar o observador.
 */
describe('observarRolagemDoEditor', () => {
	afterEach(fecharTodosOsEditores);

	/** Rolar um editor avisa a estratégia, com o documento dele. */
	it('avisa a estratégia com o documento que rolou', async () => {
		const { editor, documento } = await abrirDocumentoComprido();
		const avisados: (readonly Documento[])[] = [];
		const observador = observarRolagemDoEditor({
			estrategia: { aoMudarDiagnosticos: documentos => avisados.push(documentos) },
			registradorDeAviso: { aviso: () => undefined },
			registradorDeErro: { erro: () => undefined },
		});

		rolarParaOFim(editor);
		const avisou = await aguardarAte(() => avisados.length > 0, 3000);
		observador.dispose();

		assert.ok(avisou, 'a rolagem avisou a estratégia');
		assert.deepEqual(avisados[0], [documento]);
	});

	/** Depois de descartado, rolar não avisa mais. */
	it('deixa de avisar depois de descartado', async () => {
		const { editor } = await abrirDocumentoComprido();
		let avisos = 0;
		const observador = observarRolagemDoEditor({
			estrategia: { aoMudarDiagnosticos: () => (avisos += 1) },
			registradorDeAviso: { aviso: () => undefined },
			registradorDeErro: { erro: () => undefined },
		});
		observador.dispose();

		rolarParaOFim(editor);
		await pausar(500);

		assert.equal(avisos, 0);
	});

	/** Se a estratégia lança, a falha vai ao registrador de erro com a causa original. */
	it('registra a falha da estratégia com a causa', async () => {
		const { editor } = await abrirDocumentoComprido();
		const falhas: unknown[] = [];
		const observador = observarRolagemDoEditor({
			estrategia: {
				aoMudarDiagnosticos: () => {
					throw new Error('falha de teste');
				},
			},
			registradorDeAviso: { aviso: () => undefined },
			registradorDeErro: { erro: (_mensagem, causa) => falhas.push(causa) },
		});

		rolarParaOFim(editor);
		await aguardarAte(() => falhas.length > 0, 3000);
		observador.dispose();

		assert.ok(falhas[0] instanceof Error);
		assert.equal(falhas[0].message, 'falha de teste');
	});
});
