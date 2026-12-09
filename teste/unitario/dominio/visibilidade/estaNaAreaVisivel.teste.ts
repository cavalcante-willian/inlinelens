import { describe, expect, it } from 'vitest';

import { estaNaAreaVisivel } from '@/dominio/visibilidade/estaNaAreaVisivel';

import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/** A área visível dos casos: da linha 100 à 120, ambas inclusive. */
const AREA = { primeiraLinha: linhaDe(100), ultimaLinha: linhaDe(120) };

/**
 * Verifica `estaNaAreaVisivel`: as bordas da área valem, a folga as estende, e o que passa da folga fica de fora.
 */
describe('estaNaAreaVisivel', () => {
	/**
	 * Sem folga, a área é exatamente da primeira à última linha visível, e as duas bordas pertencem a ela: a tabela
	 * cobre cada borda, o meio, e uma linha fora de cada lado.
	 */
	it.each<{ linha: number; esperado: boolean }>([
		{ linha: 99, esperado: false },
		{ linha: 100, esperado: true },
		{ linha: 110, esperado: true },
		{ linha: 120, esperado: true },
		{ linha: 121, esperado: false },
	])('sem folga, a linha $linha: dentro = $esperado', ({ linha, esperado }) => {
		expect(estaNaAreaVisivel(linhaDe(linha), AREA, 0)).toBe(esperado);
	});

	/**
	 * A folga alarga a área nos dois lados pelo mesmo tanto: com folga 5, vale da 95 à 125, e a 94 e a 126 já ficam
	 * de fora.
	 */
	it.each<{ linha: number; esperado: boolean }>([
		{ linha: 94, esperado: false },
		{ linha: 95, esperado: true },
		{ linha: 125, esperado: true },
		{ linha: 126, esperado: false },
	])('com folga 5, a linha $linha: dentro = $esperado', ({ linha, esperado }) => {
		expect(estaNaAreaVisivel(linhaDe(linha), AREA, 5)).toBe(esperado);
	});

	/** Perto do começo do documento a folga passa de zero, e a linha 0 continua dentro, sem erro de número negativo. */
	it('aceita a folga maior que o número da primeira linha', () => {
		const noComeco = { primeiraLinha: linhaDe(2), ultimaLinha: linhaDe(10) };

		expect(estaNaAreaVisivel(linhaDe(0), noComeco, 30)).toBe(true);
	});
});
