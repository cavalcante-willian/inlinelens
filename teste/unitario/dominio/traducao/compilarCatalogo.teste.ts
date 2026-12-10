import { describe, expect, it } from 'vitest';

import { compilarCatalogo } from '@/dominio/traducao/compilarCatalogo';
import { traduzirLinha } from '@/dominio/traducao/traduzirLinha';

/** Verifica `compilarCatalogo`: só entram os códigos que têm o original e a tradução, já compilados. */
describe('compilarCatalogo', () => {
	/** Cada par vira um modelo compilado que traduz pelo código. */
	it('compila cada par de original e tradução', () => {
		const catalogo = compilarCatalogo(
			new Map([['1005', "'{0}' expected."]]),
			new Map([['1005', "'{0}' esperado."]]),
		);

		expect(traduzirLinha(catalogo, '1005', "'}' expected.")).toBe("'}' esperado.");
	});

	/** Código sem tradução fica de fora, e tradução sem original é ignorada. */
	it('inclui só os códigos que têm o original e a tradução', () => {
		const catalogo = compilarCatalogo(
			new Map([
				['1', 'A.'],
				['2', 'B.'],
			]),
			new Map([
				['1', 'a.'],
				['3', 'c.'],
			]),
		);

		expect([...catalogo.keys()]).toStrictEqual(['1']);
	});
});
