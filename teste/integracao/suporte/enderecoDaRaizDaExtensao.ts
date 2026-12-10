import { resolve } from 'node:path';

import { Uri } from 'vscode';

import { caminhoDoEspacoDeTrabalho } from './caminhoDoEspacoDeTrabalho';

/**
 * Devolve o endereço da pasta da extensão, que é onde `catalogos/` fica.
 *
 * O executor entrega só o espaço de trabalho, `teste/integracao/espaco_de_trabalho`, e a raiz do projeto está três
 * níveis acima dele.
 *
 * @returns o `Uri` da raiz do projeto
 */
export function enderecoDaRaizDaExtensao(): Uri {
	return Uri.file(resolve(caminhoDoEspacoDeTrabalho(), '..', '..', '..'));
}
