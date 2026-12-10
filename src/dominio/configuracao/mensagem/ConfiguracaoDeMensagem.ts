import type { IdiomaDaMensagem } from './IdiomaDaMensagem';

/** As opções que controlam o texto da mensagem inline e o quanto dela aparece. */
export interface ConfiguracaoDeMensagem {
	/** O modelo da mensagem, com as variáveis de `aplicarModelo` (`$mensagem`, `$fonte`, `$codigo`...). Não vazio. */
	readonly modelo: string;
	/** O tamanho máximo da mensagem, em caracteres, antes de ser cortada com reticências. Maior ou igual a 1. */
	readonly maximoDeCaracteres: number;
	/** O teto de linhas com mensagem num documento; acima dele só as visíveis recebem texto. `0` é sem limite. */
	readonly maximoDeMensagens: number;
	/** A distância entre o fim da linha e a mensagem, como medida de CSS (`4ch`, `12px`, `0.3em`, `1rem`). */
	readonly margem: string;
	/** O idioma em que a mensagem é mostrada: o de um catálogo de tradução, ou `original` para não traduzir. */
	readonly idioma: IdiomaDaMensagem;
}
