import type { RegistradorDeErro } from '@/aplicacao/portas/log/RegistradorDeErro';
import type { NotificadorDeErro } from '@/aplicacao/portas/notificacao/NotificadorDeErro';

import type { DependenciasDaGravacaoDeExclusao } from './DependenciasDaGravacaoDeExclusao';

/**
 * Do que o caso de uso de excluir um problema precisa: tudo o que a gravação precisa, mais as portas para dar conta
 * da falha ao log e ao usuário.
 *
 * É a lista de dependências, separada do que o caso de uso faz. A composição monta o objeto uma vez.
 */
export interface DependenciasDeExcluirProblema extends DependenciasDaGravacaoDeExclusao {
	/** Onde registrar a falha, só com a variante do erro. */
	readonly registradorDeErro: RegistradorDeErro;
	/** Por onde o usuário é avisado de que a exclusão que pediu não foi feita. */
	readonly notificadorDeErro: NotificadorDeErro;
}
