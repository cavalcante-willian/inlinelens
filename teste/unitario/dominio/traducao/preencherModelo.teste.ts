import { describe, expect, it } from 'vitest';

import { preencherModelo } from '@/dominio/traducao/preencherModelo';

/** Verifica `preencherModelo`: cada argumento pelo valor dado, em qualquer ordem, sem interpretar o valor. */
describe('preencherModelo', () => {
	/** Cada `{n}` é trocado pelo valor do argumento `n`. */
	it('troca cada argumento pelo seu valor', () => {
		expect(
			preencherModelo(
				"A propriedade '{0}' não existe no tipo '{1}'.",
				new Map([
					[0, 'x'],
					[1, 'A'],
				]),
			),
		).toBe("A propriedade 'x' não existe no tipo 'A'.");
	});

	/** O modelo traduzido pode usar os argumentos em outra ordem, ou repeti-los. */
	it('aceita os argumentos fora de ordem e repetidos', () => {
		expect(
			preencherModelo(
				'{1} antes de {0} e de {1}',
				new Map([
					[0, 'a'],
					[1, 'b'],
				]),
			),
		).toBe('b antes de a e de b');
	});

	/** Um valor com `$&` ou `$1` é copiado como está: o valor vem do código do usuário e não é uma instrução. */
	it('copia o valor sem interpretar sequências de substituição', () => {
		expect(preencherModelo('Tipo {0}.', new Map([[0, '$& e $1 e $$']]))).toBe('Tipo $& e $1 e $$.');
	});

	/** Um modelo sem argumentos volta igual. */
	it('devolve um modelo sem argumentos como está', () => {
		expect(preencherModelo('Expressão esperada.', new Map())).toBe('Expressão esperada.');
	});

	/** Se o modelo usa um argumento sem valor, ele não serve a este texto. */
	it('devolve a ausência quando falta o valor de um argumento do modelo', () => {
		expect(preencherModelo('{0} e {1}', new Map([[0, 'a']]))).toBeUndefined();
	});

	/** Valores que sobram, que o modelo não usa, são ignorados. */
	it('ignora valores que o modelo não usa', () => {
		expect(
			preencherModelo(
				'Só {1}.',
				new Map([
					[0, 'a'],
					[1, 'b'],
				]),
			),
		).toBe('Só b.');
	});
});
