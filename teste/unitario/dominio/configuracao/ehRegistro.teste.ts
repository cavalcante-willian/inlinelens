import { describe, expect, it } from 'vitest';

import { ehRegistro } from '@/dominio/configuracao/ehRegistro';

/** Verifica que só um objeto comum é um registro, e que `null`, listas e valores simples não são. */
describe('ehRegistro', () => {
	/** Um objeto comum é um registro: vazio, com chaves, ou sem protótipo. */
	it.each<{ valor: unknown }>([{ valor: {} }, { valor: { a: 1 } }, { valor: Object.create(null) }])(
		'aceita um objeto',
		({ valor }) => {
			expect(ehRegistro(valor)).toBe(true);
		},
	);

	/**
	 * `null`, `undefined`, listas e valores simples não são registros. `null` e listas têm `typeof` igual a
	 * `object`, e por isso são os casos que mais enganam.
	 */
	it.each<{ valor: unknown }>([
		{ valor: null },
		{ valor: undefined },
		{ valor: [] },
		{ valor: [1, 2] },
		{ valor: 'texto' },
		{ valor: 3 },
		{ valor: true },
	])('recusa o que não é um objeto: $valor', ({ valor }) => {
		expect(ehRegistro(valor)).toBe(false);
	});
});
