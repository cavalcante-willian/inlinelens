import { normalizarCausaDaFalha } from './normalizarCausaDaFalha';

/**
 * Lista a causa de uma falha, pronta para o canal de log: uma lista com a causa quando existe, ou vazia quando não.
 *
 * O canal só escreve a pilha de um `Error` quando ele é o argumento principal da chamada, então a causa vai como um
 * item à parte. A lista vazia dispensa um `if` para quem só age quando há causa.
 *
 * @param causa - o que a falha trouxe, ou `undefined` quando o erro é tipado e não há causa
 * @returns `[causa]`, normalizada, ou `[]` quando não há causa
 */
export function listarCausaDaFalha(causa: unknown): readonly (Error | string)[] {
	return causa === undefined ? [] : [normalizarCausaDaFalha(causa)];
}
