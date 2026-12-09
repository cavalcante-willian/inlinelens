import { ConfigurationTarget, workspace } from 'vscode';

/**
 * Grava uma opção no escopo do usuário, que num teste é a pasta de dados isolada do executor, e nunca a do editor de
 * quem desenvolve. Passar `undefined` como valor remove a opção, e ela volta ao padrão do manifesto.
 *
 * @param chave - o nome completo da opção, com a seção, como `caracterizacao.atraso.atrasoEmMs`
 * @param valor - o valor a gravar, ou `undefined` para remover
 * @returns uma promessa que se resolve quando o editor gravou, ou é rejeitada se ele recusou
 */
export async function gravarConfiguracaoDoUsuario(chave: string, valor: unknown): Promise<void> {
	await workspace.getConfiguration().update(chave, valor, ConfigurationTarget.Global);
}
