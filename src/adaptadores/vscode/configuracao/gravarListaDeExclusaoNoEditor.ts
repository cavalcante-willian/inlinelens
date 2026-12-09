import { ConfigurationTarget, type WorkspaceConfiguration } from 'vscode';

import type { ErroDeEscrita } from '@/dominio/erro/ErroDeEscrita';
import type { Resultado } from '@/dominio/resultado/Resultado';

import { descreverCausaDaRecusa } from './descreverCausaDaRecusa';

/**
 * Grava a lista de exclusões por fonte no escopo do usuário e devolve o desfecho como valor.
 *
 * A rejeição do editor é convertida em {@link ErroDeEscrita} aqui, na fronteira, sem um `try/catch`: a promessa da
 * gravação trata os dois desfechos, e a causa vai em texto, para o log.
 *
 * @param configuracao - a configuração da seção da extensão, de onde a opção é gravada
 * @param lista - a lista completa a gravar, que substitui a atual
 * @returns `sucesso`, ou a falha com a causa de o editor ter recusado a gravação
 */
export function gravarListaDeExclusaoNoEditor(
	configuracao: WorkspaceConfiguration,
	lista: readonly string[],
): Promise<Resultado<void, ErroDeEscrita>> {
	return Promise.resolve(configuracao.update('exclusao.fontes', lista, ConfigurationTarget.Global)).then(
		(): Resultado<void, ErroDeEscrita> => ({ tipo: 'sucesso', valor: undefined }),
		(causa: unknown): Resultado<void, ErroDeEscrita> => ({
			tipo: 'falha',
			erro: { tipo: 'configuracaoRecusadaPeloEditor', motivo: descreverCausaDaRecusa(causa) },
		}),
	);
}
