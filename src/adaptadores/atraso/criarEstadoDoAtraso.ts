import type { EstadoDoAtraso } from './EstadoDoAtraso';

/**
 * Cria o estado de um atraso novo: sem temporizador agendado e sem documento pendente.
 *
 * @returns o estado vazio, que só o atraso que o criou deve usar
 */
export function criarEstadoDoAtraso(): EstadoDoAtraso {
	return { temporizadores: new Set(), pendentes: new Set() };
}
