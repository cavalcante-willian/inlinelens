import { workspace } from 'vscode';

import type { LeitorDeConfiguracao } from '@/aplicacao/portas/configuracao/LeitorDeConfiguracao';

/**
 * Cria o leitor que lê a configuração da extensão do editor.
 *
 * Lê a subárvore da seção por `get`, que já vem resolvida entre os escopos do editor e com os padrões do manifesto, e
 * a entrega como `unknown`: quem a valida é o domínio, e não o adaptador. Não repassa o objeto de `getConfiguration`,
 * que mistura as opções com os métodos `has`, `get`, `update` e `inspect`. É o único ponto que lê a configuração.
 * Uma seção sem nenhuma opção registrada é lida como `undefined`, e o domínio a trata como configuração mal formada.
 *
 * @param secao - o nome da seção da extensão no editor, como `inlinelens`
 * @returns o leitor, que consulta o editor a cada chamada, para enxergar o que o usuário acabou de mudar
 */
export function criarLeitorDeConfiguracaoDoEditor(secao: string): LeitorDeConfiguracao {
	return {
		ler: () => workspace.getConfiguration().get<unknown>(secao),
	};
}
