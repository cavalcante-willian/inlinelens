import { describe, expect, it, vi } from 'vitest';

import { protegerCallbackDoEditor } from '@/adaptadores/vscode/fronteira/protegerCallbackDoEditor';

/**
 * Prepara o cenário: um `aoFalhar` falso, para conferir a causa recebida.
 *
 * @returns o dublê de `aoFalhar`
 */
function preparar(): { readonly aoFalhar: ReturnType<typeof vi.fn<(causa: unknown) => void>> } {
	return { aoFalhar: vi.fn<(causa: unknown) => void>() };
}

/**
 * Espera as microtarefas pendentes, o que inclui a adoção de uma promessa rejeitada devolvida pela operação.
 *
 * @returns uma promessa que se resolve depois de uma volta do laço de eventos
 */
function esperarAsMicrotarefas(): Promise<void> {
	return new Promise(resolver => {
		setTimeout(resolver, 0);
	});
}

/**
 * Verifica `protegerCallbackDoEditor`: a operação roda na hora, com os argumentos, e toda falha dela, síncrona ou
 * assíncrona, chega a `aoFalhar` com a causa original, sem atravessar para o editor.
 */
describe('protegerCallbackDoEditor', () => {
	/** A operação roda no mesmo ciclo da chamada, e não numa microtarefa depois, e recebe os argumentos. */
	it('roda a operação na hora, com os mesmos argumentos', () => {
		const { aoFalhar } = preparar();
		const operacao = vi.fn<(a: number, b: string) => void>();

		protegerCallbackDoEditor(operacao, aoFalhar)(1, 'dois');

		expect(operacao).toHaveBeenCalledExactlyOnceWith(1, 'dois');
		expect(aoFalhar).not.toHaveBeenCalled();
	});

	/** Uma operação que dá certo, síncrona ou assíncrona, não aciona `aoFalhar`. */
	it('não aciona aoFalhar quando a operação dá certo', async () => {
		const { aoFalhar } = preparar();

		protegerCallbackDoEditor(() => undefined, aoFalhar)();
		protegerCallbackDoEditor(() => Promise.resolve(), aoFalhar)();
		await esperarAsMicrotarefas();

		expect(aoFalhar).not.toHaveBeenCalled();
	});

	/** O que a operação lança chega a `aoFalhar` como a própria causa, e a chamada não lança. */
	it('entrega a aoFalhar o que a operação lança, sem lançar', async () => {
		const { aoFalhar } = preparar();
		const causa = new Error('defeito');
		const protegida = protegerCallbackDoEditor(() => {
			throw causa;
		}, aoFalhar);

		expect(() => {
			protegida();
		}).not.toThrow();
		await esperarAsMicrotarefas();

		expect(aoFalhar).toHaveBeenCalledExactlyOnceWith(causa);
	});

	/** A rejeição da promessa que a operação devolve também chega a `aoFalhar`, com a causa original. */
	it('entrega a aoFalhar a rejeição da operação assíncrona', async () => {
		const { aoFalhar } = preparar();
		const causa = new Error('rejeitou');

		protegerCallbackDoEditor(() => Promise.reject(causa), aoFalhar)();
		await esperarAsMicrotarefas();

		expect(aoFalhar).toHaveBeenCalledExactlyOnceWith(causa);
	});
});
