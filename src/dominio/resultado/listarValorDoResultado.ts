import type { Resultado } from './Resultado';

/**
 * Lista o valor de um resultado: uma lista de um item quando deu certo, e vazia quando falhou.
 *
 * É o espelho de `listarErroDoResultado`. Quem percorre as duas listas age sobre o valor ou sobre o erro sem decidir
 * entre os dois com um `if`: a lista que não tem o que tratar não executa nada.
 *
 * @param resultado - o resultado de uma operação que pode falhar
 * @returns o valor, numa lista de um item, ou uma lista vazia
 */
export function listarValorDoResultado<T, E>(resultado: Resultado<T, E>): readonly T[] {
	return resultado.tipo === 'sucesso' ? [resultado.valor] : [];
}
