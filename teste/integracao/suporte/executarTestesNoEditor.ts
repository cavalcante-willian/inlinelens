import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { runTests } from '@vscode/test-electron';

import { lerVersaoMinimaDoEditor } from './lerVersaoMinimaDoEditor';
import { montarArgumentosDoEditor } from './montarArgumentosDoEditor';
import { resolverExecutavelDoEditor } from './resolverExecutavelDoEditor';

/**
 * Sobe o editor na versão pedida, com a extensão mínima, e executa os testes de integração dentro dele.
 *
 * A versão é o primeiro argumento (`1.142.0` ou `stable`) e, sem ela, vale a mínima. O editor roda numa pasta de dados
 * temporária, apagada no fim. Quando a versão pedida é exata, o ambiente a leva ao teste, que confere que o editor
 * que subiu é mesmo esse.
 *
 * @param argumentos - os argumentos do executor, sem o `node` e o nome do arquivo
 * @param ambiente - as variáveis de ambiente do processo
 * @returns uma promessa que se resolve quando todos os testes passam, e é rejeitada quando algum falha
 */
export async function executarTestesNoEditor(
	argumentos: readonly string[],
	ambiente: NodeJS.ProcessEnv,
): Promise<void> {
	const minima = lerVersaoMinimaDoEditor();
	const versao = argumentos[0] ?? minima;
	const raiz = process.cwd();
	const espaco = join(raiz, 'teste', 'integracao', 'espaco_de_trabalho');
	const pastaDeDados = await mkdtemp(join(tmpdir(), 'inlinelens-editor-'));

	return runTests({
		vscodeExecutablePath: await resolverExecutavelDoEditor(versao, minima, ambiente),
		extensionDevelopmentPath: join(raiz, 'teste', 'integracao', 'extensao_minima'),
		extensionTestsPath: resolve(__dirname, '..', 'suite', 'indice'),
		launchArgs: [...montarArgumentosDoEditor(pastaDeDados, espaco)],
		extensionTestsEnv: {
			ESPACO_DE_TRABALHO: espaco,
			PASTA_DE_DADOS: pastaDeDados,
			...(/^\d+\.\d+\.\d+$/u.test(versao) ? { VERSAO_PEDIDA: versao } : {}),
		},
	})
		.then(() => undefined)
		.finally(() => rm(pastaDeDados, { recursive: true, force: true }));
}
