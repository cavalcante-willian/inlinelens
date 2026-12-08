import { describe, expect, it } from 'vitest';

import { lerListaDeTextos } from '@/dominio/configuracao/lerListaDeTextos';

/**
 * Verifica a leitura de uma lista de textos: aceita só a lista em que todo item é texto, e recusa a lista inteira se
 * algum não for.
 */
describe('lerListaDeTextos', () => {
	/** Aceita a lista vazia e a lista só de textos, devolvendo-a como chegou. */
	it.each<{ bruto: string[] }>([{ bruto: [] }, { bruto: ['eslint'] }, { bruto: ['eslint', 'ts(2322)'] }])(
		'aceita uma lista só de textos: $bruto',
		({ bruto }) => {
			expect(lerListaDeTextos(bruto, 'exclusao.fontes')).toEqual({ tipo: 'sucesso', valor: bruto });
		},
	);

	/**
	 * A lista inteira é recusada se não for uma lista ou se algum item não for texto: um item errado no meio deixa
	 * a intenção do usuário ambígua, e o erro diz qual opção revisar.
	 */
	it.each<{ bruto: unknown }>([
		{ bruto: 'eslint' },
		{ bruto: ['eslint', 3] },
		{ bruto: [null] },
		{ bruto: { 0: 'eslint' } },
		{ bruto: undefined },
	])('recusa a lista inteira quando não é uma lista, ou algum item não é texto: $bruto', ({ bruto }) => {
		expect(lerListaDeTextos(bruto, 'exclusao.fontes')).toEqual({
			tipo: 'falha',
			erro: { tipo: 'opcaoInvalida', opcao: 'exclusao.fontes', recebido: bruto },
		});
	});
});
