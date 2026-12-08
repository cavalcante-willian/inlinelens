import { describe, expect, it } from 'vitest';

import { ehLinhaValida } from '@/dominio/valor/ehLinhaValida';

/** Verifica o que é uma linha válida: um inteiro maior ou igual a zero, e nada além disso. */
describe('ehLinhaValida', () => {
	/** Aceita qualquer inteiro maior ou igual a zero, inclusive o maior inteiro seguro. */
	it.each<{ valor: unknown }>([{ valor: 0 }, { valor: 1 }, { valor: 41 }, { valor: Number.MAX_SAFE_INTEGER }])(
		'aceita um inteiro maior ou igual a zero: $valor',
		({ valor }) => {
			expect(ehLinhaValida(valor)).toBe(true);
		},
	);

	/**
	 * Recusa negativo, decimal, `NaN`, infinito, texto, `null`, `undefined` e objeto: só um número inteiro, que a
	 * API do editor pode devolver, vale como linha.
	 */
	it.each<{ valor: unknown }>([
		{ valor: -1 },
		{ valor: 1.5 },
		{ valor: Number.NaN },
		{ valor: Number.POSITIVE_INFINITY },
		{ valor: '3' },
		{ valor: null },
		{ valor: undefined },
		{ valor: {} },
	])('recusa o que não é um inteiro maior ou igual a zero: $valor', ({ valor }) => {
		expect(ehLinhaValida(valor)).toBe(false);
	});
});
