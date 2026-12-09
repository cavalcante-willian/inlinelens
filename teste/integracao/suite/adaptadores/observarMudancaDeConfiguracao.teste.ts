import assert from 'node:assert/strict';

import { observarMudancaDeConfiguracao } from '@/adaptadores/vscode/eventos/observarMudancaDeConfiguracao';
import type { RegistradorDeErro } from '@/aplicacao/portas/log/RegistradorDeErro';

import { gravarConfiguracaoDoUsuario } from '@teste/integracao/suporte/gravarConfiguracaoDoUsuario';
import { pausar } from '@teste/integracao/suporte/pausar';
import { restaurarConfiguracaoDoUsuario } from '@teste/integracao/suporte/restaurarConfiguracaoDoUsuario';

/** Um registrador de erro que descarta o que recebe: os cenários que não esperam falha não a consultam. */
const REGISTRADOR_MUDO: RegistradorDeErro = {
	erro: () => undefined,
};

/**
 * Verifica `observarMudancaDeConfiguracao` contra o editor de verdade: avisa quando uma opção da seção observada
 * muda, não avisa de uma opção de outra seção, para de avisar depois de descartado e registra a falha de quem reage.
 */
describe('observarMudancaDeConfiguracao', () => {
	afterEach(restaurarConfiguracaoDoUsuario);

	/** Gravar uma opção da seção observada chama `aoMudar`. */
	it('avisa quando uma opção da seção observada muda', async () => {
		let chamadas = 0;
		const observador = observarMudancaDeConfiguracao({
			secao: 'caracterizacao',
			aoMudar: () => (chamadas += 1),
			registradorDeErro: REGISTRADOR_MUDO,
		});

		await gravarConfiguracaoDoUsuario('caracterizacao.atraso.atrasoEmMs', 250);
		await pausar(300);
		observador.dispose();

		assert.equal(chamadas, 1);
	});

	/** Gravar uma opção de outra seção não chama `aoMudar`: o editor avisa de toda mudança, e o filtro é daqui. */
	it('não avisa quando muda uma opção de outra seção', async () => {
		let chamadas = 0;
		const observador = observarMudancaDeConfiguracao({
			secao: 'outra-secao',
			aoMudar: () => (chamadas += 1),
			registradorDeErro: REGISTRADOR_MUDO,
		});

		await gravarConfiguracaoDoUsuario('caracterizacao.atraso.atrasoEmMs', 250);
		await pausar(300);
		observador.dispose();

		assert.equal(chamadas, 0);
	});

	/** Depois de descartado, o observador não chama mais `aoMudar`. */
	it('deixa de avisar depois de descartado', async () => {
		let chamadas = 0;
		const observador = observarMudancaDeConfiguracao({
			secao: 'caracterizacao',
			aoMudar: () => (chamadas += 1),
			registradorDeErro: REGISTRADOR_MUDO,
		});
		observador.dispose();

		await gravarConfiguracaoDoUsuario('caracterizacao.atraso.atrasoEmMs', 250);
		await pausar(300);

		assert.equal(chamadas, 0);
	});

	/** Se `aoMudar` lança, a falha vai ao registrador de erro com a causa, e o observador continua ativo. */
	it('registra a falha de quem reage e continua observando', async () => {
		const falhas: unknown[] = [];
		let chamadas = 0;
		const observador = observarMudancaDeConfiguracao({
			secao: 'caracterizacao',
			aoMudar: () => {
				chamadas += 1;
				throw new Error('falha de teste');
			},
			registradorDeErro: { erro: (_mensagem, causa) => falhas.push(causa) },
		});

		await gravarConfiguracaoDoUsuario('caracterizacao.atraso.atrasoEmMs', 250);
		await pausar(300);
		await gravarConfiguracaoDoUsuario('caracterizacao.atraso.atrasoEmMs', 400);
		await pausar(300);
		observador.dispose();

		assert.equal(chamadas, 2);
		assert.equal(falhas.length, 2);
		assert.ok(falhas[0] instanceof Error);
		assert.equal(falhas[0].message, 'falha de teste');
	});
});
