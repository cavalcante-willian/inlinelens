import type { CatalogoDeTraducaoIndisponivel } from '@/dominio/erro/CatalogoDeTraducaoIndisponivel';
import type { Resultado } from '@/dominio/resultado/Resultado';
import { listarErroDoResultado } from '@/dominio/resultado/listarErroDoResultado';
import type { CatalogoDeTraducao } from '@/dominio/traducao/CatalogoDeTraducao';
import { montarCatalogoDeTraducao } from '@/dominio/traducao/montarCatalogoDeTraducao';

import { decodificarArquivoLido } from './decodificarArquivoLido';

/** O que se obtém ao ler um arquivo de catálogo: o conteúdo, ou o motivo de ele não ter sido lido. */
type ArquivoLido = Resultado<Uint8Array, CatalogoDeTraducaoIndisponivel>;

/**
 * Monta o catálogo a partir dos dois arquivos lidos, o dos modelos originais e o dos traduzidos.
 *
 * Se um dos arquivos não foi lido, o motivo dele é o resultado, e o do original vem primeiro. Se foram lidos mas o
 * conteúdo não é um catálogo, o motivo é `invalido`.
 *
 * @param originais - o arquivo dos modelos originais
 * @param traduzidos - o arquivo dos modelos traduzidos
 * @returns o catálogo, ou o motivo de ele não servir
 */
export function montarCatalogoDosArquivos(
	originais: ArquivoLido,
	traduzidos: ArquivoLido,
): Resultado<CatalogoDeTraducao, CatalogoDeTraducaoIndisponivel> {
	const [falha] = [originais, traduzidos].flatMap(listarErroDoResultado);

	return falha === undefined
		? montarCatalogoDeTraducao(decodificarArquivoLido(originais), decodificarArquivoLido(traduzidos))
		: { tipo: 'falha', erro: falha };
}
