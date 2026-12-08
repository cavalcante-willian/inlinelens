import { describe, expect, it } from 'vitest';

import { tentar } from '@/dominio/resultado/tentar';

/**
 * Verifica `tentar`: sucesso com o valor, erro esperado convertido em falha (inclusive o de subclasse) e erro
 * inesperado relançado.
 */
describe('tentar', () => {
	/** Quando a operação termina, o valor dela vira sucesso. */
	it('devolve o valor da operação como sucesso', () => {
		expect(
			tentar(
				() => 42,
				SyntaxError,
				() => 'nunca',
			),
		).toEqual({ tipo: 'sucesso', valor: 42 });
	});

	/** O erro do tipo esperado vira falha, e o conversor recebe o erro original, de onde pode ler a mensagem. */
	it('converte o erro esperado em falha, entregando o erro original ao conversor', () => {
		const resultado = tentar(
			() => {
				throw new SyntaxError('mal formado');
			},
			SyntaxError,
			erro => `inválido: ${erro.message}`,
		);

		expect(resultado).toEqual({ tipo: 'falha', erro: 'inválido: mal formado' });
	});

	/** O erro de uma subclasse do tipo esperado também é convertido, como faz o `instanceof`. */
	it('aceita também um erro de uma subclasse do esperado', () => {
		class ErroEspecifico extends RangeError {}

		const resultado = tentar(
			() => {
				throw new ErroEspecifico('fora da faixa');
			},
			RangeError,
			erro => erro.message,
		);

		expect(resultado).toEqual({ tipo: 'falha', erro: 'fora da faixa' });
	});

	/**
	 * Um erro de outro tipo é relançado, sem conversão e sem embrulho: um defeito não pode ser mascarado como erro
	 * esperado.
	 */
	it('relança o erro que não é do tipo esperado, sem converter', () => {
		const inesperado = new TypeError('defeito');

		expect(() =>
			tentar(
				() => {
					throw inesperado;
				},
				SyntaxError,
				() => 'nunca',
			),
		).toThrow(inesperado);
	});
});
