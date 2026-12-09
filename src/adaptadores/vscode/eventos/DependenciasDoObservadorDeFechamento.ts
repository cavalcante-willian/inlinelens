import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';
import type { RegistradorDeErro } from '@/aplicacao/portas/log/RegistradorDeErro';
import type { Documento } from '@/dominio/valor/Documento';

/**
 * Do que o observador de fechamento de documento precisa: o que fazer com o documento fechado e onde registrar o que
 * não está certo.
 *
 * É a lista de dependências, separada do que o observador faz. A composição monta o objeto uma vez.
 */
export interface DependenciasDoObservadorDeFechamento {
	/** O que fazer com o documento fechado, já na forma textual do endereço. */
	readonly aoFechar: (documento: Documento) => void;
	/** Onde registrar o documento descartado, só com a variante do erro. */
	readonly registradorDeAviso: RegistradorDeAviso;
	/** Onde registrar a falha inesperada ao tratar um evento, com a causa original. Evento não notifica o usuário. */
	readonly registradorDeErro: RegistradorDeErro;
}
