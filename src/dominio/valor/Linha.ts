import type { Marca } from './Marca';

/**
 * Índice de linha de um documento, base zero: um número inteiro maior ou igual a zero.
 *
 * É a unidade do editor e a única que circula no código; a conversão para o número mostrado ao usuário (base um)
 * acontece só em `converterLinhaParaExibicao`. Aritmética sobre uma `Linha` devolve `number` comum, de propósito: o
 * resultado não é mais uma linha garantida.
 */
export type Linha = Marca<number, 'linha'>;
