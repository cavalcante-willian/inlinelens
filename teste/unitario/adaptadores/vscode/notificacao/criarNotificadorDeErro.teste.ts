import { describe, expect, it, vi } from 'vitest';

import type { JanelaDeErros } from '@/adaptadores/vscode/notificacao/JanelaDeErros';
import { criarNotificadorDeErro } from '@/adaptadores/vscode/notificacao/criarNotificadorDeErro';

/**
 * Prepara o cenário: uma janela falsa, só com o `showErrorMessage`, cuja promessa nunca se resolve, como a do editor
 * enquanto o usuário não dispensa a mensagem.
 *
 * @returns a janela, para entregar à função, e o dublê de `showErrorMessage`, para conferir o que foi mostrado
 */
function preparar(): {
	readonly janela: JanelaDeErros;
	readonly showErrorMessage: ReturnType<typeof vi.fn<JanelaDeErros['showErrorMessage']>>;
} {
	const showErrorMessage = vi.fn<JanelaDeErros['showErrorMessage']>(() => new Promise(() => undefined));

	return { janela: { showErrorMessage }, showErrorMessage };
}

/**
 * Verifica `criarNotificadorDeErro`: o texto chega à janela como veio, uma vez por erro, e a chamada não espera a
 * promessa do editor, que só se resolve quando o usuário dispensa a mensagem.
 */
describe('criarNotificadorDeErro', () => {
	/** O erro mostra exatamente o texto recebido, sem acrescentar nem alterar nada. */
	it('mostra o texto do erro como veio', () => {
		const { janela, showErrorMessage } = preparar();

		criarNotificadorDeErro(janela).informarErro('A exclusão não foi feita.');

		expect(showErrorMessage).toHaveBeenCalledExactlyOnceWith('A exclusão não foi feita.');
	});

	/** Cada erro vira uma mensagem, e o notificador não guarda nada entre as chamadas. */
	it('mostra uma mensagem por erro', () => {
		const { janela, showErrorMessage } = preparar();
		const notificador = criarNotificadorDeErro(janela);

		notificador.informarErro('primeiro');
		notificador.informarErro('segundo');

		expect(showErrorMessage.mock.calls).toStrictEqual([['primeiro'], ['segundo']]);
	});

	/** A promessa do editor só se resolve quando o usuário dispensa, e informar volta e não lança mesmo assim. */
	it('não fica preso na promessa do editor, que nunca se resolve', () => {
		const { janela } = preparar();

		expect(() => {
			criarNotificadorDeErro(janela).informarErro('erro');
		}).not.toThrow();
	});
});
