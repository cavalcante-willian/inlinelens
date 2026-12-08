/** A opção que controla quanto a extensão espera antes de mostrar um problema novo. */
export interface ConfiguracaoDeAtraso {
	/**
	 * Quanto esperar, em milissegundos, antes de mostrar um problema novo, para não piscar enquanto o usuário
	 * digita. Um problema corrigido some na hora, sem esperar. Maior ou igual a zero; `0` mostra de imediato.
	 */
	readonly atrasoEmMs: number;
}
