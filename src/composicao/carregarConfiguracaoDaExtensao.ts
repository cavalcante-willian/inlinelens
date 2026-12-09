import { window } from 'vscode';

import * as leitorDoEditor from '@/adaptadores/vscode/configuracao/criarLeitorDeConfiguracaoDoEditor';
import { criarNotificadorDeAviso } from '@/adaptadores/vscode/notificacao/criarNotificadorDeAviso';
import type { ConfiguracaoCarregada } from '@/aplicacao/configuracao/ConfiguracaoCarregada';
import { FiltroDeAvisoRepetido } from '@/aplicacao/configuracao/FiltroDeAvisoRepetido';
import { carregarConfiguracao } from '@/aplicacao/configuracao/carregarConfiguracao';

import type { LogCriado } from './LogCriado';
import { NOME_DA_SECAO_DE_CONFIGURACAO } from './NOME_DA_SECAO_DE_CONFIGURACAO';

/** O nome completo da fábrica, que com o caminho do import passa de 120 colunas, num nome curto. */
const criarLeitor = leitorDoEditor.criarLeitorDeConfiguracaoDoEditor;

/**
 * Carrega a configuração da extensão: o leitor da seção `inlinelens`, o aviso ao usuário pela janela do editor e um
 * filtro novo, que lembra o último aviso mostrado.
 *
 * @param log - onde registrar a carga e os erros de configuração
 * @returns a configuração validada e as regras de exclusão montadas
 */
export function carregarConfiguracaoDaExtensao(log: LogCriado): ConfiguracaoCarregada {
	return carregarConfiguracao({
		leitor: criarLeitor(NOME_DA_SECAO_DE_CONFIGURACAO),
		registradorDeInfo: log.registradorDeInfo,
		registradorDeAviso: log.registradorDeAviso,
		notificador: criarNotificadorDeAviso(window),
		filtro: new FiltroDeAvisoRepetido(),
	});
}
