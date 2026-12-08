/**
 * Calcula a margem que faz a mensagem começar numa coluna fixa.
 *
 * @param colunaVisualDaLinha - a coluna visual em que a linha termina, em células de tela
 * @param colunaDeInicio - a coluna em que a mensagem deve começar, em células de tela, ou `undefined` quando o
 *   alinhamento pelo início está desligado
 * @returns a margem, em células (zero quando a linha já passou da coluna de início), ou `undefined` quando o
 *   alinhamento pelo início está desligado
 */
export function calcularMargemPorColunaDeInicio(
	colunaVisualDaLinha: number,
	colunaDeInicio: number | undefined,
): number | undefined {
	return colunaDeInicio === undefined ? undefined : Math.max(0, colunaDeInicio - colunaVisualDaLinha);
}
