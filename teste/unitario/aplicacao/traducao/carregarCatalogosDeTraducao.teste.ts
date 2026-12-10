import { describe, expect, it, vi } from 'vitest';

import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';
import type { RegistradorDeInfo } from '@/aplicacao/portas/log/RegistradorDeInfo';
import type { FonteDeCatalogosDeTraducao } from '@/aplicacao/portas/traducao/FonteDeCatalogosDeTraducao';
import { carregarCatalogosDeTraducao } from '@/aplicacao/traducao/carregarCatalogosDeTraducao';

import { construirCatalogo } from '@teste/fixtures/traducao/construirCatalogo';

/** O catálogo que a fonte falsa entrega, com um modelo. */
const CATALOGO = construirCatalogo([['1005', "'{0}' expected.", "'{0}' esperado."]]);

/**
 * Prepara o caso de uso com uma fonte falsa e os registradores espiões.
 *
 * @param carregar - o que a fonte falsa responde a cada pedido
 * @returns as dependências e as espiãs
 */
function preparar(carregar: FonteDeCatalogosDeTraducao['carregar']): {
	readonly dependencias: Parameters<typeof carregarCatalogosDeTraducao>[0];
	readonly carregarEspia: ReturnType<typeof vi.fn<FonteDeCatalogosDeTraducao['carregar']>>;
	readonly info: ReturnType<typeof vi.fn<RegistradorDeInfo['info']>>;
	readonly aviso: ReturnType<typeof vi.fn<RegistradorDeAviso['aviso']>>;
} {
	const carregarEspia = vi.fn<FonteDeCatalogosDeTraducao['carregar']>(carregar);
	const info = vi.fn<RegistradorDeInfo['info']>();
	const aviso = vi.fn<RegistradorDeAviso['aviso']>();
	return {
		dependencias: {
			fonte: { carregar: carregarEspia },
			registradorDeInfo: { info },
			registradorDeAviso: { aviso },
		},
		carregarEspia,
		info,
		aviso,
	};
}

/** Verifica `carregarCatalogosDeTraducao`: carrega por fonte, registra o resultado e nunca falha. */
describe('carregarCatalogosDeTraducao', () => {
	/** Com o idioma original não há tradução: nada é pedido nem registrado. */
	it('devolve um mapa vazio e não pede nada quando o idioma é original', async () => {
		const { dependencias, carregarEspia, info, aviso } = preparar(() =>
			Promise.resolve({ tipo: 'sucesso', valor: CATALOGO }),
		);

		const catalogos = await carregarCatalogosDeTraducao(dependencias, 'original');

		expect(catalogos.size).toBe(0);
		expect(carregarEspia).not.toHaveBeenCalled();
		expect(info).not.toHaveBeenCalled();
		expect(aviso).not.toHaveBeenCalled();
	});

	/** O catálogo carregado entra no mapa com o nome da fonte, e o log registra a contagem de modelos. */
	it('devolve o catálogo da fonte e registra a carga', async () => {
		const { dependencias, carregarEspia, info } = preparar(() =>
			Promise.resolve({ tipo: 'sucesso', valor: CATALOGO }),
		);

		const catalogos = await carregarCatalogosDeTraducao(dependencias, 'pt-br');

		expect(catalogos.get('ts')).toBe(CATALOGO);
		expect(carregarEspia).toHaveBeenCalledExactlyOnceWith('typescript', 'pt-br');
		expect(info).toHaveBeenCalledExactlyOnceWith('Catálogo de tradução carregado', {
			fonte: 'ts',
			idioma: 'pt-br',
			modelos: 1,
		});
	});

	/** Um catálogo indisponível não derruba nada: fica fora do mapa e o aviso leva só fonte, idioma e motivo. */
	it('deixa a fonte fora do mapa e avisa o motivo quando o catálogo está indisponível', async () => {
		const { dependencias, info, aviso } = preparar(() =>
			Promise.resolve({ tipo: 'falha', erro: { tipo: 'catalogoDeTraducaoIndisponivel', motivo: 'naoLido' } }),
		);

		const catalogos = await carregarCatalogosDeTraducao(dependencias, 'pt-br');

		expect(catalogos.size).toBe(0);
		expect(info).not.toHaveBeenCalled();
		expect(aviso).toHaveBeenCalledExactlyOnceWith('Catálogo de tradução indisponível', {
			fonte: 'ts',
			idioma: 'pt-br',
			motivo: 'naoLido',
		});
	});
});
