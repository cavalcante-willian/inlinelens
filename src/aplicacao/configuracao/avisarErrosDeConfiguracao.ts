import type { NotificadorDeAviso } from '@/aplicacao/portas/notificacao/NotificadorDeAviso';
import type { ErroDeConfiguracao } from '@/dominio/erro/ErroDeConfiguracao';

import type { FiltroDeAvisoRepetido } from './FiltroDeAvisoRepetido';
import { descreverErroDeConfiguracao } from './descreverErroDeConfiguracao';
import { montarAvisosDeConfiguracao } from './montarAvisosDeConfiguracao';

/**
 * Mostra ao usuário os erros de uma carga da configuração: um só aviso por carga, e nenhum quando o conjunto de erros
 * é o mesmo da carga anterior.
 *
 * Descreve cada erro em português, deixa o filtro dizer o que é novo, junta o novo num aviso e o entrega à porta de
 * notificação. A aplicação decide quando e o que dizer; como o editor mostra, e o atalho para abrir as configurações,
 * é do adaptador. O filtro chega pronto, de modo que quem o cria decide o ciclo de vida do que é lembrado.
 *
 * @param notificador - a porta de notificação do nível de aviso
 * @param filtro - o filtro que suprime o conjunto de erros repetido; um por quem avisa
 * @param erros - os erros da carga, ou uma lista vazia quando a configuração estava correta
 */
export function avisarErrosDeConfiguracao(
	notificador: NotificadorDeAviso,
	filtro: FiltroDeAvisoRepetido,
	erros: readonly ErroDeConfiguracao[],
): void {
	const novos = filtro.filtrar(erros.map(erro => descreverErroDeConfiguracao(erro)));
	montarAvisosDeConfiguracao(novos).forEach(aviso => {
		notificador.avisar(aviso);
	});
}
