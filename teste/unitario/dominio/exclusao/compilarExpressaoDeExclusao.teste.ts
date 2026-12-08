import { describe, expect, it } from 'vitest';

import { compilarExpressaoDeExclusao } from '@/dominio/exclusao/compilarExpressaoDeExclusao';

/**
 * Verifica a compilação da expressão de exclusão: opções `iu`, erro tipado para sintaxe inválida e relançamento do
 * erro que não é de sintaxe.
 */
describe('compilarExpressaoDeExclusao', () => {
	/**
	 * A expressão compila sem diferenciar maiúsculas de minúsculas e com Unicode (`iu`), nunca com `g` nem `y`:
	 * com essas opções o `test` dependeria do uso anterior, e a regra seria avaliada de forma diferente a cada
	 * diagnóstico.
	 */
	it('compila sem diferenciar maiúsculas, com Unicode e sem estado entre usos', () => {
		const compilacao = compilarExpressaoDeExclusao('^erro \\d+$');

		expect(compilacao.tipo).toBe('sucesso');
		expect(compilacao.tipo === 'sucesso' && compilacao.valor.flags).toBe('iu');
		expect(compilacao.tipo === 'sucesso' && compilacao.valor.test('ERRO 42')).toBe(true);
	});

	/**
	 * Sintaxe inválida (grupo aberto, classe aberta, quantificador sem alvo, propriedade Unicode inexistente) vira
	 * `ExpressaoRegularInvalida` com o texto recebido, e não uma exceção.
	 */
	it.each<{ texto: string }>([
		{ texto: '(' },
		{ texto: '[a-' },
		{ texto: '*isolado' },
		{ texto: '\\p{Inexistente}' },
	])('devolve ExpressaoRegularInvalida com o texto recebido quando não compila: "$texto"', ({ texto }) => {
		expect(compilarExpressaoDeExclusao(texto)).toEqual({
			tipo: 'falha',
			erro: { tipo: 'expressaoRegularInvalida', origem: texto },
		});
	});

	/**
	 * Um erro que não é de sintaxe é um defeito, e não uma expressão inválida do usuário: ele sobe, em vez de
	 * virar um falso erro de configuração. O teste fabrica o caso com um objeto cuja conversão em texto lança
	 * `TypeError`.
	 */
	it('não engole um erro que não é de sintaxe: ele sobe, em vez de virar um falso erro de configuração', () => {
		const queFalhaAoVirarTexto = {
			toString: (): string => {
				throw new TypeError('não vira texto');
			},
		};

		expect(() => compilarExpressaoDeExclusao(queFalhaAoVirarTexto as never)).toThrow(TypeError);
	});
});
