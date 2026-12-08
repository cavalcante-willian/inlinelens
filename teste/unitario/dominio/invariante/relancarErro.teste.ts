import { describe, expect, it } from 'vitest';

import { relancarErro } from '@/dominio/invariante/relancarErro';

/** Verifica que o erro é lançado como recebido, sem embrulhar, inclusive o que não é uma instância de `Error`. */
describe('relancarErro', () => {
	/**
	 * Lança o mesmo objeto de erro recebido, sem embrulhar nem copiar, para o tipo e a pilha originais chegarem a
	 * quem trata.
	 */
	it('lança o próprio erro recebido, sem embrulhar', () => {
		const erro = new TypeError('original');

		expect(() => relancarErro(erro)).toThrow(erro);
	});

	/**
	 * Lança também um valor que não é instância de `Error` (um texto solto), porque o que se captura num `catch` é
	 * `unknown`.
	 */
	it('lança também o que não é uma instância de Error', () => {
		expect(() => relancarErro('texto solto')).toThrow('texto solto');
	});
});
