import { describe, expect, it } from 'vitest';

import type { ParametrosDeAlinhamento } from '@/dominio/alinhamento/ParametrosDeAlinhamento';
import { calcularMargemDeAlinhamento } from '@/dominio/alinhamento/calcularMargemDeAlinhamento';

/** Medidas de uma linha sem nenhum alinhamento ligado, base que cada teste sobrescreve só no que importa. */
const BASE: ParametrosDeAlinhamento = {
	colunaVisualDaLinha: 20,
	colunaDeInicio: undefined,
	colunaDeFim: undefined,
	tamanhoDaMensagem: 10,
	margemMinima: 2,
	preenchimentoHorizontal: 1,
};

/**
 * Verifica a escolha da estratégia de alinhamento (o início antes do fim), a ausência de alinhamento e a margem
 * mínima.
 */
describe('calcularMargemDeAlinhamento', () => {
	/**
	 * Sem coluna de início nem de fim o alinhamento está desligado, e a mensagem fica à margem mínima do fim da
	 * linha.
	 */
	it('devolve a margem mínima quando nenhum alinhamento está ligado', () => {
		expect(calcularMargemDeAlinhamento(BASE)).toBe(2);
	});

	/**
	 * Com a coluna de início, a margem é a distância até ela. Cobre a linha curta, a que termina quase na coluna,
	 * a que termina exatamente nela e a que já passou: nos dois últimos casos vale a margem mínima.
	 */
	it.each<{ inicio: number; esperado: number }>([
		{ inicio: 50, esperado: 30 },
		{ inicio: 22, esperado: 2 },
		{ inicio: 20, esperado: 2 },
		{ inicio: 5, esperado: 2 },
	])('começa a mensagem na coluna $inicio: margem $esperado', ({ inicio, esperado }) => {
		expect(calcularMargemDeAlinhamento({ ...BASE, colunaDeInicio: inicio })).toBe(esperado);
	});

	/**
	 * Com a coluna de fim, a margem desconta o tamanho da mensagem e o preenchimento dos dois lados. Se a mensagem
	 * não cabe antes da coluna, vale a margem mínima.
	 */
	it.each<{ fim: number; esperado: number }>([
		{ fim: 80, esperado: 48 },
		{ fim: 33, esperado: 2 },
		{ fim: 10, esperado: 2 },
	])('termina a mensagem na coluna $fim: margem $esperado', ({ fim, esperado }) => {
		expect(calcularMargemDeAlinhamento({ ...BASE, colunaDeFim: fim })).toBe(esperado);
	});

	/** Com as duas colunas definidas vale a de início, e o resultado é o mesmo de definir só ela. */
	it('prefere a coluna de início quando as duas estão definidas', () => {
		expect(calcularMargemDeAlinhamento({ ...BASE, colunaDeInicio: 50, colunaDeFim: 80 })).toBe(30);
	});

	/** A margem mínima é um piso: mesmo quando o alinhamento pediria menos, a mensagem nunca encosta no código. */
	it('nunca devolve menos que a margem mínima, mesmo quando o alinhamento pede menos', () => {
		expect(calcularMargemDeAlinhamento({ ...BASE, colunaDeInicio: 21, margemMinima: 6 })).toBe(6);
	});
});
