import { ehRegistro } from '@/dominio/configuracao/ehRegistro';

import { reunirEntradasDeTexto } from './reunirEntradasDeTexto';

/**
 * Lê uma tabela de modelos de um dado cru: um objeto cujos valores são todos texto, por código.
 *
 * Se um só valor não é texto, a tabela inteira é recusada: o arquivo não tem o formato esperado, e aproveitar o resto
 * não o tornaria confiável.
 *
 * @param bruto - o conteúdo de um arquivo de catálogo, como o `JSON.parse` o devolveu
 * @returns os modelos por código, ou `undefined` quando o valor não é um objeto de textos
 */
export function lerTabelaDeModelos(bruto: unknown): ReadonlyMap<string, string> | undefined {
	return ehRegistro(bruto) ? reunirEntradasDeTexto(Object.entries(bruto)) : undefined;
}
