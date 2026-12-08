/**
 * As opções que decidem quais diagnósticos não aparecem. São listas de texto, como o usuário as escreveu: quem as
 * transforma em regras (e avisa das inválidas) é `montarRegrasDeExclusao`.
 */
export interface ConfiguracaoDeExclusao {
	/** Exclusões por fonte, no formato `fonte` ou `fonte(codigo)` (`eslint`, `eslint(padded-blocks)`). */
	readonly fontes: readonly string[];
	/** Trechos de texto; exclui o diagnóstico cuja mensagem contém o trecho, sem diferenciar maiúsculas. */
	readonly mensagens: readonly string[];
	/**
	 * Expressões regulares, uma escolha explícita do usuário: expressão mal escrita pode travar o editor, então a
	 * exclusão por trecho de texto é a preferida.
	 */
	readonly expressoes: readonly string[];
	/** Padrões de arquivo (glob) dos documentos em que a extensão não mostra nada. */
	readonly padroesDeArquivo: readonly string[];
}
