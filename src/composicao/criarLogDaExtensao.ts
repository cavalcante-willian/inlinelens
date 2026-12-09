import { window } from 'vscode';

import { criarRegistradorDeAviso } from '@/adaptadores/vscode/log/criarRegistradorDeAviso';
import { criarRegistradorDeErro } from '@/adaptadores/vscode/log/criarRegistradorDeErro';
import { criarRegistradorDeInfo } from '@/adaptadores/vscode/log/criarRegistradorDeInfo';

import type { LogCriado } from './LogCriado';
import { NOME_DO_CANAL_DE_LOG } from './NOME_DO_CANAL_DE_LOG';

/**
 * Cria o log da extensão: um canal de saída do tipo log, com o nome que o usuário vê, e um registrador por nível
 * sobre ele.
 *
 * @returns os três registradores e o descartável que libera o canal
 */
export function criarLogDaExtensao(): LogCriado {
	const canal = window.createOutputChannel(NOME_DO_CANAL_DE_LOG, { log: true });

	return {
		registradorDeInfo: criarRegistradorDeInfo(canal),
		registradorDeAviso: criarRegistradorDeAviso(canal),
		registradorDeErro: criarRegistradorDeErro(canal),
		descartavel: canal,
	};
}
