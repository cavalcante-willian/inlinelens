import type { Documento } from '@/dominio/valor/Documento';

import type { MemoriaDoLimiteDeMensagens } from './MemoriaDoLimiteDeMensagens';

/**
 * Deixa passar o aviso de limite de mensagens só quando um documento passa a atingi-lo.
 *
 * Registrar o limite a cada atualização inundaria o canal de log, então a função compara com o estado da memória: o
 * aviso passa na transição de abaixo do limite para atingido, e não se repete enquanto ele continuar atingido. Se o
 * documento volta a ficar abaixo do limite e o ultrapassa de novo, o aviso passa outra vez.
 *
 * @param memoria - quais documentos já atingiram o limite; a função a atualiza
 * @param documento - o documento que acaba de ser atualizado
 * @param linhasSemTexto - quantas linhas com problema ficaram sem mensagem; zero quando o limite não se aplicou
 * @returns uma lista com `linhasSemTexto` na transição para o limite atingido, ou vazia nos demais casos
 */
export function filtrarAvisoDeLimite(
	memoria: MemoriaDoLimiteDeMensagens,
	documento: Documento,
	linhasSemTexto: number,
): readonly number[] {
	const atingido = linhasSemTexto > 0;
	const jaAtingido = memoria.get(documento) ?? false;
	memoria.set(documento, atingido);
	return atingido && !jaAtingido ? [linhasSemTexto] : [];
}
