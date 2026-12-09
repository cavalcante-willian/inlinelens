import assert from 'node:assert/strict';

import { env, version } from 'vscode';

import { registrarObservacao } from '@teste/integracao/suporte/registrarObservacao';

/**
 * Confere em que editor o teste está rodando. Não caracteriza a API: garante que o executor subiu a versão que
 * prometeu, para um resultado de "passou na 1.142.0" não vir de outra versão.
 */
describe('AmbienteDoEditor', () => {
	/**
	 * Quando o executor pediu uma versão exata, o editor que subiu é essa. Para `stable` o executor não define
	 * `VERSAO_PEDIDA`, e a comparação é com a própria versão, que sempre passa.
	 */
	it('roda na versão que o executor pediu', () => {
		assert.equal(version, process.env['VERSAO_PEDIDA'] ?? version);
	});

	/** Registra onde o teste rodou, para a saída de cada versão dizer de que editor veio. */
	it('registra a versão, o aplicativo e o tipo de interface', () => {
		registrarObservacao('AmbienteDoEditor', { versao: version, aplicativo: env.appName, uiKind: env.uiKind });

		assert.ok(version.length > 0);
	});
});
