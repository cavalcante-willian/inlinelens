/**
 * O que a leitura da área visível usa de um editor de texto: só os `visibleRanges`, por estrutura.
 *
 * O `TextEditor` do editor o satisfaz sem conversão, e um objeto comum o satisfaz nos testes, em Node. Cada intervalo
 * visível é um trecho contínuo de linhas; um editor tem mais de um quando há trechos dobrados entre eles.
 */
export interface EditorComAreaVisivel {
	/** Os trechos do documento que o editor mostra agora; só as linhas de início e de fim interessam. */
	readonly visibleRanges: readonly {
		readonly start: { readonly line: number };
		readonly end: { readonly line: number };
	}[];
}
