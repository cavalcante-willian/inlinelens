/**
 * O valor da opção de margem não é uma medida de CSS aceita (um número com `ch`, `px`, `em` ou `rem`). O chamador deve
 * avisar o usuário e usar o valor padrão apenas dessa opção.
 */
export interface MargemInvalida {
	readonly tipo: 'margemInvalida';
	/** O que o usuário escreveu, sem nenhuma conversão. */
	readonly recebido: unknown;
}
