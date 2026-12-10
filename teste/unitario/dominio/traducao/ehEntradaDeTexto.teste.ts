import { describe, expect, it } from 'vitest';

import { ehEntradaDeTexto } from '@/dominio/traducao/ehEntradaDeTexto';

/** Verifica `ehEntradaDeTexto`: só um valor de texto, mesmo vazio, é aceito. */
describe('ehEntradaDeTexto', () => {
	/** Texto, inclusive o vazio, é aceito. */
	it.each(['texto', ''])('aceita o valor %j', valor => {
		expect(ehEntradaDeTexto(['chave', valor])).toBe(true);
	});

	/** Número, nulo, lista, objeto e `undefined` não são texto. */
	it.each<unknown>([1, null, ['a'], { a: 'b' }, undefined])('recusa o valor %j', valor => {
		expect(ehEntradaDeTexto(['chave', valor])).toBe(false);
	});
});
