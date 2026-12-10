import type { DependenciasDeExcluirProblema } from './DependenciasDeExcluirProblema';
import type { DependenciasDeLocalizarProblemaDoCursor } from './DependenciasDeLocalizarProblemaDoCursor';

/**
 * Do que o caso de uso de excluir o problema da linha precisa: tudo o que excluir um problema precisa, mais o que
 * localiza o problema da linha do cursor.
 *
 * É a lista de dependências, separada do que o caso de uso faz. A composição monta o objeto uma vez por configuração.
 */
export interface DependenciasDeExcluirProblemaDaLinha
	extends DependenciasDeExcluirProblema, DependenciasDeLocalizarProblemaDoCursor {}
