import type { CatalogoDeTraducao } from '@/dominio/traducao/CatalogoDeTraducao';
import { compilarModelo } from '@/dominio/traducao/compilarModelo';

/**
 * Monta um catálogo de tradução a partir de trios simples, para os testes.
 *
 * @param modelos - cada modelo como `[código, modelo original, modelo traduzido]`
 * @returns o catálogo, com os modelos compilados
 */
export function construirCatalogo(modelos: readonly (readonly [string, string, string])[]): CatalogoDeTraducao {
	return new Map(modelos.map(([codigo, original, traduzido]) => [codigo, compilarModelo(original, traduzido)]));
}
