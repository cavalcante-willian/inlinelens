import { type TextDocument, workspace } from 'vscode';

import { enderecoDoEspaco } from './enderecoDoEspaco';

/**
 * Abre no editor um dos arquivos de exemplo do espaço de trabalho.
 *
 * @param nome - o nome do arquivo em `espaco_de_trabalho`, como `a.txt`
 * @returns o documento aberto
 */
export function abrirDocumentoDoEspaco(nome: string): Promise<TextDocument> {
	return Promise.resolve(workspace.openTextDocument(enderecoDoEspaco(nome)));
}
