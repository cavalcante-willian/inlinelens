import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import { casarExpressaoComMensagem } from '@/dominio/mensagem/casarExpressaoComMensagem';

import type { RegraDeExclusao } from './RegraDeExclusao';

/**
 * Exclui os diagnósticos cuja mensagem casa com uma expressão regular escolhida pelo usuário.
 *
 * A expressão é aplicada como em `casarExpressaoComMensagem`, só ao começo da mensagem.
 */
export class ExclusaoPorExpressao implements RegraDeExclusao {
	/**
	 * @param expressao - a expressão já compilada, sem as opções `g` e `y`
	 */
	constructor(private readonly expressao: RegExp) {}

	/**
	 * Diz se o começo da mensagem do diagnóstico casa com a expressão da regra.
	 *
	 * @param diagnostico - o diagnóstico a avaliar
	 * @returns `true` quando o diagnóstico deve ser escondido
	 */
	exclui(diagnostico: Diagnostico): boolean {
		return casarExpressaoComMensagem(this.expressao, diagnostico.mensagem);
	}
}
