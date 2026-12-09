import type { Documento } from '@/dominio/valor/Documento';

import type { MemoriaDoLimiteDeMensagens } from './MemoriaDoLimiteDeMensagens';

/**
 * Esquece o que a memória guardava do limite de um documento, quando ele fecha.
 *
 * Sem isso a memória cresceria com cada arquivo aberto na sessão. O documento esquecido conta como abaixo do limite, e
 * o limite atingido num documento reaberto volta a ser avisado.
 *
 * @param memoria - quais documentos já atingiram o limite; a função a atualiza
 * @param documento - o documento que deixou de existir
 */
export function esquecerLimiteDoDocumento(memoria: MemoriaDoLimiteDeMensagens, documento: Documento): void {
	memoria.delete(documento);
}
