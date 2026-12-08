import { describe, expect, it } from 'vitest';

import { calcularMargemPorColunaDeInicio } from '@/dominio/alinhamento/calcularMargemPorColunaDeInicio';

/**
 * Verifica a margem que faz a mensagem começar numa coluna: é zero quando a linha já passou dela e `undefined` com o
 * alinhamento desligado.
 */
describe('calcularMargemPorColunaDeInicio', () => {
	/**
	 * A margem é a distância da linha até a coluna de início. É zero quando a linha termina exatamente nela ou já
	 * passou, e nunca é negativa.
	 */
	it.each<{ linha: number; inicio: number; esperado: number }>([
		{ linha: 20, inicio: 50, esperado: 30 },
		{ linha: 20, inicio: 20, esperado: 0 },
		{ linha: 20, inicio: 5, esperado: 0 },
	])('linha em $linha, início em $inicio: margem $esperado', ({ linha, inicio, esperado }) => {
		expect(calcularMargemPorColunaDeInicio(linha, inicio)).toBe(esperado);
	});

	/**
	 * Sem coluna de início o alinhamento pelo início está desligado, e a função devolve `undefined` em vez de
	 * zero, para quem chama poder tentar a próxima estratégia.
	 */
	it('devolve undefined quando o alinhamento pelo início está desligado', () => {
		expect(calcularMargemPorColunaDeInicio(20, undefined)).toBeUndefined();
	});
});
