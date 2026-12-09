/**
 * A porta para mostrar ao usuário que uma ação que ele pediu não foi feita, como a gravação da configuração recusada
 * pelo editor.
 *
 * A aplicação decide quando e o que dizer, e o adaptador decide como o editor mostra. Uma atualização automática que
 * falha não passa por aqui, só pelo log: um evento falhando a cada tecla geraria uma enxurrada de notificações.
 */
export interface NotificadorDeErro {
	/**
	 * Mostra ao usuário uma mensagem de erro.
	 *
	 * @param mensagem - o texto em português, que diz o que não foi feito, sem pilha nem identificador interno
	 */
	informarErro(mensagem: string): void;
}
