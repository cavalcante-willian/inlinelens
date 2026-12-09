import type { RegistradorDeInfo } from '@/aplicacao/portas/log/RegistradorDeInfo';
import type { Documento } from '@/dominio/valor/Documento';

import type { MemoriaDoLimiteDeMensagens } from './MemoriaDoLimiteDeMensagens';
import { filtrarAvisoDeLimite } from './filtrarAvisoDeLimite';

/**
 * Registra em `info` que um documento atingiu o limite de mensagens, uma vez, quando isso acontece.
 *
 * O registro leva só a contagem de linhas que ficaram sem texto: o documento e as mensagens dele nunca vão para o log.
 *
 * @param registrador - a porta de log do nível de informação
 * @param memoria - quais documentos já atingiram o limite; deixa passar só a transição para o limite atingido
 * @param documento - o documento que acaba de ser atualizado
 * @param linhasSemTexto - quantas linhas com problema ficaram sem mensagem; zero quando o limite não se aplicou
 */
export function registrarLimiteDeMensagens(
	registrador: RegistradorDeInfo,
	memoria: MemoriaDoLimiteDeMensagens,
	documento: Documento,
	linhasSemTexto: number,
): void {
	filtrarAvisoDeLimite(memoria, documento, linhasSemTexto).forEach(quantidade => {
		registrador.info('Limite de mensagens atingido', { linhasSemTexto: quantidade });
	});
}
