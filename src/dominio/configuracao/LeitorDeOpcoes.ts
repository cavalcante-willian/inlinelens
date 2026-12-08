import type { Resultado } from '@/dominio/resultado/Resultado';

import type { ValorComErros } from './ValorComErros';

/**
 * Lê as opções de um grupo já fixado: cada chamada lê uma opção pelo nome dela e devolve o valor utilizável com os
 * erros da leitura.
 *
 * O leitor recebido valida o valor presente e recebe, junto dele, o nome completo da opção (`grupo.chave`) para o erro.
 */
export type LeitorDeOpcoes = <T, E>(
	chave: string,
	leitor: (bruto: unknown, opcao: string) => Resultado<T, E>,
	padrao: T,
) => ValorComErros<T, E>;
