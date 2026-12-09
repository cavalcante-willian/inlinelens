import type { Documento } from './Documento';

/**
 * Diz se um valor desconhecido pode identificar um documento: um texto que não é vazio.
 *
 * @param valor - o valor a examinar, como chegou de fora
 * @returns `true` quando o valor é um `Documento`, o que também o estreita para esse tipo
 */
export function ehDocumentoValido(valor: unknown): valor is Documento {
	return typeof valor === 'string' && valor !== '';
}
