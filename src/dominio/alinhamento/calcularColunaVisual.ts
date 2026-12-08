/**
 * Calcula a coluna visual do fim de um texto: quantas células ele ocupa na tela, com cada tabulação expandida até o
 * próximo múltiplo da largura da tabulação.
 *
 * Difere do comprimento do texto quando a linha tem tabulação. Cada unidade UTF-16 conta como uma célula, o que dá a
 * medida certa para texto comum e para emoji; não considera caracteres de largura dupla (ideogramas, por exemplo), que
 * o editor não deixa medir de fora.
 *
 * @param texto - o conteúdo da linha
 * @param larguraDaTabulacao - quantas células vai uma tabulação; um inteiro maior ou igual a 1, já validado na leitura
 *   da configuração (aqui não se revalida)
 * @returns a coluna visual logo depois do último caractere
 */
export function calcularColunaVisual(texto: string, larguraDaTabulacao: number): number {
	return texto
		.split('')
		.reduce(
			(coluna, caractere) =>
				caractere === '\t' ? coluna + larguraDaTabulacao - (coluna % larguraDaTabulacao) : coluna + 1,
			0,
		);
}
