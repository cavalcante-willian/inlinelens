import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';
import type { ErroDeConfiguracao } from '@/dominio/erro/ErroDeConfiguracao';

import { montarContextoDoErroDeConfiguracao } from './montarContextoDoErroDeConfiguracao';

/**
 * Registra no log, em nível de aviso, um erro de configuração por linha.
 *
 * O log é o registro completo: todo erro aparece nele a cada carga, mesmo quando o aviso visível ao usuário é
 * suprimido por repetir o anterior.
 *
 * @param registrador - a porta de log do nível de aviso
 * @param erros - os erros da carga, ou uma lista vazia quando a configuração estava correta
 */
export function registrarErrosDeConfiguracao(
	registrador: RegistradorDeAviso,
	erros: readonly ErroDeConfiguracao[],
): void {
	erros.forEach(erro => {
		registrador.aviso('Valor de configuração ignorado', montarContextoDoErroDeConfiguracao(erro));
	});
}
