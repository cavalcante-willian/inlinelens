import { commands } from 'vscode';

/**
 * Fecha todos os editores abertos, para o cenário seguinte começar de um editor limpo.
 *
 * @returns uma promessa que se resolve quando o editor terminou de fechar
 */
export async function fecharTodosOsEditores(): Promise<void> {
	await commands.executeCommand('workbench.action.closeAllEditors');
}
