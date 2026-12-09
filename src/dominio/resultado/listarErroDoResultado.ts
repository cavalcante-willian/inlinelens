import type { Resultado } from './Resultado';

/**
 * Lista o erro de um `Resultado`: uma lista com o erro quando ele falhou, ou vazia quando deu certo.
 *
 * Serve a quem precisa reagir só à falha: percorre a lista e age em cada erro, e a lista vazia não faz nada, sem um
 * `if` para olhar o discriminante.
 *
 * @param resultado - o resultado de uma operação
 * @returns `[erro]` quando `resultado` é uma falha, ou `[]` quando é um sucesso
 */
export function listarErroDoResultado<T, E>(resultado: Resultado<T, E>): readonly E[] {
	return resultado.tipo === 'falha' ? [resultado.erro] : [];
}
