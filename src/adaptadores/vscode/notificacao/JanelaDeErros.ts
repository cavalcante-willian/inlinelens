/**
 * O que o notificador de erro usa da janela do editor: só o método que mostra uma mensagem de erro, por estrutura.
 *
 * O `window` do editor a satisfaz sem conversão, e um objeto comum a satisfaz nos testes, em Node. A promessa que o
 * método devolve só se resolve quando o usuário dispensa a mensagem, e por isso o resultado dela nunca é esperado.
 */
export interface JanelaDeErros {
	/**
	 * Mostra uma mensagem de erro.
	 *
	 * @param mensagem - o texto a mostrar
	 * @returns uma promessa resolvida quando o usuário dispensa a mensagem
	 */
	showErrorMessage(mensagem: string): Thenable<unknown>;
}
