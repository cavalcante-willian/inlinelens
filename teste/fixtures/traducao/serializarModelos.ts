/**
 * Serializa os modelos de uma tabela no formato dos arquivos do catálogo: um objeto JSON de código para modelo, em
 * ordem crescente de código, com tabulação e uma quebra de linha no fim.
 *
 * A ordem fixa faz o arquivo gerado ser sempre o mesmo para as mesmas tabelas, e a diferença de uma versão para a
 * outra do compilador aparecer só nas linhas que mudaram.
 *
 * @param modelos - os pares `[código, modelo]`, em qualquer ordem
 * @returns o texto do arquivo
 * @throws `Error` se um código aparece mais de uma vez: a tabela do compilador não pode ter códigos repetidos
 */
export function serializarModelos(modelos: readonly (readonly [number, string])[]): string {
	const ordenados = modelos.toSorted(([codigoA], [codigoB]) => codigoA - codigoB);
	const repetidos = ordenados.filter(([codigo], posicao) => ordenados[posicao - 1]?.[0] === codigo);
	if (repetidos.length > 0) throw new Error(`códigos repetidos: ${repetidos.map(([codigo]) => codigo).join(', ')}`);

	return `${JSON.stringify(Object.fromEntries(ordenados), null, '\t')}\n`;
}
