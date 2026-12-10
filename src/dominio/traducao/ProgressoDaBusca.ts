/** Onde a busca de argumentos está, e o que já capturou. */
export interface ProgressoDaBusca {
	/** A posição do texto em que o próximo argumento começa. */
	readonly desde: number;
	/** Os argumentos já lidos, na ordem em que aparecem no texto. */
	readonly argumentos: readonly string[];
}
