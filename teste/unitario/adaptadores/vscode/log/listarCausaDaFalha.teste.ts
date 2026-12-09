import { describe, expect, it } from 'vitest';

import { listarCausaDaFalha } from '@/adaptadores/vscode/log/listarCausaDaFalha';

/**
 * Verifica `listarCausaDaFalha`: uma lista vazia sem causa, e com um item, normalizado, quando há.
 */
describe('listarCausaDaFalha', () => {
	/** Sem causa, a lista é vazia: é o caso do erro tipado, que não traz uma causa. */
	it('devolve uma lista vazia quando não há causa', () => {
		expect(listarCausaDaFalha(undefined)).toStrictEqual([]);
	});

	/** Um `Error` vira uma lista com o mesmo objeto. */
	it('devolve o Error numa lista de um item', () => {
		const causa = new Error('defeito');

		expect(listarCausaDaFalha(causa)).toStrictEqual([causa]);
		expect(listarCausaDaFalha(causa)[0]).toBe(causa);
	});

	/** Qualquer outro valor vira uma lista com o texto dele, e o zero e o texto vazio contam como causa. */
	it.each<{ causa: unknown; esperado: string }>([
		{ causa: 'recusado', esperado: 'recusado' },
		{ causa: 0, esperado: '0' },
		{ causa: '', esperado: '' },
		{ causa: null, esperado: 'null' },
	])('devolve a causa $causa como o texto "$esperado"', ({ causa, esperado }) => {
		expect(listarCausaDaFalha(causa)).toStrictEqual([esperado]);
	});
});
