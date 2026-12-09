import { describe, expect, it, vi } from 'vitest';

import type { JanelaDeAvisos } from '@/adaptadores/vscode/notificacao/JanelaDeAvisos';
import { criarNotificadorDeAviso } from '@/adaptadores/vscode/notificacao/criarNotificadorDeAviso';

/**
 * Prepara o cenário: uma janela falsa, só com o `showWarningMessage`, cuja promessa nunca se resolve, como a do editor
 * enquanto o usuário não dispensa a mensagem.
 *
 * @returns a janela, para entregar à função, e o dublê de `showWarningMessage`, para conferir o que foi mostrado
 */
function preparar(): {
	readonly janela: JanelaDeAvisos;
	readonly showWarningMessage: ReturnType<typeof vi.fn<JanelaDeAvisos['showWarningMessage']>>;
} {
	const showWarningMessage = vi.fn<JanelaDeAvisos['showWarningMessage']>(() => new Promise(() => undefined));

	return { janela: { showWarningMessage }, showWarningMessage };
}

/**
 * Verifica `criarNotificadorDeAviso`: o texto chega à janela como veio, uma vez por aviso, e a chamada não espera a
 * promessa do editor, que só se resolve quando o usuário dispensa a mensagem.
 */
describe('criarNotificadorDeAviso', () => {
	/** O aviso mostra exatamente o texto recebido, sem acrescentar nem alterar nada. */
	it('mostra o texto do aviso como veio', () => {
		const { janela, showWarningMessage } = preparar();

		criarNotificadorDeAviso(janela).avisar('Uma opção foi ignorada.');

		expect(showWarningMessage).toHaveBeenCalledExactlyOnceWith('Uma opção foi ignorada.');
	});

	/** Cada aviso vira uma mensagem, e o notificador não guarda nada entre as chamadas. */
	it('mostra uma mensagem por aviso', () => {
		const { janela, showWarningMessage } = preparar();
		const notificador = criarNotificadorDeAviso(janela);

		notificador.avisar('primeiro');
		notificador.avisar('segundo');

		expect(showWarningMessage.mock.calls).toStrictEqual([['primeiro'], ['segundo']]);
	});

	/** A promessa do editor só se resolve quando o usuário dispensa, e avisar volta e não lança mesmo assim. */
	it('não fica preso na promessa do editor, que nunca se resolve', () => {
		const { janela } = preparar();

		expect(() => {
			criarNotificadorDeAviso(janela).avisar('aviso');
		}).not.toThrow();
	});
});
