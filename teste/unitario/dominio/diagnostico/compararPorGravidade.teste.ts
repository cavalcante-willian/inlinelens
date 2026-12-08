import { describe, expect, it } from 'vitest';

import type { Severidade } from '@/dominio/diagnostico/Severidade';
import { compararPorGravidade } from '@/dominio/diagnostico/compararPorGravidade';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';

/** Verifica a comparação por gravidade: erro antes de aviso, aviso antes de informação e informação antes de dica. */
describe('compararPorGravidade', () => {
	/**
	 * Cada par confirma o sinal: negativo quando o primeiro é mais grave, positivo quando é menos grave, zero
	 * quando têm a mesma gravidade. Só o sinal é verificado, porque o valor exato é detalhe da ordem.
	 */
	it.each<{ a: Severidade; b: Severidade; sinal: -1 | 0 | 1 }>([
		{ a: 'erro', b: 'aviso', sinal: -1 },
		{ a: 'aviso', b: 'informacao', sinal: -1 },
		{ a: 'informacao', b: 'dica', sinal: -1 },
		{ a: 'dica', b: 'erro', sinal: 1 },
		{ a: 'aviso', b: 'aviso', sinal: 0 },
	])('compara $a com $b', ({ a, b, sinal }) => {
		const resultado = compararPorGravidade(
			construirDiagnostico({ severidade: a }),
			construirDiagnostico({ severidade: b }),
		);

		expect(Math.sign(resultado)).toBe(sinal);
	});
});
