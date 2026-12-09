/**
 * O que a conversão lê de um diagnóstico do editor: só os campos de que o domínio precisa, descritos por estrutura, e
 * não pela classe `Diagnostic`.
 *
 * Por isso o `Diagnostic` do editor satisfaz este tipo sem conversão, e a conversão roda em Node, sem o módulo
 * `vscode`, com um objeto comum no lugar do diagnóstico. O `code` entra como `unknown` porque a API o entrega em três
 * formatos.
 */
export interface DiagnosticoDoEditor {
	/** O trecho do problema; só as linhas de início e de fim interessam. */
	readonly range: {
		readonly start: { readonly line: number };
		readonly end: { readonly line: number };
	};
	/** O valor numérico de `DiagnosticSeverity`. */
	readonly severity: number;
	readonly message: string;
	readonly source?: string | undefined;
	readonly code?: unknown;
}
