/**
 * Executa operações assíncronas uma de cada vez, na ordem de chegada.
 *
 * Existe para o ciclo ler, modificar e gravar sobre um mesmo valor (acrescentar uma exclusão à lista): sem fila, dois
 * comandos seguidos leem a mesma lista antiga e o segundo grava por cima do primeiro, perdendo uma exclusão sem erro
 * algum. Cada operação deve reler o valor atual dentro dela, e nunca antes. Há um serializador por alvo de escrita.
 */
export class SerializadorDeOperacoes {
	private fila: Promise<void> = Promise.resolve();

	/**
	 * Enfileira uma operação, que só começa quando todas as anteriores terminaram.
	 *
	 * A falha de uma operação pertence a quem a enfileirou, que a recebe pela promessa devolvida; a fila apenas segue
	 * para a próxima.
	 *
	 * @param operacao - o que executar quando chegar a vez
	 * @returns o que a operação devolve, ou a falha dela
	 */
	executar<T>(operacao: () => Promise<T>): Promise<T> {
		const concluida = this.fila.then(operacao);
		this.fila = concluida.then(
			() => undefined,
			() => undefined,
		);
		return concluida;
	}
}
