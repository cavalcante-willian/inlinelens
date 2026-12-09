import { join } from 'node:path';

import Mocha from 'mocha';

import { executarMocha } from '@teste/integracao/suporte/executarMocha';
import { listarArquivosDeTeste } from '@teste/integracao/suporte/listarArquivosDeTeste';

/**
 * A entrada que o editor chama dentro do processo dele: monta o Mocha com os testes de `api/` e os executa.
 *
 * O editor carrega este arquivo pelo `extensionTestsPath` e chama `run`. A promessa devolvida se resolve quando todos
 * os testes passam, e é rejeitada quando algum falha.
 *
 * @returns uma promessa que se resolve quando todos os testes passam
 */
export function run(): Promise<void> {
	const mocha = new Mocha({ ui: 'bdd', color: false, timeout: 30_000 });
	listarArquivosDeTeste(join(__dirname, 'api')).forEach(arquivo => {
		mocha.addFile(arquivo);
	});
	return executarMocha(mocha);
}
