import { describe, expect, it } from 'vitest';

import { casarComModelo } from '@/dominio/traducao/casarComModelo';
import { compilarModelo } from '@/dominio/traducao/compilarModelo';

/**
 * Casa um texto com um modelo dado em inglês, e devolve os argumentos como uma lista de pares.
 *
 * @param modelo - o modelo original, com argumentos `{n}`
 * @param texto - o texto a casar
 * @returns os pares `[número, valor]`, ou `undefined` quando o texto não casa
 */
function casar(modelo: string, texto: string): readonly (readonly [number, string])[] | undefined {
	const argumentos = casarComModelo(compilarModelo(modelo, ''), texto);

	return argumentos === undefined ? undefined : [...argumentos];
}

/** Verifica `casarComModelo`: o valor de cada argumento quando o texto casa com o modelo, ou a ausência. */
describe('casarComModelo', () => {
	/** Um modelo sem argumentos casa só com o texto igual. */
	it('casa um modelo sem argumentos só com o texto igual', () => {
		expect(casar('Expression expected.', 'Expression expected.')).toStrictEqual([]);
		expect(casar('Expression expected.', 'Expression expected')).toBeUndefined();
	});

	/** O argumento é o que está entre o começo e o fim fixos do modelo. */
	it('lê um argumento entre trechos fixos', () => {
		expect(casar("'{0}' expected.", "'}' expected.")).toStrictEqual([[0, '}']]);
	});

	/** Cada argumento é lido pelo número que o modelo lhe dá, e não pela ordem em que aparece. */
	it('lê vários argumentos, pelo número que o modelo usa', () => {
		expect(
			casar("Type '{0}' is not assignable to type '{1}'.", "Type 'string' is not assignable to type 'number'."),
		).toStrictEqual([
			[0, 'string'],
			[1, 'number'],
		]);
		expect(casar('{1} before {0}', 'x before y')).toStrictEqual([
			[1, 'x'],
			[0, 'y'],
		]);
	});

	/** Um argumento pode conter o texto do trecho fixo que o segue: vale o primeiro que deixa o resto casar. */
	it('lê o argumento mais curto que deixa o resto do texto casar', () => {
		expect(casar('A {0} B {1}.', 'A x B y B z.')).toStrictEqual([
			[0, 'x'],
			[1, 'y B z'],
		]);
	});

	/** Os caracteres que uma expressão regular trataria como especiais, no modelo, são literais. */
	it('trata como literais os caracteres especiais do modelo', () => {
		expect(casar('Use (a|b)[0]* of {0}?', 'Use (a|b)[0]* of x?')).toStrictEqual([[0, 'x']]);
		expect(casar('Use (a|b)[0]* of {0}?', 'Use a[0]* of x?')).toBeUndefined();
	});

	/** O texto tem de começar pelo primeiro trecho fixo. */
	it('não casa quando o texto não começa pelo trecho inicial do modelo', () => {
		expect(casar("Type '{0}' is bad.", "Kind 'x' is bad.")).toBeUndefined();
	});

	/** O texto tem de terminar pelo último trecho fixo. */
	it('não casa quando o texto não termina pelo trecho final do modelo', () => {
		expect(casar("Type '{0}' is bad.", "Type 'x' is bad!")).toBeUndefined();
	});

	/** Um argumento vazio não casa: os argumentos dos modelos são sempre algum texto. */
	it('não casa quando um argumento ficaria vazio', () => {
		expect(casar("'{0}' expected.", "'' expected.")).toBeUndefined();
		expect(casar('{0}{1}', 'x')).toBeUndefined();
	});

	/** O começo e o fim fixos do modelo não podem usar os mesmos caracteres do texto. */
	it('não casa quando o texto é curto demais para o começo, o fim e os argumentos', () => {
		expect(casar("'{0}'", "'")).toBeUndefined();
	});

	/** Se um trecho do meio não aparece, o texto não casa, mesmo que os demais apareçam. */
	it('não casa quando um trecho do meio do modelo não aparece no texto', () => {
		expect(casar('A {0} B {1} C {2}.', 'A x C y C z.')).toBeUndefined();
		expect(casar('A {0} B {1} C {2}.', 'A x B y D z.')).toBeUndefined();
	});

	/** Uma busca que já falhou num trecho do meio não é retomada nos seguintes. */
	it('não casa quando o primeiro de dois trechos do meio falta', () => {
		expect(casar('{0}|{1}|{2}', 'abc')).toBeUndefined();
	});

	/** Um texto longo que não casa termina na hora: a busca não retrocede, e não trava com vários argumentos. */
	it('termina com um texto longo que não casa, num modelo com vários argumentos', () => {
		expect(casar('{0}x{1}x{2}x{3}y', 'a'.repeat(20_000))).toBeUndefined();
		expect(casar('{0}x{1}x{2}x{3}y', 'ax'.repeat(10_000))).toBeUndefined();
	});
});
