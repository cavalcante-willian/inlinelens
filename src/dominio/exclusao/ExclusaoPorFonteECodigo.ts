import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';

import type { RegraDeExclusao } from './RegraDeExclusao';

/**
 * Exclui só os diagnósticos de uma fonte que têm um código determinado.
 *
 * Exclui o diagnóstico cuja fonte **e** código são iguais aos da regra: um diagnóstico sem código nunca é excluído por
 * ela.
 */
export class ExclusaoPorFonteECodigo implements RegraDeExclusao {
	/**
	 * @param fonte - o nome da fonte (`eslint`), comparado exatamente
	 * @param codigo - o código dentro da fonte (`padded-blocks`), comparado exatamente
	 */
	constructor(
		private readonly fonte: string,
		private readonly codigo: string,
	) {}

	/**
	 * Diz se o diagnóstico é da fonte da regra e tem o código dela.
	 *
	 * @param diagnostico - o diagnóstico a avaliar
	 * @returns `true` quando o diagnóstico deve ser escondido
	 */
	exclui(diagnostico: Diagnostico): boolean {
		return diagnostico.fonte === this.fonte && diagnostico.codigo === this.codigo;
	}
}
