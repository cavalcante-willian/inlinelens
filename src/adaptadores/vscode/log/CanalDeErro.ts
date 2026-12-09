/**
 * O que o registrador de erro usa do canal de saída do editor: só o método do nível, por estrutura.
 *
 * O canal do tipo log do editor a satisfaz sem conversão, e um objeto comum a satisfaz nos testes, em Node. Cada nível
 * tem a sua interface, porque cada um é uma razão para mudar independente.
 */
export interface CanalDeErro {
	/**
	 * Escreve uma linha no nível de erro. Um `Error` como argumento é escrito com a pilha.
	 *
	 * @param linhaOuCausa - o texto da linha, ou o `Error` que o canal escreve com a pilha
	 */
	error(linhaOuCausa: string | Error): void;
}
