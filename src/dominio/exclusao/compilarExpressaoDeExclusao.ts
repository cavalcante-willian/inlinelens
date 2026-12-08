import type { ExpressaoRegularInvalida } from '@/dominio/erro/ExpressaoRegularInvalida';
import type { Resultado } from '@/dominio/resultado/Resultado';
import { tentar } from '@/dominio/resultado/tentar';

/**
 * Compila o texto de uma regra de exclusão por expressão regular.
 *
 * A expressão é sempre compilada sem diferenciar maiúsculas de minúsculas e com suporte a Unicode, e nunca com as
 * opções `g` ou `y`. É compilada **uma vez**, na leitura da configuração, e nunca por diagnóstico nem por renderização.
 *
 * @param texto - a expressão regular escrita pelo usuário na configuração
 * @returns a expressão compilada, ou {@link ExpressaoRegularInvalida} quando o texto não é uma expressão regular
 *   válida; o chamador deve avisar o usuário e ignorar apenas essa regra, nunca abortar a atualização inteira
 */
export function compilarExpressaoDeExclusao(texto: string): Resultado<RegExp, ExpressaoRegularInvalida> {
	return tentar(
		() => new RegExp(texto, 'iu'),
		SyntaxError,
		() => ({ tipo: 'expressaoRegularInvalida', origem: texto }),
	);
}
