import assert from 'node:assert/strict';

import type { Disposable } from 'vscode';

import { NOME_DO_CANAL_DE_LOG } from '@/composicao/NOME_DO_CANAL_DE_LOG';
import { activate } from '@/extensao';

import { enderecoDaRaizDaExtensao } from '@teste/integracao/suporte/enderecoDaRaizDaExtensao';
import { lerLinhasDoLogDoCanal } from '@teste/integracao/suporte/lerLinhasDoLogDoCanal';
import { pausar } from '@teste/integracao/suporte/pausar';

/**
 * Verifica `activate` contra o editor de verdade, chamado como o editor o chama, com um contexto que só tem as
 * `subscriptions`. A ativação pelo pacote empacotado, com o manifesto real, não é provada aqui: este teste roda a
 * extensão mínima, e chama `activate` a partir do código compilado.
 */
describe('AtivacaoDaExtensao', () => {
	/** A ativação registra o que desmonta a extensão no contexto, e a montagem registra a carga da configuração. */
	it('registra um recurso no contexto e monta a extensão', async () => {
		const subscriptions: Disposable[] = [];

		activate({ subscriptions, extensionUri: enderecoDaRaizDaExtensao() });
		await pausar(600);

		assert.equal(subscriptions.length, 1);
		assert.ok(
			lerLinhasDoLogDoCanal(NOME_DO_CANAL_DE_LOG).some(linha => linha.includes('[info] Configuração carregada')),
		);

		subscriptions.forEach(recurso => {
			recurso.dispose();
		});
	});

	/** O recurso que a ativação registrou desmonta a extensão sem lançar, como o editor o libera ao desativar. */
	it('registra um recurso que desmonta sem lançar', async () => {
		const subscriptions: Disposable[] = [];
		activate({ subscriptions, extensionUri: enderecoDaRaizDaExtensao() });
		await pausar(300);

		assert.doesNotThrow(() => {
			subscriptions.forEach(recurso => {
				recurso.dispose();
			});
		});
	});
});
