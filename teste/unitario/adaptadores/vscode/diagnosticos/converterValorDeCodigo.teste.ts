import { describe, expect, it } from 'vitest';

import { converterValorDeCodigo } from '@/adaptadores/vscode/diagnosticos/converterValorDeCodigo';

/** Verifica `converterValorDeCodigo`: só texto e número viram texto, e o resto é ausência. */
describe('converterValorDeCodigo', () => {
	/** O texto fica como está, e o número vira o texto dele; é o que a API entrega como código simples. */
	it.each<{ valor: unknown; esperado: string }>([
		{ valor: 'no-unused-vars', esperado: 'no-unused-vars' },
		{ valor: '', esperado: '' },
		{ valor: 2322, esperado: '2322' },
		{ valor: 0, esperado: '0' },
	])('converte $valor em "$esperado"', ({ valor, esperado }) => {
		expect(converterValorDeCodigo(valor)).toBe(esperado);
	});

	/** O que não é texto nem número não é um código reconhecível, e vira ausência. */
	it.each<{ valor: unknown }>([
		{ valor: undefined },
		{ valor: null },
		{ valor: true },
		{ valor: {} },
		{ valor: [1] },
	])('converte $valor em ausência', ({ valor }) => {
		expect(converterValorDeCodigo(valor)).toBeUndefined();
	});
});
