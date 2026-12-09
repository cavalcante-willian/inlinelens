import { observarMudancaDeConfiguracao } from '@/adaptadores/vscode/eventos/observarMudancaDeConfiguracao';
import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';
import { FiltroDeAvisoRepetido } from '@/aplicacao/configuracao/FiltroDeAvisoRepetido';

import { NOME_DA_SECAO_DE_CONFIGURACAO } from './NOME_DA_SECAO_DE_CONFIGURACAO';
import { criarLogDaExtensao } from './criarLogDaExtensao';
import { criarReiniciavel } from './criarReiniciavel';
import { juntarDescartaveis } from './juntarDescartaveis';
import { montarAtualizacao } from './montarAtualizacao';

/**
 * Monta a extensão: cria o que vive o tempo todo, o log e o filtro de aviso, monta o que depende da configuração e o
 * monta de novo quando a configuração muda.
 *
 * O log e o filtro ficam fora do que é remontado: o canal de saída não pode ser recriado a cada mudança, e o filtro
 * existe justamente para lembrar o aviso de uma montagem para a outra.
 *
 * @returns o descartável que desmonta tudo, na ordem inversa da montagem
 */
export function montarExtensao(): Descartavel {
	const log = criarLogDaExtensao();
	const filtro = new FiltroDeAvisoRepetido();
	const atualizacao = criarReiniciavel(() => montarAtualizacao(log, filtro));
	const observador = observarMudancaDeConfiguracao({
		secao: NOME_DA_SECAO_DE_CONFIGURACAO,
		aoMudar: atualizacao.reiniciar,
		registradorDeErro: log.registradorDeErro,
	});

	return juntarDescartaveis([log.descartavel, atualizacao.descartavel, observador]);
}
