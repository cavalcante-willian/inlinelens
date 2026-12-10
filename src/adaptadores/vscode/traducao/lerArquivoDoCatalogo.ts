import { FileSystemError, Uri, workspace } from 'vscode';

import type { CatalogoDeTraducaoIndisponivel } from '@/dominio/erro/CatalogoDeTraducaoIndisponivel';
import { relancarErro } from '@/dominio/invariante/relancarErro';
import type { Resultado } from '@/dominio/resultado/Resultado';

/**
 * Lê um arquivo de catálogo do pacote da extensão.
 *
 * Só a falha do sistema de arquivos do editor, como um arquivo ausente ou ilegível, vira `naoLido`. Qualquer outra
 * rejeição é um defeito e segue adiante sem ser mascarada.
 *
 * @param raiz - a pasta da extensão
 * @param pasta - a pasta da fonte em `catalogos/`, como `typescript`
 * @param nome - o nome do arquivo sem a extensão, como `original` ou `pt-br`
 * @returns o conteúdo do arquivo, ou o motivo `naoLido`
 */
export function lerArquivoDoCatalogo(
	raiz: Uri,
	pasta: string,
	nome: string,
): Promise<Resultado<Uint8Array, CatalogoDeTraducaoIndisponivel>> {
	return Promise.resolve(workspace.fs.readFile(Uri.joinPath(raiz, 'catalogos', pasta, `${nome}.json`))).then(
		(bytes): Resultado<Uint8Array, CatalogoDeTraducaoIndisponivel> => ({ tipo: 'sucesso', valor: bytes }),
		(causa: unknown): Resultado<Uint8Array, CatalogoDeTraducaoIndisponivel> =>
			causa instanceof FileSystemError
				? { tipo: 'falha', erro: { tipo: 'catalogoDeTraducaoIndisponivel', motivo: 'naoLido' } }
				: relancarErro(causa),
	);
}
