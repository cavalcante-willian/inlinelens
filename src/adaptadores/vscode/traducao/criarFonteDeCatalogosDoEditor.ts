import type { Uri } from 'vscode';

import type { FonteDeCatalogosDeTraducao } from '@/aplicacao/portas/traducao/FonteDeCatalogosDeTraducao';

import { lerArquivoDoCatalogo } from './lerArquivoDoCatalogo';
import { montarCatalogoDosArquivos } from './montarCatalogoDosArquivos';

/**
 * Cria a fonte que lê os catálogos de tradução dos arquivos do pacote da extensão.
 *
 * Os dois arquivos de um catálogo, os modelos originais e os traduzidos, ficam em `catalogos/<pasta>/` e são lidos em
 * paralelo. Como não tem estado, é uma função que devolve a porta.
 *
 * @param raiz - a pasta da extensão, de onde `catalogos/` é lida
 * @returns a fonte de catálogos
 */
export function criarFonteDeCatalogosDoEditor(raiz: Uri): FonteDeCatalogosDeTraducao {
	return {
		carregar: async (pasta, idioma) => {
			const [originais, traduzidos] = await Promise.all([
				lerArquivoDoCatalogo(raiz, pasta, 'original'),
				lerArquivoDoCatalogo(raiz, pasta, idioma),
			]);

			return montarCatalogoDosArquivos(originais, traduzidos);
		},
	};
}
