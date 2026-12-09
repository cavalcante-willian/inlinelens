import type { RegistradorDeErro } from '@/aplicacao/portas/log/RegistradorDeErro';

/**
 * Do que o observador de mudança dos editores visíveis precisa: o que fazer quando eles mudam e onde registrar a
 * falha.
 *
 * É a lista de dependências, separada do que o observador faz. A composição monta o objeto uma vez.
 */
export interface DependenciasDoObservadorDeEditoresVisiveis {
	/** O que fazer quando o conjunto de editores visíveis muda; sem argumento, porque quem reage o lê de novo. */
	readonly aoMudar: () => void;
	/** Onde registrar a falha inesperada ao tratar um evento, com a causa original. Evento não notifica o usuário. */
	readonly registradorDeErro: RegistradorDeErro;
}
