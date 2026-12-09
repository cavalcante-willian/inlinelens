import { describe, expect, it, vi } from 'vitest';

import { juntarDescartaveis } from '@/composicao/juntarDescartaveis';

/** Verifica que o descartável junto libera todos os recursos, na ordem inversa da criação, e só quando é chamado. */
describe('juntarDescartaveis', () => {
	/** Montar não libera nada: só o `dispose` do resultado libera. */
	it('não libera nenhum recurso ao juntar', () => {
		const liberar = vi.fn();

		juntarDescartaveis([{ dispose: liberar }]);

		expect(liberar).not.toHaveBeenCalled();
	});

	/** Quem foi criado depois pode depender de quem foi criado antes, então é liberado antes. */
	it('libera os recursos do último para o primeiro', () => {
		const ordem: string[] = [];

		juntarDescartaveis([
			{ dispose: () => ordem.push('primeiro') },
			{ dispose: () => ordem.push('segundo') },
			{ dispose: () => ordem.push('terceiro') },
		]).dispose();

		expect(ordem).toStrictEqual(['terceiro', 'segundo', 'primeiro']);
	});

	/** A lista recebida não é reordenada: liberar duas vezes dá a mesma ordem nas duas. */
	it('não altera a lista recebida', () => {
		const ordem: string[] = [];
		const junto = juntarDescartaveis([{ dispose: () => ordem.push('a') }, { dispose: () => ordem.push('b') }]);

		junto.dispose();
		junto.dispose();

		expect(ordem).toStrictEqual(['b', 'a', 'b', 'a']);
	});

	/** Sem recursos, liberar é inofensivo. */
	it('libera sem erro quando não há recurso', () => {
		expect(() => {
			juntarDescartaveis([]).dispose();
		}).not.toThrow();
	});
});
