import { describe, expect, it, vi } from 'vitest';

import { carregarCatalogosEmSegundoPlano } from '@/composicao/carregarCatalogosEmSegundoPlano';
import type { CatalogoDeTraducao } from '@/dominio/traducao/CatalogoDeTraducao';
import type { CatalogosDeTraducao } from '@/dominio/traducao/CatalogosDeTraducao';

import { construirCatalogo } from '@teste/fixtures/traducao/construirCatalogo';

/** O catálogo que a carga entrega nos casos. */
const CATALOGO = construirCatalogo([['1005', "'{0}' expected.", "'{0}' esperado."]]);

/** Deixa as promessas pendentes terminarem: a carga acontece depois da chamada, em microtarefas. */
const esperarAsPromessas = (): Promise<void> => new Promise(resolver => setTimeout(resolver, 0));

/**
 * Monta um pedido com espiãs e um mapa novo.
 *
 * @param carregar - o que a carga faz
 * @returns o pedido, o mapa e as espiãs
 */
function preparar(carregar: () => Promise<CatalogosDeTraducao>): {
	readonly pedido: Parameters<typeof carregarCatalogosEmSegundoPlano>[0];
	readonly catalogos: Map<string, CatalogoDeTraducao>;
	readonly aoConcluir: ReturnType<typeof vi.fn<() => void>>;
	readonly aoFalhar: ReturnType<typeof vi.fn<(causa: unknown) => void>>;
} {
	const catalogos = new Map<string, CatalogoDeTraducao>();
	const aoConcluir = vi.fn<() => void>();
	const aoFalhar = vi.fn<(causa: unknown) => void>();
	return { pedido: { carregar, catalogos, aoConcluir, aoFalhar }, catalogos, aoConcluir, aoFalhar };
}

/** Verifica `carregarCatalogosEmSegundoPlano`: preenche o mapa, avisa que concluiu e respeita a desmontagem. */
describe('carregarCatalogosEmSegundoPlano', () => {
	/** Quando a carga termina, o catálogo entra no mapa e só então o aviso de conclusão acontece. */
	it('preenche o mapa e avisa que concluiu', async () => {
		const { pedido, catalogos, aoConcluir } = preparar(() => Promise.resolve(new Map([['ts', CATALOGO]])));

		carregarCatalogosEmSegundoPlano(pedido);
		await esperarAsPromessas();

		expect(catalogos.get('ts')).toBe(CATALOGO);
		expect(aoConcluir).toHaveBeenCalledOnce();
	});

	/** Enquanto a carga não termina, nada é preenchido nem avisado: a montagem não espera por ela. */
	it('não preenche nem avisa antes de a carga terminar', async () => {
		const { pedido, catalogos, aoConcluir } = preparar(() => new Promise(() => undefined));

		carregarCatalogosEmSegundoPlano(pedido);
		await esperarAsPromessas();

		expect(catalogos.size).toBe(0);
		expect(aoConcluir).not.toHaveBeenCalled();
	});

	/** Uma carga sem catálogo nenhum, como com o idioma original, ainda pede a primeira atualização. */
	it('avisa que concluiu mesmo quando nenhum catálogo foi carregado', async () => {
		const { pedido, catalogos, aoConcluir } = preparar(() => Promise.resolve(new Map()));

		carregarCatalogosEmSegundoPlano(pedido);
		await esperarAsPromessas();

		expect(catalogos.size).toBe(0);
		expect(aoConcluir).toHaveBeenCalledOnce();
	});

	/** Uma falha inesperada da carga é registrada com a causa, o mapa fica vazio e a primeira atualização acontece. */
	it('registra a falha da carga, deixa o mapa vazio e avisa que concluiu', async () => {
		const causa = new Error('falhou');
		const { pedido, catalogos, aoConcluir, aoFalhar } = preparar(() => Promise.reject(causa));

		carregarCatalogosEmSegundoPlano(pedido);
		await esperarAsPromessas();

		expect(aoFalhar).toHaveBeenCalledExactlyOnceWith(causa);
		expect(catalogos.size).toBe(0);
		expect(aoConcluir).toHaveBeenCalledOnce();
	});

	/** Se o aviso de conclusão falha, a falha é registrada, e não fica sem dono. */
	it('registra a falha de quem é avisado da conclusão', async () => {
		const causa = new Error('a atualização falhou');
		const { pedido, aoConcluir, aoFalhar } = preparar(() => Promise.resolve(new Map()));
		aoConcluir.mockImplementation(() => {
			throw causa;
		});

		carregarCatalogosEmSegundoPlano(pedido);
		await esperarAsPromessas();

		expect(aoFalhar).toHaveBeenCalledExactlyOnceWith(causa);
	});

	/** Descartar antes de a carga terminar desfaz o efeito dela: o mapa não é preenchido e ninguém é avisado. */
	it('não preenche nem avisa depois de descartado', async () => {
		const { pedido, catalogos, aoConcluir } = preparar(() => Promise.resolve(new Map([['ts', CATALOGO]])));

		carregarCatalogosEmSegundoPlano(pedido).dispose();
		await esperarAsPromessas();

		expect(catalogos.size).toBe(0);
		expect(aoConcluir).not.toHaveBeenCalled();
	});
});
