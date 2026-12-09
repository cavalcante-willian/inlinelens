import assert from 'node:assert/strict';

import { observarFechamentoDeDocumento } from '@/adaptadores/vscode/eventos/observarFechamentoDeDocumento';
import type { Documento } from '@/dominio/valor/Documento';

import { abrirDocumentoPeloEditor } from '@teste/integracao/suporte/abrirDocumentoPeloEditor';
import { aguardarAte } from '@teste/integracao/suporte/aguardarAte';
import { documentoDoEditor } from '@teste/integracao/suporte/documentoDoEditor';
import { fecharTodosOsEditores } from '@teste/integracao/suporte/fecharTodosOsEditores';
import { pausar } from '@teste/integracao/suporte/pausar';

/** Quanto esperar o editor fechar o documento depois de o último editor dele fechar: o editor não diz quando. */
const LIMITE_DO_FECHAMENTO_EM_MS = 5000;

/**
 * Verifica `observarFechamentoDeDocumento` contra o editor de verdade: entrega o documento fechado na forma textual
 * do endereço, deixa de entregar depois de descartado, e a falha de quem reage é registrada. Os documentos são abertos
 * por `vscode.open`, porque um aberto por `workspace.openTextDocument` não fecha quando os editores fecham.
 */
describe('observarFechamentoDeDocumento', () => {
	afterEach(fecharTodosOsEditores);

	/** Fechar o último editor de um documento fecha o documento, e o observador o entrega. */
	it('entrega o documento fechado', async () => {
		const endereco = await abrirDocumentoPeloEditor('fechamento.txt');
		const fechados: Documento[] = [];
		const observador = observarFechamentoDeDocumento({
			aoFechar: documento => fechados.push(documento),
			registradorDeAviso: { aviso: () => undefined },
			registradorDeErro: { erro: () => undefined },
		});

		await fecharTodosOsEditores();
		const fechou = await aguardarAte(() => fechados.length > 0, LIMITE_DO_FECHAMENTO_EM_MS);
		observador.dispose();

		assert.ok(fechou, 'o editor fechou o documento');
		assert.deepEqual(fechados, [documentoDoEditor(endereco)]);
	});

	/** Depois de descartado, fechar um documento não é entregue. */
	it('deixa de entregar depois de descartado', async () => {
		await abrirDocumentoPeloEditor('fechamento.txt');
		let entregas = 0;
		const observador = observarFechamentoDeDocumento({
			aoFechar: () => (entregas += 1),
			registradorDeAviso: { aviso: () => undefined },
			registradorDeErro: { erro: () => undefined },
		});
		observador.dispose();

		await fecharTodosOsEditores();
		await pausar(1000);

		assert.equal(entregas, 0);
	});

	/** Se `aoFechar` lança, a falha vai ao registrador de erro com a causa original. */
	it('registra a falha de quem reage com a causa', async () => {
		await abrirDocumentoPeloEditor('fechamento.txt');
		const falhas: unknown[] = [];
		const observador = observarFechamentoDeDocumento({
			aoFechar: () => {
				throw new Error('falha de teste');
			},
			registradorDeAviso: { aviso: () => undefined },
			registradorDeErro: { erro: (_mensagem, causa) => falhas.push(causa) },
		});

		await fecharTodosOsEditores();
		await aguardarAte(() => falhas.length > 0, LIMITE_DO_FECHAMENTO_EM_MS);
		observador.dispose();

		assert.ok(falhas[0] instanceof Error);
		assert.equal(falhas[0].message, 'falha de teste');
	});
});
