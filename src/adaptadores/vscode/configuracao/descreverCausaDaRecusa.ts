/**
 * Descreve em texto a causa com que o editor recusou uma gravação, para quem diagnostica.
 *
 * A causa chega como `unknown`: o editor rejeita a promessa com o que quiser, em geral um `Error`, mas nada garante.
 * Um `Error` vira a mensagem dele, e qualquer outro valor vira o texto desse valor. O resultado vai ao log, e nunca
 * é mostrado como está ao usuário, porque pode conter um caminho de arquivo.
 *
 * @param causa - o que a promessa rejeitada trouxe
 * @returns o texto da causa
 */
export function descreverCausaDaRecusa(causa: unknown): string {
	return causa instanceof Error ? causa.message : String(causa);
}
