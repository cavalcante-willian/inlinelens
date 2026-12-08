import { describe, expect, it } from 'vitest';

import { ExclusaoPorFonteECodigo } from '@/dominio/exclusao/ExclusaoPorFonteECodigo';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';

/** Verifica a regra que exclui só um código de uma fonte, e nunca um diagnóstico sem código. */
describe('ExclusaoPorFonteECodigo', () => {
	const regra = new ExclusaoPorFonteECodigo('eslint', 'padded-blocks');

	/**
	 * Exclui só o diagnóstico com a fonte e o código da regra. Fica o de outro código, o de outra fonte e o que
	 * não tem código.
	 */
	it.each<{ fonte?: string; codigo?: string; esperado: boolean }>([
		{ fonte: 'eslint', codigo: 'padded-blocks', esperado: true },
		{ fonte: 'eslint', codigo: 'semi', esperado: false },
		{ fonte: 'eslint', esperado: false },
		{ fonte: 'ts', codigo: 'padded-blocks', esperado: false },
		{ codigo: 'padded-blocks', esperado: false },
	])('exclui só o código da fonte: fonte "$fonte", código "$codigo" → $esperado', ({ esperado, ...campos }) => {
		expect(regra.exclui(construirDiagnostico(campos))).toBe(esperado);
	});
});
