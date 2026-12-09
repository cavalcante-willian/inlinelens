/**
 * As opções de desenho de uma mensagem ao fim da linha: o texto e, quando há, a margem.
 *
 * É a forma de `renderOptions` que o editor aceita para uma decoração de instância, só com o que a extensão usa.
 */
export interface RenderOptionsDaMensagem {
	readonly after: {
		/** A mensagem a mostrar. */
		readonly contentText: string;
		/** A distância entre o fim da linha e a mensagem; ausente quando o padrão basta. */
		readonly margin?: string;
	};
}
