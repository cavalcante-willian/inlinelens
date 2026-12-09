import { readdirSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';

/**
 * Lista, em qualquer profundidade de uma pasta, os arquivos cujo nome contém um trecho.
 *
 * @param pasta - a pasta onde procurar, e dentro de cujas subpastas também se procura
 * @param trecho - o trecho que o nome do arquivo deve conter
 * @returns o caminho completo de cada arquivo encontrado, ou uma lista vazia
 */
export function listarArquivosComNome(pasta: string, trecho: string): readonly string[] {
	const caminhos = readdirSync(pasta).map(item => join(pasta, item));
	const subpastas = caminhos.filter(caminho => statSync(caminho).isDirectory());
	const arquivos = caminhos.filter(caminho => !subpastas.includes(caminho) && basename(caminho).includes(trecho));

	return [...arquivos, ...subpastas.flatMap(subpasta => listarArquivosComNome(subpasta, trecho))];
}
