/**
 * O texto de uma regra de exclusão não é uma expressão regular válida. O chamador deve avisar o usuário indicando a
 * regra e ignorar só ela: o restante da configuração continua valendo.
 */
export interface ExpressaoRegularInvalida {
	readonly tipo: 'expressaoRegularInvalida';
	/** Texto da regra, exatamente como o usuário escreveu. */
	readonly origem: string;
}
