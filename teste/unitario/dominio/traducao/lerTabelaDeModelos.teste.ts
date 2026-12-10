import { describe, expect, it } from 'vitest';

import { lerTabelaDeModelos } from '@/dominio/traducao/lerTabelaDeModelos';

/** Verifica `lerTabelaDeModelos`: só um objeto cujos valores são todos texto é uma tabela de modelos. */
describe('lerTabelaDeModelos', () => {
	/** Um objeto de textos vira a tabela, com os códigos como chaves, na ordem do objeto. */
	it('lê um objeto de textos', () => {
		const tabela = lerTabelaDeModelos({ '1005': "'{0}' expected.", '1109': 'Expression expected.' });

		expect([...(tabela ?? [])]).toStrictEqual([
			['1005', "'{0}' expected."],
			['1109', 'Expression expected.'],
		]);
	});

	/** Uma tabela vazia é uma tabela: o arquivo pode não ter nenhum modelo. */
	it('lê um objeto vazio como uma tabela vazia', () => {
		expect(lerTabelaDeModelos({})?.size).toBe(0);
	});

	/** Um só valor que não é texto recusa a tabela inteira: o arquivo não tem o formato esperado. */
	it.each<{ valor: unknown }>([{ valor: 5 }, { valor: null }, { valor: ['texto'] }, { valor: { dentro: 'texto' } }])(
		'recusa a tabela inteira quando um valor é $valor',
		({ valor }) => {
			expect(lerTabelaDeModelos({ '1': 'texto', '2': valor })).toBeUndefined();
		},
	);

	/** O que não é um objeto, como uma lista, um texto, um número ou o nulo, não é uma tabela. */
	it.each<{ bruto: unknown }>([
		{ bruto: undefined },
		{ bruto: null },
		{ bruto: 'texto' },
		{ bruto: 3 },
		{ bruto: [] },
	])('recusa o que não é um objeto: $bruto', ({ bruto }) => {
		expect(lerTabelaDeModelos(bruto)).toBeUndefined();
	});
});
