import { readFileSync } from 'node:fs';

import { garantirPresente } from '@/dominio/invariante/garantirPresente';

import { listarArquivosComNome } from './listarArquivosComNome';
import { separarLinhasDoLog } from './separarLinhasDoLog';

/**
 * Lê as linhas que um canal de log escreveu no arquivo dele, dentro da pasta de dados do editor do teste.
 *
 * O editor grava o canal do tipo log num arquivo com o nome do canal, em `logs`, e é o único jeito de ver o que foi
 * escrito: o canal não oferece leitura. A pasta de dados vem do executor, por `PASTA_DE_DADOS`. O nome do canal deve
 * ser único no teste, para o arquivo achado ser o dele.
 *
 * @param nomeDoCanal - o nome com que o canal foi criado
 * @returns as linhas do arquivo, sem a vazia do fim
 * @throws `Error` se o arquivo do canal não existir: o editor ainda não gravou, ou o nome está errado
 */
export function lerLinhasDoLogDoCanal(nomeDoCanal: string): readonly string[] {
	const pastaDeDados = garantirPresente(process.env['PASTA_DE_DADOS'], 'o executor entrega PASTA_DE_DADOS ao teste');
	const arquivo = garantirPresente(
		listarArquivosComNome(pastaDeDados, `${nomeDoCanal}.log`)[0],
		`o arquivo de log do canal ${nomeDoCanal} existe`,
	);

	return separarLinhasDoLog(readFileSync(arquivo, 'utf8'));
}
