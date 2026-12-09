import { type Uri, commands } from 'vscode';

import { enderecoDoEspaco } from './enderecoDoEspaco';

/**
 * Abre um documento do espaço de trabalho num editor pelo comando `vscode.open`, como o usuário o abriria.
 *
 * Difere de `workspace.openTextDocument`: esse deixa uma referência do código da extensão ao documento, e o editor
 * não o fecha quando o último editor fecha (ver a caracterização `FechamentoDeDocumento`). Os testes que dependem de o
 * documento fechar abrem por aqui.
 *
 * @param nome - o nome do arquivo no espaço de trabalho de teste
 * @returns o endereço do documento aberto
 */
export async function abrirDocumentoPeloEditor(nome: string): Promise<Uri> {
	const endereco = enderecoDoEspaco(nome);
	await commands.executeCommand('vscode.open', endereco);

	return endereco;
}
