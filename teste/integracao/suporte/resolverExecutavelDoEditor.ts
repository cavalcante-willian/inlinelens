import { join } from 'node:path';

import { downloadAndUnzipVSCode } from '@vscode/test-electron';

/**
 * Acha o programa do editor para a versão pedida.
 *
 * Para a versão mínima, usa o editor que já está na imagem do runner (`EDITOR_EMBUTIDO_CAMINHO`), sem baixar nada.
 * Para qualquer outra (`stable`, ou uma versão exata), baixa para o cache do editor e reaproveita nas execuções
 * seguintes.
 *
 * @param versao - `stable` ou uma versão exata, como `1.142.0`
 * @param minima - a versão mínima, de `engines.vscode`
 * @param ambiente - as variáveis de ambiente, de onde vêm o editor embutido e o cache
 * @returns o caminho do executável do editor
 */
export async function resolverExecutavelDoEditor(
	versao: string,
	minima: string,
	ambiente: NodeJS.ProcessEnv,
): Promise<string> {
	const embutido = ambiente['EDITOR_EMBUTIDO_CAMINHO'];
	return versao === minima && embutido !== undefined
		? embutido
		: await downloadAndUnzipVSCode({
				version: versao,
				cachePath: ambiente['CACHE_DO_EDITOR'] ?? join(process.cwd(), '.vscode-test'),
			});
}
