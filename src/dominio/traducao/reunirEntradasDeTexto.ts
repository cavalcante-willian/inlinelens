import { ehEntradaDeTexto } from './ehEntradaDeTexto';

/**
 * Reúne as entradas de um objeto num mapa, se todas têm texto como valor.
 *
 * @param entradas - os pares chave e valor do objeto
 * @returns o mapa, ou `undefined` quando alguma entrada não tem texto
 */
export function reunirEntradasDeTexto(
	entradas: readonly (readonly [string, unknown])[],
): ReadonlyMap<string, string> | undefined {
	const textos = entradas.filter(ehEntradaDeTexto);

	return textos.length === entradas.length ? new Map(textos) : undefined;
}
