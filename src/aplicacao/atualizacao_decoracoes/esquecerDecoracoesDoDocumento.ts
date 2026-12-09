import type { Documento } from '@/dominio/valor/Documento';

import type { MemoriaDeDecoracoes } from './MemoriaDeDecoracoes';

/**
 * Esquece o que a memória guardava de um documento, quando ele fecha.
 *
 * Sem isso a memória cresceria com cada arquivo aberto na sessão. O documento esquecido conta como vazio, e uma lista
 * igual à antiga volta a passar pelo filtro, como num editor novo.
 *
 * @param memoria - o que cada documento já recebeu; a função a atualiza
 * @param documento - o documento que deixou de existir
 */
export function esquecerDecoracoesDoDocumento(memoria: MemoriaDeDecoracoes, documento: Documento): void {
	memoria.delete(documento);
}
