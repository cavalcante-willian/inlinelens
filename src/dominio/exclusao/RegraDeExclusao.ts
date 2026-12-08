import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';

/**
 * Uma regra que decide se um diagnóstico não deve ser mostrado.
 *
 * Cada tipo de regra (por fonte, por trecho da mensagem, por expressão regular) é uma implementação própria, em
 * arquivo próprio: uma regra nova entra por um arquivo novo, e quem usa as regras não precisa conhecer nenhuma delas.
 */
export interface RegraDeExclusao {
	/**
	 * Diz se a regra exclui o diagnóstico.
	 *
	 * @param diagnostico - o diagnóstico a avaliar
	 * @returns `true` quando o diagnóstico deve ser escondido
	 */
	exclui(diagnostico: Diagnostico): boolean;
}
