import type { RegistradorDeErro } from '@/aplicacao/portas/log/RegistradorDeErro';

/**
 * Do que o observador de mudança de configuração precisa: qual seção observar, o que fazer quando ela muda e onde
 * registrar a falha.
 *
 * É a lista de dependências, separada do que o observador faz. A composição monta o objeto uma vez.
 */
export interface DependenciasDoObservadorDeConfiguracao {
	/** A seção observada, como no manifesto (`inlinelens`); uma mudança em qualquer opção dela conta. */
	readonly secao: string;
	/** O que fazer quando a seção muda; não recebe argumento, porque quem reage lê a configuração de novo. */
	readonly aoMudar: () => void;
	/** Onde registrar a falha inesperada ao tratar um evento, com a causa original. Evento não notifica o usuário. */
	readonly registradorDeErro: RegistradorDeErro;
}
