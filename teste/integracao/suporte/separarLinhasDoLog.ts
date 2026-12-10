/**
 * Separa o texto de um arquivo de log em linhas, qualquer que seja o fim de linha do sistema.
 *
 * O editor grava o log com o fim de linha do sistema: `\n` em Linux e macOS, e `\r\n` no Windows. Separar só por `\n`
 * deixa um `\r` no fim de cada linha no Windows, e uma comparação com o fim da linha, como `endsWith`, deixa de casar.
 *
 * @param texto - o conteúdo do arquivo de log
 * @returns as linhas, sem o fim de linha e sem as vazias
 */
export function separarLinhasDoLog(texto: string): readonly string[] {
	return texto.split(/\r?\n/u).filter(linha => linha !== '');
}
