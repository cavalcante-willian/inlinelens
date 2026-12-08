import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';

import type { RegraDeExclusao } from './RegraDeExclusao';

/**
 * Exclui todo diagnóstico de uma fonte, qualquer que seja o código dele.
 *
 * Para excluir só um código da fonte, a regra é `ExclusaoPorFonteECodigo`.
 */
export class ExclusaoPorFonte implements RegraDeExclusao {
	/**
	 * @param fonte - o nome da fonte (`eslint`), comparado exatamente
	 */
	constructor(private readonly fonte: string) {}

	/**
	 * Diz se o diagnóstico é da fonte da regra.
	 *
	 * @param diagnostico - o diagnóstico a avaliar
	 * @returns `true` quando o diagnóstico deve ser escondido
	 */
	exclui(diagnostico: Diagnostico): boolean {
		return diagnostico.fonte === this.fonte;
	}
}
