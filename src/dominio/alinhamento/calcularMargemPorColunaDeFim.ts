/**
 * Calcula a margem que faz a mensagem terminar numa coluna fixa.
 *
 * Descontam-se da distância o tamanho da mensagem e o preenchimento dos dois lados dela.
 *
 * @param colunaVisualDaLinha - a coluna visual em que a linha termina, em células de tela
 * @param colunaDeFim - a coluna em que a mensagem deve terminar, em células de tela, ou `undefined` quando o
 *   alinhamento pelo fim está desligado
 * @param tamanhoDaMensagem - o tamanho da mensagem, em células de tela
 * @param preenchimentoHorizontal - o preenchimento de cada lado da mensagem, em células de tela
 * @returns a margem, em células (zero quando a mensagem não cabe antes da coluna de fim), ou `undefined` quando o
 *   alinhamento pelo fim está desligado
 */
export function calcularMargemPorColunaDeFim(
	colunaVisualDaLinha: number,
	colunaDeFim: number | undefined,
	tamanhoDaMensagem: number,
	preenchimentoHorizontal: number,
): number | undefined {
	return colunaDeFim === undefined
		? undefined
		: Math.max(0, colunaDeFim - tamanhoDaMensagem - colunaVisualDaLinha - 2 * preenchimentoHorizontal);
}
