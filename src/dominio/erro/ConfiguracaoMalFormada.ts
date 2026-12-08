/**
 * A configuração inteira não é um objeto. O chamador deve avisar o usuário e usar a configuração padrão completa: a
 * extensão continua funcionando.
 */
export interface ConfiguracaoMalFormada {
	readonly tipo: 'configuracaoMalFormada';
	/** O valor como chegou, sem nenhuma conversão. */
	readonly recebido: unknown;
}
