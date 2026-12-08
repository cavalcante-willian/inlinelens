import type { ExpressaoRegularInvalida } from '@/dominio/erro/ExpressaoRegularInvalida';
import type { Resultado } from '@/dominio/resultado/Resultado';

import { ExclusaoPorExpressao } from './ExclusaoPorExpressao';
import { compilarExpressaoDeExclusao } from './compilarExpressaoDeExclusao';

/**
 * Lê o texto de uma exclusão por expressão regular, compilando-o uma única vez.
 *
 * @param texto - a expressão exatamente como o usuário a escreveu
 * @returns a regra, ou {@link ExpressaoRegularInvalida} quando o texto não compila; o chamador deve avisar o usuário
 *   e ignorar só essa regra
 */
export function lerExclusaoPorExpressao(texto: string): Resultado<ExclusaoPorExpressao, ExpressaoRegularInvalida> {
	const compilacao = compilarExpressaoDeExclusao(texto);
	return compilacao.tipo === 'sucesso'
		? { tipo: 'sucesso', valor: new ExclusaoPorExpressao(compilacao.valor) }
		: compilacao;
}
