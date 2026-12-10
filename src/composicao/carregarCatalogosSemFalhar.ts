import type { CatalogosDeTraducao } from '@/dominio/traducao/CatalogosDeTraducao';

/**
 * Executa a carga dos catálogos e transforma a falha inesperada dela em nenhum catálogo.
 *
 * A falha vai a `aoFalhar`, com a causa, e o resultado é um mapa vazio: a extensão segue com as mensagens no idioma
 * original, em vez de ficar sem a primeira atualização.
 *
 * @param carregar - a carga dos catálogos
 * @param aoFalhar - onde registrar a causa da falha
 * @returns os catálogos carregados, ou um mapa vazio se a carga falhou
 */
export function carregarCatalogosSemFalhar(
	carregar: () => Promise<CatalogosDeTraducao>,
	aoFalhar: (causa: unknown) => void,
): Promise<CatalogosDeTraducao> {
	return carregar().catch((causa: unknown): CatalogosDeTraducao => {
		aoFalhar(causa);
		return new Map();
	});
}
