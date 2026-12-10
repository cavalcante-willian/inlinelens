import { describe, expect, it } from 'vitest';

import { acharProximaParte } from '@/dominio/traducao/acharProximaParte';

/** Verifica `acharProximaParte`: onde um trecho fixo começa, com ao menos um caractere para o argumento antes dele. */
describe('acharProximaParte', () => {
	/** O trecho é achado a partir do começo do argumento, depois do primeiro caractere dele. */
	it('acha o trecho depois do argumento', () => {
		expect(acharProximaParte('A xyz B', ' B', 2, 7)).toBe(5);
	});

	/** O argumento não pode ser vazio, então um trecho que começa onde o argumento começa não serve. */
	it('não aceita o trecho na posição em que o argumento começa', () => {
		expect(acharProximaParte('A B', ' B', 1, 3)).toBeUndefined();
	});

	/** Com o argumento de um caractere, o trecho logo depois dele serve. */
	it('aceita o trecho logo depois de um argumento de um caractere', () => {
		expect(acharProximaParte('A x B', ' B', 2, 5)).toBe(3);
	});

	/** Entre as ocorrências, vale a primeira possível: o argumento fica o mais curto. */
	it('escolhe a primeira ocorrência possível', () => {
		expect(acharProximaParte('x B y B z', ' B', 0, 9)).toBe(1);
	});

	/** Um trecho que não aparece no texto não é achado. */
	it('devolve a ausência quando o trecho não aparece', () => {
		expect(acharProximaParte('A xyz', ' B', 1, 5)).toBeUndefined();
	});

	/** O trecho tem de caber antes do limite, onde começa o trecho final do modelo. */
	it('devolve a ausência quando o trecho passa do limite', () => {
		expect(acharProximaParte('A x B y', ' B', 1, 4)).toBeUndefined();
	});
});
