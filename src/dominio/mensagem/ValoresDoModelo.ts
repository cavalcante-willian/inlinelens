/** Os valores que um modelo de mensagem pode usar, já prontos para virar texto. */
export interface ValoresDoModelo {
	/** O texto do diagnóstico; entra no lugar de `$mensagem`. */
	readonly mensagem: string;
	/** A fonte do diagnóstico, ou `undefined` quando ele não tem; `$fonte` é removida junto da pontuação em volta. */
	readonly fonte: string | undefined;
	/** O código do diagnóstico, ou `undefined` quando ele não tem; `$codigo` é removido como `$fonte`. */
	readonly codigo: string | undefined;
	/** Quantos diagnósticos há na linha; `$quantidade` só aparece quando passa de um. */
	readonly quantidade: number;
	/** A severidade, no texto que o usuário vai ler; entra no lugar de `$severidade`. */
	readonly severidade: string;
	/** A primeira linha do problema, já em base um (como o usuário a lê). */
	readonly linhaInicial: number;
	/** A última linha do problema, já em base um. */
	readonly linhaFinal: number;
}
