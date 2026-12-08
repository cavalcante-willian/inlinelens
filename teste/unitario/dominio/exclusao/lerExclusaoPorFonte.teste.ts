import { describe, expect, it } from 'vitest';

import { lerExclusaoPorFonte } from '@/dominio/exclusao/lerExclusaoPorFonte';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';

/**
 * Verifica a leitura de `fonte` e `fonte(codigo)`: espaços ignorados, código vazio tratado como ausente e
 * `ExclusaoSemFonte` quando não há fonte.
 */
describe('lerExclusaoPorFonte', () => {
	/** O texto só com a fonte vira a regra da fonte inteira. */
	it('lê só a fonte e exclui todo diagnóstico dela', () => {
		const leitura = lerExclusaoPorFonte('eslint');

		expect(leitura.tipo).toBe('sucesso');
		expect(
			leitura.tipo === 'sucesso' && leitura.valor.exclui(construirDiagnostico({ fonte: 'eslint', codigo: 'x' })),
		).toBe(true);
	});

	/** O texto `fonte(codigo)` vira a regra de fonte e código, que só exclui aquele código. */
	it('lê a fonte e o código e exclui só aquele código', () => {
		const leitura = lerExclusaoPorFonte('eslint(padded-blocks)');
		const exclui = (codigo: string): boolean =>
			leitura.tipo === 'sucesso' && leitura.valor.exclui(construirDiagnostico({ fonte: 'eslint', codigo }));

		expect(exclui('padded-blocks')).toBe(true);
		expect(exclui('semi')).toBe(false);
	});

	/** Os espaços em volta da fonte e do código são ignorados, e o resultado é o mesmo do texto sem eles. */
	it.each<{ texto: string }>([{ texto: '  eslint ( padded-blocks ) ' }, { texto: 'eslint(padded-blocks)' }])(
		'ignora os espaços em volta da fonte e do código: "$texto"',
		({ texto }) => {
			const leitura = lerExclusaoPorFonte(texto);

			expect(
				leitura.tipo === 'sucesso' &&
					leitura.valor.exclui(construirDiagnostico({ fonte: 'eslint', codigo: 'padded-blocks' })),
			).toBe(true);
		},
	);

	/**
	 * Texto vazio, só de espaços, só o código entre parênteses ou com parênteses vazios não tem fonte: devolve o
	 * erro com o texto recebido.
	 */
	it.each<{ texto: string }>([{ texto: '' }, { texto: '   ' }, { texto: '(padded-blocks)' }, { texto: 'eslint()' }])(
		'devolve ExclusaoSemFonte com o texto recebido quando não há fonte: "$texto"',
		({ texto }) => {
			expect(lerExclusaoPorFonte(texto)).toEqual({
				tipo: 'falha',
				erro: { tipo: 'exclusaoSemFonte', origem: texto },
			});
		},
	);

	/** Um código só de espaços entre parênteses é tratado como ausente, e a regra é a da fonte inteira. */
	it('trata um código só de espaços como ausente, e exclui a fonte inteira', () => {
		const leitura = lerExclusaoPorFonte('eslint(   )');

		expect(
			leitura.tipo === 'sucesso' && leitura.valor.exclui(construirDiagnostico({ fonte: 'eslint', codigo: 'x' })),
		).toBe(true);
	});
});
