import type { EstadoDoAtraso } from './EstadoDoAtraso';
import { cancelarTemporizadorDoAtraso } from './cancelarTemporizadorDoAtraso';

/**
 * Descarta o atraso: cancela o temporizador e esquece os documentos pendentes.
 *
 * Depois disso, nenhuma atualização agendada roda, e a fila está vazia.
 *
 * @param estado - o estado do atraso, que a função atualiza
 */
export function descartarAtraso(estado: EstadoDoAtraso): void {
	cancelarTemporizadorDoAtraso(estado);
	estado.pendentes.clear();
}
