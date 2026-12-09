/**
 * O que o registrador de informação usa do canal de saída do editor: só o método do nível, por estrutura.
 *
 * O canal do tipo log do editor a satisfaz sem conversão, e um objeto comum a satisfaz nos testes, em Node. Cada nível
 * tem a sua interface, porque cada um é uma razão para mudar independente.
 */
export interface CanalDeInfo {
	/**
	 * Escreve uma linha no nível de informação.
	 *
	 * @param linha - o texto da linha
	 */
	info(linha: string): void;
}
