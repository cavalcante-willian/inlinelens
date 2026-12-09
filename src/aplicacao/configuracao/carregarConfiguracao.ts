import { lerConfiguracaoDaExtensao } from '@/dominio/configuracao/lerConfiguracaoDaExtensao';
import { montarRegrasDeExclusao } from '@/dominio/exclusao/montarRegrasDeExclusao';

import type { ConfiguracaoCarregada } from './ConfiguracaoCarregada';
import type { DependenciasDeCarregarConfiguracao } from './DependenciasDeCarregarConfiguracao';
import { avisarErrosDeConfiguracao } from './avisarErrosDeConfiguracao';
import { registrarErrosDeConfiguracao } from './registrarErrosDeConfiguracao';

/**
 * O caso de uso de carregar a configuração: lê pela porta, valida, monta as regras de exclusão e dá conta dos erros.
 *
 * Nunca falha: uma opção inválida é ignorada, o padrão entra no lugar dela e a extensão segue funcionando. Os erros vão
 * para o log, um por linha, e para o usuário, num só aviso (que não se repete se nada mudou). Roda na ativação e a cada
 * mudança da configuração.
 *
 * @param dependencias - as portas e o filtro de que o caso de uso precisa
 * @returns a configuração validada e as regras de exclusão montadas
 */
export function carregarConfiguracao(dependencias: DependenciasDeCarregarConfiguracao): ConfiguracaoCarregada {
	const { leitor, registradorDeInfo, registradorDeAviso, notificador, filtro } = dependencias;
	const leitura = lerConfiguracaoDaExtensao(leitor.ler());
	const regras = montarRegrasDeExclusao(leitura.configuracao.exclusao);
	const erros = [...leitura.erros, ...regras.erros];

	registrarErrosDeConfiguracao(registradorDeAviso, erros);
	avisarErrosDeConfiguracao(notificador, filtro, erros);
	registradorDeInfo.info('Configuração carregada', {
		opcoesIgnoradas: erros.length,
		regrasDeExclusao: regras.valor.length,
	});

	return { configuracao: leitura.configuracao, regrasDeExclusao: regras.valor };
}
