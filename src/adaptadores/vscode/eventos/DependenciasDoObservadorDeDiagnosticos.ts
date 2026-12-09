import type { EstrategiaDeAtraso } from '@/aplicacao/portas/atraso/EstrategiaDeAtraso';
import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';
import type { RegistradorDeErro } from '@/aplicacao/portas/log/RegistradorDeErro';

/**
 * Do que o observador de mudança de diagnósticos precisa: a quem avisar e onde registrar o que não está certo.
 *
 * É a lista de dependências, separada do que o observador faz. A composição monta o objeto uma vez.
 */
export interface DependenciasDoObservadorDeDiagnosticos {
	/** A quem avisar que os diagnósticos de alguns documentos mudaram. */
	readonly estrategia: EstrategiaDeAtraso;
	/** Onde registrar o documento descartado, só com a variante do erro. */
	readonly registradorDeAviso: RegistradorDeAviso;
	/** Onde registrar a falha inesperada ao tratar um evento, com a causa original. Evento não notifica o usuário. */
	readonly registradorDeErro: RegistradorDeErro;
}
