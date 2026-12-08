/**
 * O valor de uma opção da configuração tem o tipo errado ou está fora da faixa permitida. O chamador deve avisar o
 * usuário dizendo qual opção e usar o valor padrão apenas dela: as demais opções continuam valendo.
 */
export interface OpcaoInvalida {
	readonly tipo: 'opcaoInvalida';
	/** Nome da opção, como aparece na configuração (`mensagem.modelo`). */
	readonly opcao: string;
	/** O valor como chegou, sem nenhuma conversão. */
	readonly recebido: unknown;
}
