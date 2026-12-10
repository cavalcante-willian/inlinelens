import { describe, expect, it } from 'vitest';

import { reunirEntradasDeTexto } from '@/dominio/traducao/reunirEntradasDeTexto';

/** Verifica `reunirEntradasDeTexto`: o mapa só existe se todas as entradas têm texto. */
describe('reunirEntradasDeTexto', () => {
	/** Entradas todas de texto viram o mapa, na mesma ordem. */
	it('reúne as entradas de texto num mapa', () => {
		expect([
			...(reunirEntradasDeTexto([
				['a', 'x'],
				['b', 'y'],
			]) ?? []),
		]).toStrictEqual([
			['a', 'x'],
			['b', 'y'],
		]);
	});

	/** Sem entradas, o mapa é vazio e válido. */
	it('devolve um mapa vazio quando não há entradas', () => {
		expect(reunirEntradasDeTexto([])?.size).toBe(0);
	});

	/** Uma só entrada sem texto recusa o conjunto inteiro. */
	it('devolve undefined quando alguma entrada não tem texto', () => {
		expect(
			reunirEntradasDeTexto([
				['a', 'x'],
				['b', 2],
			]),
		).toBeUndefined();
	});
});
