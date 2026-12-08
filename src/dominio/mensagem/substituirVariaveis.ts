import { garantirPresente } from '@/dominio/invariante/garantirPresente';

import type { ValoresDoModelo } from './ValoresDoModelo';

/**
 * Substitui cada variável do modelo pelo seu valor.
 *
 * As variáveis são `$mensagem`, `$fonte`, `$codigo`, `$quantidade`, `$severidade`, `$linhaInicial` e `$linhaFinal`. A
 * substituição é feita **numa só passada, por função**, e nunca com texto de substituição: uma mensagem que contém
 * `$&`, `$'` ou `$$` sai exatamente como chegou, e um `$fonte` escrito dentro da mensagem não é expandido de novo. Uma
 * `$palavra` que não é variável, e uma variável seguida de letra (`$mensagemX`), ficam como estão. Fonte e código
 * ausentes entram como texto vazio.
 *
 * @param modelo - o texto do modelo, já sem as variáveis ausentes
 * @param valores - os valores a substituir
 * @returns o texto montado
 */
export function substituirVariaveis(modelo: string, valores: ValoresDoModelo): string {
	const textoDe = new Map<string, string>([
		['mensagem', valores.mensagem],
		['fonte', valores.fonte ?? ''],
		['codigo', valores.codigo ?? ''],
		['quantidade', String(valores.quantidade)],
		['severidade', valores.severidade],
		['linhaInicial', String(valores.linhaInicial)],
		['linhaFinal', String(valores.linhaFinal)],
	]);
	return modelo.replace(
		/\$(mensagem|fonte|codigo|quantidade|severidade|linhaInicial|linhaFinal)(?![\p{L}\p{N}_])/gu,
		(_variavel, nome: string) =>
			garantirPresente(textoDe.get(nome), `a variável ${nome} do modelo tem um valor correspondente`),
	);
}
