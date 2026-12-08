/**
 * Um valor utilizável junto dos erros encontrados ao obtê-lo.
 *
 * É o resultado de ler uma opção que nunca impede a extensão de funcionar: quando a opção é inválida, o `valor` é o
 * padrão e o erro vem em `erros`, para quem consome avisar o usuário.
 */
export interface ValorComErros<T, E> {
	readonly valor: T;
	/** Vazia quando a leitura deu certo. */
	readonly erros: readonly E[];
}
