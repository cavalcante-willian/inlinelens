/**
 * Diz se um valor desconhecido é uma medida de CSS aceita para a margem: um número não negativo seguido de `ch`, `px`,
 * `em` ou `rem` (`4ch`, `12px`, `0.3em`, `.5rem`).
 *
 * A medida é repassada ao editor sem nenhuma conta, então só o formato é verificado, nunca o valor em si.
 *
 * @param valor - o valor a examinar, como chegou de fora
 * @returns `true` quando o valor é um texto no formato de medida aceito
 */
export function ehMargemValida(valor: unknown): valor is string {
	return typeof valor === 'string' && /^(?:\d+(?:\.\d+)?|\.\d+)(?:ch|px|em|rem)$/u.test(valor);
}
