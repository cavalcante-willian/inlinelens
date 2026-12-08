import type { Registro } from './Registro';

/**
 * Diz se um valor desconhecido é um objeto comum, e não `null`, uma lista ou um valor simples.
 *
 * @param valor - o valor a examinar, como chegou de fora
 * @returns `true` quando o valor é um objeto, o que também o estreita para {@link Registro}
 */
export function ehRegistro(valor: unknown): valor is Registro {
	return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}
