/** Tudo o que o cálculo da margem de alinhamento precisa, todos em células de tela (colunas visuais). */
export interface ParametrosDeAlinhamento {
	/** Onde o texto da linha termina, já com as tabulações expandidas. */
	readonly colunaVisualDaLinha: number;
	/** Coluna onde a mensagem deve começar; `undefined` quando o alinhamento pelo início está desligado. */
	readonly colunaDeInicio: number | undefined;
	/** Coluna onde a mensagem deve terminar; `undefined` quando o alinhamento pelo fim está desligado. */
	readonly colunaDeFim: number | undefined;
	/** Quantas células a mensagem ocupa. */
	readonly tamanhoDaMensagem: number;
	/** A menor margem que se aceita entre o fim da linha e a mensagem. */
	readonly margemMinima: number;
	/** O preenchimento de cada lado da mensagem; o alinhamento pelo fim desconta os dois lados. */
	readonly preenchimentoHorizontal: number;
}
