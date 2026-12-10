import { describe, expect, it } from 'vitest';

import { preencherCatalogos } from '@/composicao/preencherCatalogos';
import type { CatalogoDeTraducao } from '@/dominio/traducao/CatalogoDeTraducao';

import { construirCatalogo } from '@teste/fixtures/traducao/construirCatalogo';

/** Verifica `preencherCatalogos`: o catálogo de cada fonte entra no mesmo mapa, sem apagar o que já havia. */
describe('preencherCatalogos', () => {
	/** Cada fonte carregada passa para o mapa de destino, que continua sendo o mesmo objeto. */
	it('copia o catálogo de cada fonte para o mapa de destino', () => {
		const destino = new Map<string, CatalogoDeTraducao>();
		const ts = construirCatalogo([['1', 'A.', 'a.']]);
		const outra = construirCatalogo([['2', 'B.', 'b.']]);

		preencherCatalogos(
			destino,
			new Map([
				['ts', ts],
				['outra', outra],
			]),
		);

		expect([...destino.entries()]).toStrictEqual([
			['ts', ts],
			['outra', outra],
		]);
	});

	/** Um mapa carregado vazio não muda o destino. */
	it('não muda o destino quando nada foi carregado', () => {
		const ts = construirCatalogo([['1', 'A.', 'a.']]);
		const destino = new Map<string, CatalogoDeTraducao>([['ts', ts]]);

		preencherCatalogos(destino, new Map());

		expect([...destino.keys()]).toStrictEqual(['ts']);
	});
});
