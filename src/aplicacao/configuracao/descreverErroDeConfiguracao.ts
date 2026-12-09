import type { ErroDeConfiguracao } from '@/dominio/erro/ErroDeConfiguracao';

import { DESCRITORES_DE_ERRO_DE_CONFIGURACAO } from './erro/DESCRITORES_DE_ERRO_DE_CONFIGURACAO';

/**
 * Transforma um erro de configuração no texto que o usuário lê.
 *
 * Só escolhe o texto pela variante do erro: o conteúdo de cada mensagem está em
 * `DESCRITORES_DE_ERRO_DE_CONFIGURACAO`. É genérica na variante (`T`) para que o compilador ligue a variante do erro ao
 * descritor dela, sem conversão de tipo.
 *
 * @param erro - o erro, como a leitura da configuração o devolveu
 * @returns a mensagem para mostrar ao usuário, sem pilha de chamadas nem identificador interno
 */
export function descreverErroDeConfiguracao<T extends ErroDeConfiguracao['tipo']>(
	erro: Extract<ErroDeConfiguracao, { tipo: T }> & { tipo: T },
): string {
	return DESCRITORES_DE_ERRO_DE_CONFIGURACAO[erro.tipo](erro);
}
