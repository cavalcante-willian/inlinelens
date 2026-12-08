const RETICENCIAS = '…';

/**
 * Corta uma mensagem que passa do tamanho máximo, terminando em reticências.
 *
 * A contagem é em caracteres de verdade (pontos de código), e não em unidades UTF-16: um emoji conta como um e nunca é
 * partido ao meio. O resultado, reticências incluídas, tem no máximo `maximoDeCaracteres` caracteres.
 *
 * @param mensagem - o texto a limitar
 * @param maximoDeCaracteres - o tamanho máximo, um inteiro maior ou igual a 1 (já validado na leitura da configuração)
 * @returns a própria mensagem quando cabe; do contrário o começo dela seguido de `…`
 */
export function truncarMensagem(mensagem: string, maximoDeCaracteres: number): string {
	const caracteres = Array.from(mensagem);
	return caracteres.length <= maximoDeCaracteres
		? mensagem
		: caracteres.slice(0, maximoDeCaracteres - 1).join('') + RETICENCIAS;
}
