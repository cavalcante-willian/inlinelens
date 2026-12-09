import type { Documento } from '@/dominio/valor/Documento';

import type { EstadoDoAtraso } from './EstadoDoAtraso';

/**
 * Acrescenta aos pendentes os documentos cujos diagnósticos mudaram.
 *
 * Os eventos que chegam no mesmo instante se fundem numa só atualização: um documento que aparece em vários eventos
 * fica uma vez só na lista de pendentes.
 *
 * @param estado - o estado do atraso, que a função atualiza
 * @param documentos - os documentos do evento
 */
export function acumularDocumentosPendentes(estado: EstadoDoAtraso, documentos: readonly Documento[]): void {
	documentos.forEach(documento => {
		estado.pendentes.add(documento);
	});
}
