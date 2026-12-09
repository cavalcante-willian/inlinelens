/**
 * A porta para mostrar ao usuário um aviso: algo que a extensão contornou e que ele deve saber, como as opções de
 * configuração ignoradas por serem inválidas.
 *
 * A aplicação decide quando avisar e o que dizer, e o adaptador decide como o editor mostra (inclusive um atalho para
 * abrir as configurações). Há uma porta por nível, como no log.
 */
export interface NotificadorDeAviso {
	/**
	 * Mostra um aviso ao usuário.
	 *
	 * @param mensagem - o texto em português, que diz o que aconteceu e o que fazer, sem pilha nem código interno
	 */
	avisar(mensagem: string): void;
}
