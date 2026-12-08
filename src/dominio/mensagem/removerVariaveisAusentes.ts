import type { ValoresDoModelo } from './ValoresDoModelo';

/**
 * Remove do modelo as variáveis que não têm valor, junto da pontuação colada nelas e do espaço anterior.
 *
 * Só `$fonte`, `$codigo` e `$quantidade` podem não ter valor: a fonte e o código quando o diagnóstico não os traz (ou
 * os traz vazios), e a quantidade quando há um diagnóstico só na linha. Assim `[$codigo] $mensagem` vira `$mensagem`
 * quando não há código, e `$mensagem ($quantidade)` não deixa "()" para trás. Uma variável seguida de letra
 * (`$codigoX`) não é variável e fica como está.
 *
 * Roda **antes** da substituição, para só remover o que o usuário escreveu no modelo, e nunca o que veio dentro de uma
 * mensagem.
 *
 * @param modelo - o texto do modelo, como o usuário o escreveu
 * @param valores - os valores do diagnóstico, dos quais se vê quais estão ausentes
 * @returns o modelo sem as variáveis ausentes; o próprio `modelo`, sem alteração nos espaços, quando nada foi removido
 */
export function removerVariaveisAusentes(modelo: string, valores: ValoresDoModelo): string {
	const ausentes = new Map<string, boolean>([
		['fonte', (valores.fonte ?? '') === ''],
		['codigo', (valores.codigo ?? '') === ''],
		['quantidade', valores.quantidade <= 1],
	]);
	const semAusentes = modelo.replace(
		/\s*[^\s$\p{L}\p{N}_]*\$(fonte|codigo|quantidade)(?![\p{L}\p{N}_])[^\s$\p{L}\p{N}_]*/gu,
		(trecho, nome: string) => (ausentes.get(nome) === true ? '' : trecho),
	);
	return semAusentes === modelo ? modelo : semAusentes.trim();
}
