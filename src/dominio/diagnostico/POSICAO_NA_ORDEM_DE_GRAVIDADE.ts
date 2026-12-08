import type { Severidade } from './Severidade';

/**
 * A posição de cada severidade na ordem de gravidade: quanto menor o número, mais grave. Ordenar por este valor, em
 * ordem crescente, põe o erro antes do aviso, o aviso antes da informação e a informação antes da dica.
 */
export const POSICAO_NA_ORDEM_DE_GRAVIDADE: Readonly<Record<Severidade, number>> = {
	erro: 0,
	aviso: 1,
	informacao: 2,
	dica: 3,
};
