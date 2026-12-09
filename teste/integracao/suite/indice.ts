import { join } from 'node:path';

import Mocha from 'mocha';

import { executarMocha } from '@teste/integracao/suporte/executarMocha';
import { listarArquivosDeTeste } from '@teste/integracao/suporte/listarArquivosDeTeste';

/**
 * As pastas com testes: `api` caracteriza o editor, `adaptadores` verifica os adaptadores contra ele, e `composicao`
 * verifica a montagem da extensão.
 */
const PASTAS_DE_TESTE: readonly string[] = ['api', 'adaptadores', 'composicao'];

/**
 * A entrada que o editor chama dentro do processo dele: monta o Mocha com os testes de `api/`, de `adaptadores/` e de
 * `composicao/`, e os executa.
 *
 * O editor carrega este arquivo pelo `extensionTestsPath` e chama `run`. A promessa devolvida se resolve quando todos
 * os testes passam, e é rejeitada quando algum falha.
 *
 * @returns uma promessa que se resolve quando todos os testes passam
 */
export function run(): Promise<void> {
	const mocha = new Mocha({ ui: 'bdd', color: false, timeout: 30_000 });
	PASTAS_DE_TESTE.flatMap(pasta => listarArquivosDeTeste(join(__dirname, pasta))).forEach(arquivo => {
		mocha.addFile(arquivo);
	});
	return executarMocha(mocha);
}
