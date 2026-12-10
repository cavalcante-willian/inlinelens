import { describe, expect, it } from 'vitest';

import { LIMITE_DE_TEXTO_PARA_TRADUCAO } from '@/dominio/traducao/LIMITE_DE_TEXTO_PARA_TRADUCAO';
import { traduzirLinha } from '@/dominio/traducao/traduzirLinha';

import { construirCatalogo } from '@teste/fixtures/traducao/construirCatalogo';

/** O catálogo dos casos: três modelos de códigos diferentes, como os do TypeScript. */
const CATALOGO = construirCatalogo([
	['1005', "'{0}' expected.", "'{0}' esperado."],
	['2322', "Type '{0}' is not assignable to type '{1}'.", "O tipo '{0}' não pode ser atribuído ao tipo '{1}'."],
	['2326', "Types of property '{0}' are incompatible.", "Os tipos da propriedade '{0}' são incompatíveis."],
]);

/** Verifica `traduzirLinha`: o modelo do código primeiro, a busca em todo o catálogo depois, e o recuo mantido. */
describe('traduzirLinha', () => {
	/** A primeira linha de uma mensagem tem o código do diagnóstico, que acha o modelo. */
	it('traduz pelo modelo do código do diagnóstico', () => {
		expect(traduzirLinha(CATALOGO, '1005', "'}' expected.")).toBe("'}' esperado.");
	});

	/** O recuo das linhas de continuação é parte da forma da mensagem, e fica como veio. */
	it('mantém o recuo da linha', () => {
		expect(traduzirLinha(CATALOGO, '1005', "    '}' expected.")).toBe("    '}' esperado.");
		expect(traduzirLinha(CATALOGO, '1005', "\t'}' expected.")).toBe("\t'}' esperado.");
	});

	/** As linhas de continuação têm outros códigos, que o editor não informa: o modelo é achado pelo texto. */
	it('acha pelo texto o modelo de uma linha cujo código não é o do diagnóstico', () => {
		expect(traduzirLinha(CATALOGO, '2322', "  Types of property 'x' are incompatible.")).toBe(
			"  Os tipos da propriedade 'x' são incompatíveis.",
		);
	});

	/** Sem código, só a busca pelo texto é possível. */
	it('traduz pelo texto quando o diagnóstico não tem código', () => {
		expect(traduzirLinha(CATALOGO, undefined, "'}' expected.")).toBe("'}' esperado.");
	});

	/** Um código que o catálogo não tem não impede a busca pelo texto. */
	it('traduz pelo texto quando o catálogo não tem o código', () => {
		expect(traduzirLinha(CATALOGO, '9999', "'}' expected.")).toBe("'}' esperado.");
	});

	/** Se o modelo do código não casa com a linha, a linha pode ser de outro modelo, que a busca acha. */
	it('cai na busca quando o modelo do código não casa com a linha', () => {
		expect(traduzirLinha(CATALOGO, '1005', "Type 'a' is not assignable to type 'b'.")).toBe(
			"O tipo 'a' não pode ser atribuído ao tipo 'b'.",
		);
	});

	/** O código vem do editor e pode ser qualquer texto: o que um objeto comum responderia não vira modelo. */
	it('não confunde um código como `constructor` com um modelo', () => {
		expect(traduzirLinha(CATALOGO, 'constructor', "'}' expected.")).toBe("'}' esperado.");
		expect(traduzirLinha(CATALOGO, '__proto__', 'Outra coisa.')).toBeUndefined();
	});

	/** Se mais de um modelo traduz a linha, a busca não escolhe: a linha fica como veio, em vez da tradução errada. */
	it('devolve a ausência quando mais de um modelo traduz a linha, sem o código para decidir', () => {
		const ambiguo = construirCatalogo([
			['1', "'{0}' expected.", "'{0}' esperado."],
			['2', '{0} expected.', '{0} esperado(a).'],
		]);

		expect(traduzirLinha(ambiguo, undefined, "'}' expected.")).toBeUndefined();
	});

	/** O código decide quando a busca seria ambígua: o modelo do código é o que vale. */
	it('usa o modelo do código quando a busca seria ambígua', () => {
		const ambiguo = construirCatalogo([
			['1', "'{0}' expected.", "'{0}' esperado."],
			['2', '{0} expected.', '{0} esperado(a).'],
		]);

		expect(traduzirLinha(ambiguo, '1', "'}' expected.")).toBe("'}' esperado.");
	});

	/** Uma linha que nenhum modelo reconhece não é traduzida. */
	it('devolve a ausência quando nenhum modelo traduz a linha', () => {
		expect(traduzirLinha(CATALOGO, '1005', 'Uma mensagem qualquer.')).toBeUndefined();
	});

	/** Um catálogo vazio não traduz nada. */
	it('devolve a ausência com um catálogo vazio', () => {
		expect(traduzirLinha(new Map(), '1005', "'}' expected.")).toBeUndefined();
	});

	/** Uma linha maior que o limite fica como veio, mesmo que um modelo a traduzisse. */
	it('devolve a ausência para uma linha maior que o limite', () => {
		const longa = `'${'x'.repeat(LIMITE_DE_TEXTO_PARA_TRADUCAO)}' expected.`;
		const curta = `'${'x'.repeat(20)}' expected.`;

		expect(traduzirLinha(CATALOGO, '1005', longa)).toBeUndefined();
		expect(traduzirLinha(CATALOGO, '1005', curta)).toBe(`'${'x'.repeat(20)}' esperado.`);
	});

	/** Uma linha só de espaços não tem texto a traduzir. */
	it('devolve a ausência para uma linha vazia', () => {
		expect(traduzirLinha(CATALOGO, '1005', '')).toBeUndefined();
		expect(traduzirLinha(CATALOGO, '1005', '   ')).toBeUndefined();
	});
});
