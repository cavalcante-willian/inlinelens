import { readdirSync } from 'node:fs';
import { join } from 'node:path';

/**
 * Lista os arquivos de teste já compilados de uma pasta: os que terminam em `.teste.js`.
 *
 * @param pasta - a pasta da saída compilada onde procurar
 * @returns o caminho completo de cada arquivo de teste, em ordem alfabética
 */
export function listarArquivosDeTeste(pasta: string): readonly string[] {
	return readdirSync(pasta)
		.filter(nome => nome.endsWith('.teste.js'))
		.toSorted()
		.map(nome => join(pasta, nome));
}
