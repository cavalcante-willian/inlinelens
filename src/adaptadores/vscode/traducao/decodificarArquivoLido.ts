import type { CatalogoDeTraducaoIndisponivel } from '@/dominio/erro/CatalogoDeTraducaoIndisponivel';
import type { Resultado } from '@/dominio/resultado/Resultado';
import { listarValorDoResultado } from '@/dominio/resultado/listarValorDoResultado';

import { decodificarJson } from './decodificarJson';

/**
 * Lê o JSON de um arquivo que já foi lido, se a leitura deu certo.
 *
 * @param arquivo - o resultado de ler o arquivo
 * @returns o valor do JSON, ou `undefined` quando o arquivo não foi lido ou não é JSON
 */
export function decodificarArquivoLido(arquivo: Resultado<Uint8Array, CatalogoDeTraducaoIndisponivel>): unknown {
	return listarValorDoResultado(arquivo).map(decodificarJson)[0];
}
