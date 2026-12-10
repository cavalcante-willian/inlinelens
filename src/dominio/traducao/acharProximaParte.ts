/**
 * Acha onde um trecho fixo de um modelo começa no texto, deixando ao menos um caractere para o argumento que o
 * antecede.
 *
 * Procura a partir de `desde + 1`, e não de `desde`: o argumento anterior começa em `desde` e não pode ser vazio. O
 * trecho tem de caber antes de `fim`, onde começa o trecho final do modelo.
 *
 * @param texto - o texto a casar
 * @param trecho - o trecho fixo procurado
 * @param desde - onde começa o argumento que antecede o trecho
 * @param fim - o limite do texto que os argumentos e os trechos do meio podem ocupar
 * @returns a posição em que o trecho começa, ou `undefined` quando ele não aparece antes de `fim`
 */
export function acharProximaParte(texto: string, trecho: string, desde: number, fim: number): number | undefined {
	const posicao = texto.indexOf(trecho, desde + 1);

	return posicao === -1 || posicao + trecho.length > fim ? undefined : posicao;
}
