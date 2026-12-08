import { relancarErro } from './relancarErro';

/**
 * Garante que um valor que o código considera sempre presente de fato está presente, e devolve-o já sem `undefined`.
 *
 * Serve só para invariante interna, quando a ausência significaria um defeito no próprio código. Dado que vem de fora
 * (configuração, argumento de comando, API do editor) nunca passa por aqui: ele é validado na borda e vira `Resultado`
 * ou `undefined` tratado.
 *
 * @param valor - o valor que deveria existir
 * @param mensagem - por que a ausência é impossível, escrita para quem for depurar o defeito
 * @returns o próprio valor, com o tipo estreitado
 * @throws `Error` se o valor for `undefined`, com a mensagem recebida depois do prefixo `Invariante violada:`
 */
export function garantirPresente<T>(valor: T | undefined, mensagem: string): T {
	return valor === undefined ? relancarErro(new Error(`Invariante violada: ${mensagem}`)) : valor;
}
