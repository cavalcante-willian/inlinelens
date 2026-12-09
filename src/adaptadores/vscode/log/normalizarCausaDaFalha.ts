/**
 * Leva a causa de uma falha ao que o canal de log escreve: o `Error` como está, e qualquer outro valor em texto.
 *
 * Um `Error` segue como está, porque o canal o escreve com a pilha. Qualquer outro valor vira o texto dele, para a
 * causa nunca se perder.
 *
 * @param causa - o que a falha trouxe
 * @returns o `Error`, ou o valor em texto
 */
export function normalizarCausaDaFalha(causa: unknown): Error | string {
	return causa instanceof Error ? causa : String(causa);
}
