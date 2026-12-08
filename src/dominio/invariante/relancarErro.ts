/**
 * Relança um erro que o chamador não esperava, para uso como expressão (por exemplo, no ramo de um ternário dentro de
 * um `catch`), no lugar de um `if` seguido de `throw`.
 *
 * @param erro - o erro capturado, exatamente como foi lançado
 * @returns nunca retorna
 * @throws o próprio `erro`, sem embrulhar nem alterar
 */
export function relancarErro(erro: unknown): never {
	throw erro;
}
