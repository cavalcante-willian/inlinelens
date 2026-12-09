import { describe, expect, it } from 'vitest';

import { normalizarCausaDaFalha } from '@/adaptadores/vscode/log/normalizarCausaDaFalha';

/**
 * Verifica `normalizarCausaDaFalha`: o `Error` segue como está, para o canal escrevê-lo com a pilha, e qualquer outro
 * valor vira texto.
 */
describe('normalizarCausaDaFalha', () => {
	/** Um `Error` volta o mesmo objeto, e não uma cópia nem o texto dele, para a pilha não se perder. */
	it('devolve o próprio Error', () => {
		const causa = new RangeError('fora da faixa');

		expect(normalizarCausaDaFalha(causa)).toBe(causa);
	});

	/** Qualquer outro valor vira o texto dele. */
	it.each<{ causa: unknown; esperado: string }>([
		{ causa: 'recusado', esperado: 'recusado' },
		{ causa: 42, esperado: '42' },
		{ causa: null, esperado: 'null' },
		{ causa: true, esperado: 'true' },
	])('converte a causa $causa em "$esperado"', ({ causa, esperado }) => {
		expect(normalizarCausaDaFalha(causa)).toBe(esperado);
	});
});
