import assert from 'node:assert/strict';

import { window } from 'vscode';

import { criarNotificadorDeAviso } from '@/adaptadores/vscode/notificacao/criarNotificadorDeAviso';
import { criarNotificadorDeErro } from '@/adaptadores/vscode/notificacao/criarNotificadorDeErro';

/**
 * Verifica os notificadores contra a janela de verdade, a mesma que a composição lhes entregará: o `window` do editor
 * satisfaz `JanelaDeAvisos` e `JanelaDeErros` sem conversão. A mensagem mostrada não é observável por um teste (não há
 * leitura das notificações da janela), então o que se prova é que as duas chamadas voltam na hora, sem esperar o
 * usuário dispensar a mensagem: se esperassem, o teste ficaria preso até o tempo limite.
 */
describe('NotificadoresNoEditor', () => {
	/** O aviso volta na hora, com a mensagem ainda na tela. */
	it('volta na hora ao avisar, sem esperar o usuário', () => {
		const notificador = criarNotificadorDeAviso(window);

		assert.doesNotThrow(() => {
			notificador.avisar('Aviso de teste de integração.');
		});
	});

	/** O erro volta na hora, com a mensagem ainda na tela. */
	it('volta na hora ao informar um erro, sem esperar o usuário', () => {
		const notificador = criarNotificadorDeErro(window);

		assert.doesNotThrow(() => {
			notificador.informarErro('Erro de teste de integração.');
		});
	});
});
