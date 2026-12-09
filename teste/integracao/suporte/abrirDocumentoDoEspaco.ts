import { join } from 'node:path';

import { type TextDocument, Uri, workspace } from 'vscode';

import { caminhoDoEspacoDeTrabalho } from './caminhoDoEspacoDeTrabalho';

/**
 * Abre no editor um dos arquivos de exemplo do espaço de trabalho.
 *
 * @param nome - o nome do arquivo em `espaco_de_trabalho`, como `a.txt`
 * @returns o documento aberto
 */
export function abrirDocumentoDoEspaco(nome: string): Promise<TextDocument> {
	return Promise.resolve(workspace.openTextDocument(Uri.file(join(caminhoDoEspacoDeTrabalho(), nome))));
}
