import { describe, expect, it } from 'vitest';

import { IDS_DE_COR_DO_TEMA } from '@/adaptadores/vscode/decoracao/IDS_DE_COR_DO_TEMA';
import { SEVERIDADES_DESENHADAS } from '@/adaptadores/vscode/decoracao/SEVERIDADES_DESENHADAS';

/**
 * Verifica `IDS_DE_COR_DO_TEMA` e `SEVERIDADES_DESENHADAS`: toda severidade desenhada tem uma cor de texto própria, e
 * só a `dica` fica sem cor de realce.
 */
describe('IDS_DE_COR_DO_TEMA', () => {
	/** As quatro severidades, da mais grave para a menos grave, e nenhuma a mais. */
	it('desenha as quatro severidades, da mais grave para a menos grave', () => {
		expect(SEVERIDADES_DESENHADAS).toStrictEqual(['erro', 'aviso', 'informacao', 'dica']);
	});

	/** Cada severidade desenhada tem uma entrada, e o conjunto de entradas é exatamente o das severidades. */
	it('tem uma entrada para cada severidade desenhada, e nenhuma a mais', () => {
		expect(Object.keys(IDS_DE_COR_DO_TEMA).toSorted()).toStrictEqual([...SEVERIDADES_DESENHADAS].toSorted());
	});

	/** Cada severidade tem uma cor de texto própria e não vazia: duas iguais confundiriam duas severidades. */
	it('dá a cada severidade uma cor de texto própria e não vazia', () => {
		const textos = SEVERIDADES_DESENHADAS.map(severidade => IDS_DE_COR_DO_TEMA[severidade].texto);

		expect(textos.every(texto => texto !== '')).toBe(true);
		expect(new Set(textos).size).toBe(4);
	});

	/** Só a `dica` fica sem cor de realce da linha, porque o editor não define uma. */
	it('deixa sem cor de realce só a dica', () => {
		const semFundo = SEVERIDADES_DESENHADAS.filter(
			severidade => IDS_DE_COR_DO_TEMA[severidade].fundo === undefined,
		);

		expect(semFundo).toStrictEqual(['dica']);
	});
});
