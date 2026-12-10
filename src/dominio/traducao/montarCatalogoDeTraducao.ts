import type { CatalogoDeTraducaoIndisponivel } from '@/dominio/erro/CatalogoDeTraducaoIndisponivel';
import type { Resultado } from '@/dominio/resultado/Resultado';

import type { CatalogoDeTraducao } from './CatalogoDeTraducao';
import { compilarCatalogo } from './compilarCatalogo';
import { lerTabelaDeModelos } from './lerTabelaDeModelos';

/**
 * Monta o catálogo de uma fonte e de um idioma a partir das duas tabelas dos arquivos: os modelos originais e os
 * traduzidos, por código.
 *
 * Só os códigos que têm tradução entram no catálogo, e cada um com o modelo original e o traduzido já compilados. Uma
 * tradução de um código que o original não tem é ignorada: não haveria como casá-la. Se qualquer das tabelas não é um
 * objeto de textos, nada é aproveitado: um arquivo que não tem o formato esperado não é confiável pela metade.
 *
 * @param originais - o conteúdo do arquivo dos modelos originais, como o `JSON.parse` o devolveu
 * @param traduzidos - o conteúdo do arquivo dos modelos traduzidos, como o `JSON.parse` o devolveu
 * @returns o catálogo, ou {@link CatalogoDeTraducaoIndisponivel} com o motivo `invalido`
 */
export function montarCatalogoDeTraducao(
	originais: unknown,
	traduzidos: unknown,
): Resultado<CatalogoDeTraducao, CatalogoDeTraducaoIndisponivel> {
	const tabelaDosOriginais = lerTabelaDeModelos(originais);
	const tabelaDosTraduzidos = lerTabelaDeModelos(traduzidos);

	return tabelaDosOriginais === undefined || tabelaDosTraduzidos === undefined
		? { tipo: 'falha', erro: { tipo: 'catalogoDeTraducaoIndisponivel', motivo: 'invalido' } }
		: { tipo: 'sucesso', valor: compilarCatalogo(tabelaDosOriginais, tabelaDosTraduzidos) };
}
