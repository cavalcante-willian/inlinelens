import type { FonteDeDiagnosticos } from '@/aplicacao/portas/diagnosticos/FonteDeDiagnosticos';
import type { LeitorDoCursor } from '@/aplicacao/portas/editor/LeitorDoCursor';
import type { RegraDeExclusao } from '@/dominio/exclusao/RegraDeExclusao';

/**
 * Do que localizar o problema da linha do cursor precisa: onde o cursor está, de onde vêm os diagnósticos do
 * documento e quais regras de exclusão estão vigentes.
 *
 * É a lista de dependências, separada do que a busca faz. A composição monta o objeto uma vez por configuração.
 */
export interface DependenciasDeLocalizarProblemaDoCursor {
	/** Onde o cursor está. */
	readonly leitorDoCursor: LeitorDoCursor;
	/** De onde vêm os diagnósticos do documento do cursor. */
	readonly fonte: FonteDeDiagnosticos;
	/** As regras de exclusão vigentes: um problema já escondido não é o que a linha mostra. */
	readonly regrasDeExclusao: readonly RegraDeExclusao[];
}
