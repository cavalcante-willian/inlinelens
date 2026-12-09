/**
 * Registra um fato que o editor mostrou mas que **não é contratual**, para comparar entre versões.
 *
 * Duas referências de `Uri` serem ou não a mesma, por exemplo, mudou entre versões. Um teste que afirmasse isso
 * congelaria um acidente, então o fato só é registrado: uma linha `OBSERVACAO` com JSON na saída do executor, que quem
 * compara versões lê.
 *
 * @param chave - o nome do fato, como `UriDoEvento.mesmaReferencia`
 * @param valor - o que o editor mostrou, de forma que se serialize em JSON
 */
export function registrarObservacao(chave: string, valor: unknown): void {
	process.stdout.write(`OBSERVACAO ${JSON.stringify({ chave, valor })}\n`);
}
