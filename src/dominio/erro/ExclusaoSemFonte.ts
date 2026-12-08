/**
 * Uma exclusão por fonte não tem o nome da fonte (`eslint` ou `eslint(regra)`, mas veio vazia ou só com o código). O
 * chamador deve avisar o usuário e ignorar apenas essa exclusão.
 */
export interface ExclusaoSemFonte {
	readonly tipo: 'exclusaoSemFonte';
	/** Texto da exclusão, exatamente como o usuário escreveu. */
	readonly origem: string;
}
