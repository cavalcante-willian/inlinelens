import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';

import type { RegraDeExclusao } from './RegraDeExclusao';

/**
 * Exclui os diagnósticos cuja mensagem contém um trecho de texto, sem diferenciar maiúsculas de minúsculas.
 *
 * É uma comparação de texto, e não uma expressão regular: é a forma preferida de excluir por mensagem, porque não tem
 * o risco de uma expressão regular mal escrita (ver `ExclusaoPorExpressao`). Um trecho vazio casaria com toda mensagem,
 * por isso a leitura da configuração nunca o entrega a esta classe.
 */
export class ExclusaoPorMensagem implements RegraDeExclusao {
	private readonly trechoEmMinusculas: string;

	/**
	 * @param trecho - o texto a procurar na mensagem, não vazio
	 */
	constructor(trecho: string) {
		this.trechoEmMinusculas = trecho.toLowerCase();
	}

	/**
	 * Diz se a mensagem do diagnóstico contém o trecho da regra, sem diferenciar maiúsculas de minúsculas.
	 *
	 * @param diagnostico - o diagnóstico a avaliar
	 * @returns `true` quando o diagnóstico deve ser escondido
	 */
	exclui(diagnostico: Diagnostico): boolean {
		return diagnostico.mensagem.toLowerCase().includes(this.trechoEmMinusculas);
	}
}
