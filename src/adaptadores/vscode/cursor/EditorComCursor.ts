/**
 * O que a leitura do cursor usa de um editor de texto: o endereço do documento e a linha do cursor, por estrutura.
 *
 * O `TextEditor` do editor o satisfaz sem conversão, e um objeto comum o satisfaz nos testes, em Node.
 */
export interface EditorComCursor {
	/** O documento do editor; só a forma textual do endereço interessa. */
	readonly document: { readonly uri: { toString(): string } };
	/** A seleção do editor; o cursor é a extremidade ativa dela, e só a linha interessa. */
	readonly selection: { readonly active: { readonly line: number } };
}
