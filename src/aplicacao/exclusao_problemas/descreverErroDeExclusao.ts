import type { ErroDeExclusao } from '@/dominio/erro/ErroDeExclusao';

import { DESCRITORES_DE_ERRO_DE_EXCLUSAO } from './erro/DESCRITORES_DE_ERRO_DE_EXCLUSAO';

/**
 * Transforma um erro de exclusão no texto que o usuário lê.
 *
 * Só escolhe o texto pela variante do erro: o conteúdo de cada mensagem está em `DESCRITORES_DE_ERRO_DE_EXCLUSAO`. É
 * genérica na variante (`T`) para que o compilador ligue a variante do erro ao descritor dela, sem conversão de tipo.
 *
 * @param erro - o erro, como a exclusão o devolveu
 * @returns a mensagem para mostrar ao usuário, sem pilha de chamadas nem identificador interno
 */
export function descreverErroDeExclusao<T extends ErroDeExclusao['tipo']>(
	erro: Extract<ErroDeExclusao, { tipo: T }> & { tipo: T },
): string {
	return DESCRITORES_DE_ERRO_DE_EXCLUSAO[erro.tipo](erro);
}
