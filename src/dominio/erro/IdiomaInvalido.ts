/**
 * O valor de `mensagem.idioma` não é um dos idiomas aceitos. A opção volta ao padrão, e o chamador deve avisar o
 * usuário.
 */
export interface IdiomaInvalido {
	readonly tipo: 'idiomaInvalido';
	/** O que o usuário escreveu, sem nenhuma conversão. */
	readonly recebido: unknown;
}
