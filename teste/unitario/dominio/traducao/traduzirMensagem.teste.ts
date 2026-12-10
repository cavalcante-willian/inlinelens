import { describe, expect, it } from 'vitest';

import { traduzirMensagem } from '@/dominio/traducao/traduzirMensagem';

import { construirCatalogo } from '@teste/fixtures/traducao/construirCatalogo';

/** O catálogo dos casos: os modelos de uma mensagem encadeada de tipos incompatíveis do TypeScript. */
const CATALOGO = construirCatalogo([
	['1005', "'{0}' expected.", "'{0}' esperado."],
	['2322', "Type '{0}' is not assignable to type '{1}'.", "O tipo '{0}' não pode ser atribuído ao tipo '{1}'."],
	['2326', "Types of property '{0}' are incompatible.", "Os tipos da propriedade '{0}' são incompatíveis."],
]);

/** Verifica `traduzirMensagem`: linha por linha, trocando as que um modelo traduz e deixando as demais como vieram. */
describe('traduzirMensagem', () => {
	/** Uma mensagem de uma linha é traduzida pelo modelo do código. */
	it('traduz uma mensagem de uma linha', () => {
		expect(traduzirMensagem(CATALOGO, '1005', "'}' expected.")).toBe("'}' esperado.");
	});

	/** Uma mensagem encadeada tem uma linha por nível, com recuo, e cada linha é traduzida pelo seu modelo. */
	it('traduz cada linha de uma mensagem encadeada, mantendo o recuo', () => {
		const original = [
			"Type '{ x: string; }' is not assignable to type 'A'.",
			"  Types of property 'x' are incompatible.",
			"    Type 'string' is not assignable to type 'number'.",
		].join('\n');

		expect(traduzirMensagem(CATALOGO, '2322', original)).toBe(
			[
				"O tipo '{ x: string; }' não pode ser atribuído ao tipo 'A'.",
				"  Os tipos da propriedade 'x' são incompatíveis.",
				"    O tipo 'string' não pode ser atribuído ao tipo 'number'.",
			].join('\n'),
		);
	});

	/** A linha que nenhum modelo traduz fica como veio: a mensagem sai meio traduzida, e nunca com tradução errada. */
	it('deixa como veio a linha que nenhum modelo traduz', () => {
		const original = ["'}' expected.", '  Uma linha que o catálogo não conhece.'].join('\n');

		expect(traduzirMensagem(CATALOGO, '1005', original)).toBe(
			["'}' esperado.", '  Uma linha que o catálogo não conhece.'].join('\n'),
		);
	});

	/** Sem nenhuma linha traduzida, a mensagem volta igual. */
	it('devolve a mensagem igual quando nenhuma linha é traduzida', () => {
		expect(traduzirMensagem(CATALOGO, '1005', 'Outra coisa.\n  E outra.')).toBe('Outra coisa.\n  E outra.');
	});

	/** Sem código, as linhas ainda são achadas pelo texto. */
	it('traduz pelo texto quando o diagnóstico não tem código', () => {
		expect(traduzirMensagem(CATALOGO, undefined, "'}' expected.")).toBe("'}' esperado.");
	});

	/** Uma mensagem vazia continua vazia. */
	it('devolve uma mensagem vazia como está', () => {
		expect(traduzirMensagem(CATALOGO, '1005', '')).toBe('');
	});

	/** As linhas vazias entre as linhas da mensagem são mantidas. */
	it('mantém as linhas vazias da mensagem', () => {
		expect(traduzirMensagem(CATALOGO, '1005', "'}' expected.\n\n'x' expected.")).toBe(
			"'}' esperado.\n\n'x' esperado.",
		);
	});
});
