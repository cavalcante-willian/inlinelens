import { describe, expect, it } from 'vitest';

import { ExclusaoPorFonte } from '@/dominio/exclusao/ExclusaoPorFonte';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';

/** Verifica a regra que exclui todo diagnóstico de uma fonte, qualquer que seja o código. */
describe('ExclusaoPorFonte', () => {
	const regra = new ExclusaoPorFonte('eslint');

	/** Exclui todo diagnóstico da fonte, com ou sem código. Não exclui outra fonte nem o diagnóstico sem fonte. */
	it.each<{ fonte?: string; codigo?: string; esperado: boolean }>([
		{ fonte: 'eslint', esperado: true },
		{ fonte: 'eslint', codigo: 'no-unused-vars', esperado: true },
		{ fonte: 'ts', esperado: false },
		{ esperado: false },
	])('exclui a fonte inteira: fonte "$fonte", código "$codigo" → $esperado', ({ esperado, ...campos }) => {
		expect(regra.exclui(construirDiagnostico(campos))).toBe(esperado);
	});
});
