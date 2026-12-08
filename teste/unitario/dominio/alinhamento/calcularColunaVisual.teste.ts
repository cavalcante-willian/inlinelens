import { describe, expect, it } from 'vitest';

import { calcularColunaVisual } from '@/dominio/alinhamento/calcularColunaVisual';

/**
 * Verifica a coluna visual de um texto: tabulação expandida até o próximo múltiplo da largura e emoji contado como
 * duas células.
 */
describe('calcularColunaVisual', () => {
	/**
	 * A tabulação não ocupa uma célula: avança até o próximo múltiplo da largura, então ocupa de uma a `largura`
	 * células conforme a coluna em que cai. A tabela cobre a tabulação no início, no meio, depois de uma coluna
	 * exata e em sequência.
	 */
	it.each<{ texto: string; largura: number; esperado: number }>([
		{ texto: '', largura: 4, esperado: 0 },
		{ texto: 'foo', largura: 4, esperado: 3 },
		{ texto: '\tfoo', largura: 4, esperado: 7 },
		{ texto: 'a\tb', largura: 4, esperado: 5 },
		{ texto: 'abcd\te', largura: 4, esperado: 9 },
		{ texto: '\t\t', largura: 2, esperado: 4 },
		{ texto: 'ab\tc', largura: 8, esperado: 9 },
	])(
		'expande a tabulação até o próximo múltiplo da largura: "$texto" com largura $largura ocupa $esperado colunas',
		({ texto, largura, esperado }) => {
			expect(calcularColunaVisual(texto, largura)).toBe(esperado);
		},
	);

	/**
	 * O emoji é um par substituto em UTF-16 e conta duas células, a medida com que o editor posiciona a mensagem;
	 * contá-lo como uma desalinharia as mensagens das linhas que o têm.
	 */
	it('conta um emoji como duas células, que é o que ele ocupa na tela', () => {
		expect(calcularColunaVisual('a😀b', 4)).toBe(4);
	});
});
