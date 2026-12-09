import { describe, expect, it } from 'vitest';

import type { EditorComAreaVisivel } from '@/adaptadores/vscode/visibilidade/EditorComAreaVisivel';
import { reunirAreaVisivel } from '@/adaptadores/vscode/visibilidade/reunirAreaVisivel';

import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/**
 * Monta um editor falso que mostra os trechos dados.
 *
 * @param trechos - cada trecho como o par `[primeira, ultima]` de linhas
 * @returns o editor falso
 */
function editorQueMostra(...trechos: readonly (readonly [number, number])[]): EditorComAreaVisivel {
	return {
		visibleRanges: trechos.map(([inicio, fim]) => ({ start: { line: inicio }, end: { line: fim } })),
	};
}

/** Verifica que a área visível é o menor trecho contínuo que contém o que os editores mostram. */
describe('reunirAreaVisivel', () => {
	/** Um editor, um trecho: a área é o próprio trecho. */
	it('devolve o trecho de um editor com um só trecho', () => {
		expect(reunirAreaVisivel([editorQueMostra([10, 40])])).toStrictEqual({
			primeiraLinha: linhaDe(10),
			ultimaLinha: linhaDe(40),
		});
	});

	/** Trechos dobrados entre si: a área vai do começo do primeiro ao fim do último, cobrindo o que está dobrado. */
	it('cobre os trechos de um editor com trechos dobrados entre eles', () => {
		expect(reunirAreaVisivel([editorQueMostra([0, 5], [30, 50])])).toStrictEqual({
			primeiraLinha: linhaDe(0),
			ultimaLinha: linhaDe(50),
		});
	});

	/** Numa divisão cada editor mostra um trecho: a área cobre os dois, e a ordem dos editores não importa. */
	it('cobre o que todos os editores do documento mostram, em qualquer ordem', () => {
		const esperado = { primeiraLinha: linhaDe(3), ultimaLinha: linhaDe(90) };

		expect(reunirAreaVisivel([editorQueMostra([60, 90]), editorQueMostra([3, 20])])).toStrictEqual(esperado);
		expect(reunirAreaVisivel([editorQueMostra([3, 20]), editorQueMostra([60, 90])])).toStrictEqual(esperado);
	});

	/** Sem nenhum editor, não há o que mostrar. */
	it('devolve a ausência de área quando não há editor', () => {
		expect(reunirAreaVisivel([])).toBeUndefined();
	});

	/** Um editor sem nenhum trecho visível (ainda sem layout) também não mostra nada. */
	it('devolve a ausência de área quando os editores não têm trecho visível', () => {
		expect(reunirAreaVisivel([editorQueMostra()])).toBeUndefined();
	});

	/** Uma linha que não é válida não vira área: o editor não é obedecido às cegas. */
	it.each([
		{ caso: 'negativa', trecho: [-1, 5] as const },
		{ caso: 'fracionária', trecho: [0, 2.5] as const },
	])('devolve a ausência de área quando uma linha é $caso', ({ trecho }) => {
		expect(reunirAreaVisivel([editorQueMostra(trecho)])).toBeUndefined();
	});
});
