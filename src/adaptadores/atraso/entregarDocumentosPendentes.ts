import type { Documento } from '@/dominio/valor/Documento';

import type { EstadoDoAtraso } from './EstadoDoAtraso';

/**
 * Entrega os documentos pendentes a quem atualiza e esvazia o estado.
 *
 * Roda quando o temporizador dispara. Esvazia os pendentes e solta o temporizador antes de chamar quem atualiza, de
 * modo que um evento que chegue durante a atualização começa um ciclo novo, e não se perde.
 *
 * @param estado - o estado do atraso, que a função atualiza
 * @param aoAtualizar - quem atualiza os documentos
 */
export function entregarDocumentosPendentes(
	estado: EstadoDoAtraso,
	aoAtualizar: (documentos: readonly Documento[]) => void,
): void {
	const documentos = [...estado.pendentes];
	estado.pendentes.clear();
	estado.temporizadores.clear();
	aoAtualizar(documentos);
}
