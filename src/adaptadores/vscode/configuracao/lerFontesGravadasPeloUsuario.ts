import type { WorkspaceConfiguration } from 'vscode';

/**
 * Lê o que o usuário gravou em `exclusao.fontes`, no escopo do usuário, sem a mescla com os outros escopos.
 *
 * É o `globalValue` de `inspect`, e não o valor resolvido: gravar o resolvido copiaria para o usuário o que veio do
 * espaço de trabalho. O valor volta como `unknown`, do jeito que o usuário o deixou. Só `inspect` é usado, então
 * basta um objeto que o tenha, e roda em Node, sem o módulo `vscode`.
 *
 * @param configuracao - a configuração da seção da extensão; só o `inspect` dela é usado
 * @returns o valor do escopo do usuário, ou `undefined` quando nada foi gravado
 */
export function lerFontesGravadasPeloUsuario(configuracao: Pick<WorkspaceConfiguration, 'inspect'>): unknown {
	return configuracao.inspect<unknown>('exclusao.fontes')?.globalValue;
}
