import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';
import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';
import type { RegistradorDeErro } from '@/aplicacao/portas/log/RegistradorDeErro';
import type { RegistradorDeInfo } from '@/aplicacao/portas/log/RegistradorDeInfo';

/**
 * Os objetos de um log, sobre o mesmo canal de saída: um registrador por nível e o que libera o canal.
 *
 * Ficam juntos porque os três escrevem no mesmo canal, e separados do descartável porque quem registra não ganha o
 * poder de liberar o canal. O dono (`montarExtensao`) guarda o `descartavel` e entrega cada registrador a quem precisa
 * só do nível dele.
 */
export interface LogCriado {
	/** Registra o que acontece de normal. */
	readonly registradorDeInfo: RegistradorDeInfo;
	/** Registra o que foi contornado. */
	readonly registradorDeAviso: RegistradorDeAviso;
	/** Registra uma falha, com a causa. */
	readonly registradorDeErro: RegistradorDeErro;
	/** Libera o canal de saída, quando o dono é descartado. */
	readonly descartavel: Descartavel;
}
