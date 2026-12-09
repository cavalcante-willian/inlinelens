import assert from 'node:assert/strict';

import { window } from 'vscode';

import { observarMudancaDeEditoresVisiveis } from '@/adaptadores/vscode/eventos/observarMudancaDeEditoresVisiveis';

import { abrirDocumentoDoEspaco } from '@teste/integracao/suporte/abrirDocumentoDoEspaco';
import { aguardarAte } from '@teste/integracao/suporte/aguardarAte';
import { fecharTodosOsEditores } from '@teste/integracao/suporte/fecharTodosOsEditores';
import { pausar } from '@teste/integracao/suporte/pausar';

/**
 * Verifica `observarMudancaDeEditoresVisiveis` contra o editor de verdade: avisa quando um editor aparece e quando
 * desaparece, deixa de avisar depois de descartado, e a falha de quem reage é registrada sem derrubar o observador.
 */
describe('observarMudancaDeEditoresVisiveis', () => {
	afterEach(fecharTodosOsEditores);

	/** Mostrar um documento num editor muda o conjunto de editores visíveis, e fechá-lo também. */
	it('avisa quando um editor aparece e quando desaparece', async () => {
		let avisos = 0;
		const observador = observarMudancaDeEditoresVisiveis({
			aoMudar: () => (avisos += 1),
			registradorDeErro: { erro: () => undefined },
		});

		await window.showTextDocument(await abrirDocumentoDoEspaco('a.txt'));
		const aoAparecer = await aguardarAte(() => avisos >= 1, 3000);
		const depoisDeAparecer = avisos;
		await fecharTodosOsEditores();
		const aoDesaparecer = await aguardarAte(() => avisos > depoisDeAparecer, 3000);
		observador.dispose();

		assert.ok(aoAparecer, 'avisou quando o editor apareceu');
		assert.ok(aoDesaparecer, 'avisou quando o editor desapareceu');
	});

	/** Depois de descartado, mostrar um editor não avisa mais. */
	it('deixa de avisar depois de descartado', async () => {
		let avisos = 0;
		const observador = observarMudancaDeEditoresVisiveis({
			aoMudar: () => (avisos += 1),
			registradorDeErro: { erro: () => undefined },
		});
		observador.dispose();

		await window.showTextDocument(await abrirDocumentoDoEspaco('a.txt'));
		await pausar(500);

		assert.equal(avisos, 0);
	});

	/** Se `aoMudar` lança, a falha vai ao registrador de erro com a causa, e o observador continua ativo. */
	it('registra a falha de quem reage e continua observando', async () => {
		const falhas: unknown[] = [];
		const observador = observarMudancaDeEditoresVisiveis({
			aoMudar: () => {
				throw new Error('falha de teste');
			},
			registradorDeErro: { erro: (_mensagem, causa) => falhas.push(causa) },
		});

		await window.showTextDocument(await abrirDocumentoDoEspaco('a.txt'));
		await aguardarAte(() => falhas.length >= 1, 3000);
		await fecharTodosOsEditores();
		const continuou = await aguardarAte(() => falhas.length >= 2, 3000);
		observador.dispose();

		assert.ok(continuou, 'registrou a falha também da segunda mudança');
		assert.ok(falhas[0] instanceof Error);
		assert.equal(falhas[0].message, 'falha de teste');
	});
});
