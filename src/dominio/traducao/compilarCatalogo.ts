import type { CatalogoDeTraducao } from './CatalogoDeTraducao';
import { compilarModelo } from './compilarModelo';

/**
 * Cruza a tabela dos modelos originais com a dos traduzidos e compila cada par.
 *
 * Só os códigos que têm tradução entram. Uma tradução de um código que o original não tem é ignorada: não haveria como
 * casá-la com uma mensagem.
 *
 * @param originais - os modelos originais, por código
 * @param traduzidos - os modelos traduzidos, por código
 * @returns o catálogo, com o modelo original e o traduzido já compilados, por código
 */
export function compilarCatalogo(
	originais: ReadonlyMap<string, string>,
	traduzidos: ReadonlyMap<string, string>,
): CatalogoDeTraducao {
	return new Map(
		[...traduzidos].flatMap(([codigo, traduzido]) => {
			const original = originais.get(codigo);

			return original === undefined ? [] : [[codigo, compilarModelo(original, traduzido)]];
		}),
	);
}
