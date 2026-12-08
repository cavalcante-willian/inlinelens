import { LIMITE_DE_TEXTO_PARA_EXPRESSAO } from './LIMITE_DE_TEXTO_PARA_EXPRESSAO';

/**
 * Diz se uma expressão regular do usuário casa com o começo de uma mensagem.
 *
 * A expressão só vê os primeiros {@link LIMITE_DE_TEXTO_PARA_EXPRESSAO} unidades da mensagem, para limitar o custo de
 * uma expressão com retrocesso catastrófico. A expressão deve ter sido compilada por `compilarExpressaoDeExclusao`
 * (sem as opções `g` e `y`, que tornam `test` dependente do estado anterior).
 *
 * @param expressao - a expressão já compilada, sem as opções `g` e `y`
 * @param mensagem - a mensagem do diagnóstico
 * @returns `true` quando o começo da mensagem casa com a expressão
 */
export function casarExpressaoComMensagem(expressao: RegExp, mensagem: string): boolean {
	return expressao.test(mensagem.slice(0, LIMITE_DE_TEXTO_PARA_EXPRESSAO));
}
