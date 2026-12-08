import { describe, expect, it } from 'vitest';

import { lerInteiroAPartirDe } from '@/dominio/configuracao/lerInteiroAPartirDe';

/**
 * Verifica o leitor de inteiro com mínimo: aceita do mínimo para cima e recusa menores, decimais, `NaN` e o que não
 * é número.
 */
describe('lerInteiroAPartirDe', () => {
	/**
	 * Aceita o inteiro a partir do mínimo, inclusive o próprio mínimo: o zero vale com mínimo 0 (numa opção de
	 * limite, `0` quer dizer sem limite) e o um vale com mínimo 1.
	 */
	it.each<{ minimo: number; bruto: number }>([
		{ minimo: 0, bruto: 0 },
		{ minimo: 0, bruto: 250 },
		{ minimo: 1, bruto: 1 },
		{ minimo: 1, bruto: 500 },
	])('aceita o inteiro a partir do mínimo $minimo: $bruto', ({ minimo, bruto }) => {
		expect(lerInteiroAPartirDe(minimo)(bruto, 'atraso.atrasoEmMs')).toEqual({ tipo: 'sucesso', valor: bruto });
	});

	/**
	 * Recusa o que está abaixo do mínimo, os decimais, `NaN`, texto, `null` e `undefined`, devolvendo o erro com o
	 * nome da opção e o valor recebido, para o aviso mostrar o que o usuário escreveu.
	 */
	it.each<{ minimo: number; bruto: unknown }>([
		{ minimo: 0, bruto: -1 },
		{ minimo: 1, bruto: 0 },
		{ minimo: 1, bruto: -3 },
		{ minimo: 0, bruto: 1.5 },
		{ minimo: 0, bruto: Number.NaN },
		{ minimo: 0, bruto: '10' },
		{ minimo: 0, bruto: null },
		{ minimo: 0, bruto: undefined },
	])('devolve OpcaoInvalida com o nome da opção e o valor recebido: mínimo $minimo, $bruto', ({ minimo, bruto }) => {
		expect(lerInteiroAPartirDe(minimo)(bruto, 'atraso.atrasoEmMs')).toEqual({
			tipo: 'falha',
			erro: { tipo: 'opcaoInvalida', opcao: 'atraso.atrasoEmMs', recebido: bruto },
		});
	});
});
