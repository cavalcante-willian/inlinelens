import type { CatalogoDeTraducao } from '@/dominio/traducao/CatalogoDeTraducao';
import type { CatalogosDeTraducao } from '@/dominio/traducao/CatalogosDeTraducao';

/**
 * Copia os catálogos carregados para o mapa que quem desenha lê, mantendo o mesmo objeto.
 *
 * @param destino - o mapa em uso, que passa a ter o catálogo de cada fonte carregada
 * @param carregados - os catálogos que a carga devolveu, por fonte
 */
export function preencherCatalogos(destino: Map<string, CatalogoDeTraducao>, carregados: CatalogosDeTraducao): void {
	carregados.forEach((catalogo, fonte) => destino.set(fonte, catalogo));
}
