import { join } from 'node:path';

import { Uri } from 'vscode';

import { caminhoDoEspacoDeTrabalho } from './caminhoDoEspacoDeTrabalho';

/**
 * Devolve o endereço de um dos arquivos de exemplo do espaço de trabalho.
 *
 * @param nome - o nome do arquivo em `espaco_de_trabalho`, como `a.txt`
 * @returns o `Uri` do arquivo
 */
export function enderecoDoEspaco(nome: string): Uri {
	return Uri.file(join(caminhoDoEspacoDeTrabalho(), nome));
}
