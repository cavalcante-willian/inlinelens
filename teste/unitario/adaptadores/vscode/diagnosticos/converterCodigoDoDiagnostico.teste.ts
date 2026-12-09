import { describe, expect, it } from 'vitest';

import { converterCodigoDoDiagnostico } from '@/adaptadores/vscode/diagnosticos/converterCodigoDoDiagnostico';

/**
 * Verifica `converterCodigoDoDiagnostico`: os três formatos que a API entrega para o `code` viram texto, e o que não
 * se reconhece vira ausência.
 */
describe('converterCodigoDoDiagnostico', () => {
	/** O `code` pode ser um texto ou um número, e os dois viram texto. */
	it.each<{ codigo: unknown; esperado: string }>([
		{ codigo: 'semi', esperado: 'semi' },
		{ codigo: 2322, esperado: '2322' },
	])('converte o código simples $codigo em "$esperado"', ({ codigo, esperado }) => {
		expect(converterCodigoDoDiagnostico(codigo)).toBe(esperado);
	});

	/** Com um objeto `{ value, target }`, o código é o `value`, texto ou número; o `target` não faz parte dele. */
	it.each<{ codigo: unknown; esperado: string }>([
		{ codigo: { value: 'semi', target: 'https://eslint.org/semi' }, esperado: 'semi' },
		{ codigo: { value: 6133, target: {} }, esperado: '6133' },
		{ codigo: { value: 'sem-alvo' }, esperado: 'sem-alvo' },
	])('converte o código em objeto $codigo em "$esperado"', ({ codigo, esperado }) => {
		expect(converterCodigoDoDiagnostico(codigo)).toBe(esperado);
	});

	/**
	 * Ausente, ou de um formato que a API não promete, o código é considerado ausente. O objeto com `value` aninhado
	 * não é descido: só o texto e o número valem.
	 */
	it.each<{ codigo: unknown }>([
		{ codigo: undefined },
		{ codigo: null },
		{ codigo: true },
		{ codigo: {} },
		{ codigo: { target: 'https://x' } },
		{ codigo: { value: { value: 'fundo' } } },
		{ codigo: ['semi'] },
	])('considera ausente o código $codigo', ({ codigo }) => {
		expect(converterCodigoDoDiagnostico(codigo)).toBeUndefined();
	});
});
