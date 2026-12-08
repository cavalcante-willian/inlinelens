import { describe, expect, it } from 'vitest';

import { calcularMargemPorColunaDeFim } from '@/dominio/alinhamento/calcularMargemPorColunaDeFim';

/**
 * Verifica a margem que faz a mensagem terminar numa coluna: desconta o tamanho e o preenchimento, é zero quando não
 * cabe e `undefined` com o alinhamento desligado.
 */
describe('calcularMargemPorColunaDeFim', () => {
	/**
	 * Para uma linha que termina na coluna 20 e uma mensagem de 10 células com preenchimento 1, a margem é a
	 * distância até a coluna de fim menos o que a mensagem ocupa (10 mais 2 de preenchimento). Cobre o fim
	 * folgado, o exato e o que não cabe, em que a margem é zero e nunca negativa.
	 */
	it.each<{ fim: number; esperado: number }>([
		{ fim: 80, esperado: 48 },
		{ fim: 32, esperado: 0 },
		{ fim: 10, esperado: 0 },
	])('mensagem de 10 células, preenchimento 1, linha em 20, fim em $fim: margem $esperado', ({ fim, esperado }) => {
		expect(calcularMargemPorColunaDeFim(20, fim, 10, 1)).toBe(esperado);
	});

	/**
	 * Sem coluna de fim o alinhamento pelo fim está desligado, e a função devolve `undefined` em vez de zero, para
	 * quem chama poder tentar a próxima estratégia.
	 */
	it('devolve undefined quando o alinhamento pelo fim está desligado', () => {
		expect(calcularMargemPorColunaDeFim(20, undefined, 10, 1)).toBeUndefined();
	});

	/** O preenchimento conta nos dois lados da mensagem: com preenchimento 4 a margem diminui 8, e não 4. */
	it('desconta o preenchimento dos dois lados', () => {
		expect(calcularMargemPorColunaDeFim(20, 80, 10, 4)).toBe(42);
	});
});
