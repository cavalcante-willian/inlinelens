/**
 * O valor recebido não identifica um documento: não é um texto, ou é um texto vazio. O chamador deve descartar o dado
 * que o trouxe e seguir sem ele.
 */
export interface DocumentoInvalido {
	readonly tipo: 'documentoInvalido';
	/** O valor como chegou, sem nenhuma conversão. */
	readonly recebido: unknown;
}
