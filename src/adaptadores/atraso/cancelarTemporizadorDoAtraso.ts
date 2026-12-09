import type { EstadoDoAtraso } from './EstadoDoAtraso';

/**
 * Cancela o temporizador agendado, se houver.
 *
 * Cancelar **remove** o temporizador, de modo que o callback nunca roda depois: o atraso não confere uma marca de
 * "descartado" ao disparar. Sem temporizador agendado, a função não faz nada.
 *
 * @param estado - o estado do atraso, que a função atualiza
 */
export function cancelarTemporizadorDoAtraso(estado: EstadoDoAtraso): void {
	estado.temporizadores.forEach(temporizador => {
		clearTimeout(temporizador);
	});
	estado.temporizadores.clear();
}
