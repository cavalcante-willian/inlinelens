import type Mocha from 'mocha';

import { relancarErro } from '@/dominio/invariante/relancarErro';

/**
 * Executa os testes que o Mocha já tem e falha se algum falhou.
 *
 * O editor considera a execução bem-sucedida quando a promessa devolvida pelo `run` da suíte se resolve, então uma
 * falha de teste precisa virar uma rejeição.
 *
 * @param mocha - o Mocha, já com os arquivos de teste adicionados
 * @returns uma promessa que se resolve quando todos passam, ou é rejeitada com a contagem de falhas
 */
export async function executarMocha(mocha: Mocha): Promise<void> {
	const falhas = await new Promise<number>(resolver => {
		mocha.run(resolver);
	});
	return falhas > 0 ? relancarErro(new Error(`${falhas} teste(s) de integração falharam`)) : undefined;
}
