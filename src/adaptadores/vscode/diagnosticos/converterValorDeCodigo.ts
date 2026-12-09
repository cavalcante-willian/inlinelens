/**
 * Converte em texto o valor de um código de diagnóstico: o texto fica como está, e o número vira o seu texto.
 *
 * @param valor - o valor como a API o entregou, que é um texto ou um número
 * @returns o texto, ou `undefined` quando o valor não é um texto nem um número
 */
export function converterValorDeCodigo(valor: unknown): string | undefined {
	return typeof valor === 'string' || typeof valor === 'number' ? String(valor) : undefined;
}
