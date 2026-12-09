import type { ContextoDeLog } from '@/aplicacao/portas/log/ContextoDeLog';

import { formatarContextoDeLog } from './formatarContextoDeLog';

/**
 * Monta a linha de um registro: a mensagem, seguida dos metadados quando há.
 *
 * @param mensagem - o que aconteceu, sem texto de diagnóstico nem valor bruto do usuário
 * @param contexto - os metadados do registro, só valores primitivos
 * @returns a linha, que é só a mensagem quando não há metadado
 */
export function montarLinhaDeLog(mensagem: string, contexto: ContextoDeLog | undefined): string {
	const metadados = formatarContextoDeLog(contexto);

	return metadados === '' ? mensagem : `${mensagem} ${metadados}`;
}
