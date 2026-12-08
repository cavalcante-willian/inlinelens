import { ExclusaoPorFonte } from './ExclusaoPorFonte';
import { ExclusaoPorFonteECodigo } from './ExclusaoPorFonteECodigo';
import type { RegraDeExclusao } from './RegraDeExclusao';

/**
 * Cria a regra de exclusão que corresponde ao que o usuário escreveu: a fonte inteira, ou só um código dela.
 *
 * Um código vazio é tratado como ausente, e a regra exclui a fonte inteira.
 *
 * @param fonte - o nome da fonte, já sem espaços nas pontas
 * @param codigo - o código dentro da fonte, já sem espaços nas pontas, ou `undefined` quando o texto não traz código
 * @returns a regra por fonte quando não há código, ou a regra por fonte e código quando há
 */
export function criarExclusaoPorFonte(fonte: string, codigo: string | undefined): RegraDeExclusao {
	return codigo === undefined || codigo === ''
		? new ExclusaoPorFonte(fonte)
		: new ExclusaoPorFonteECodigo(fonte, codigo);
}
