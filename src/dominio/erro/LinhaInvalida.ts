/**
 * O valor recebido não é uma linha: não é um número inteiro maior ou igual a zero. O chamador deve descartar o dado que
 * trouxe o número e seguir sem ele.
 */
export interface LinhaInvalida {
	readonly tipo: 'linhaInvalida';
	/** O valor como chegou, sem nenhuma conversão. */
	readonly recebido: unknown;
}
