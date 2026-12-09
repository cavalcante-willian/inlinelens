import type { Documento } from '@/dominio/valor/Documento';

import type { EstadoDoAtraso } from './EstadoDoAtraso';
import { cancelarTemporizadorDoAtraso } from './cancelarTemporizadorDoAtraso';
import { entregarDocumentosPendentes } from './entregarDocumentosPendentes';

/**
 * Agenda a entrega dos documentos pendentes, reiniciando a espera.
 *
 * Cada evento recomeça a contagem: a atualização só acontece depois de um intervalo sem eventos novos, e entrega tudo
 * o que se acumulou. Com a espera em `0`, o temporizador dispara no ciclo seguinte, e os eventos que chegam no mesmo
 * instante se fundem numa só atualização.
 *
 * @param estado - o estado do atraso, que a função atualiza
 * @param esperaEmMs - o intervalo, em milissegundos, sem eventos novos antes de atualizar
 * @param aoAtualizar - quem atualiza os documentos
 */
export function reiniciarTemporizadorDoAtraso(
	estado: EstadoDoAtraso,
	esperaEmMs: number,
	aoAtualizar: (documentos: readonly Documento[]) => void,
): void {
	cancelarTemporizadorDoAtraso(estado);
	estado.temporizadores.add(
		setTimeout(() => {
			entregarDocumentosPendentes(estado, aoAtualizar);
		}, esperaEmMs),
	);
}
