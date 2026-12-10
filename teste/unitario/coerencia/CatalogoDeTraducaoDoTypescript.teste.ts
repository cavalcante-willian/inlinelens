import { describe, expect, it } from 'vitest';

import type { CatalogoDeTraducao } from '@/dominio/traducao/CatalogoDeTraducao';
import { compilarModelo } from '@/dominio/traducao/compilarModelo';
import { traduzirLinha } from '@/dominio/traducao/traduzirLinha';
import { traduzirMensagem } from '@/dominio/traducao/traduzirMensagem';

import { lerModelosOriginaisDoTypescript } from '@teste/fixtures/traducao/lerModelosOriginaisDoTypescript';
import { lerModelosTraduzidosDoTypescript } from '@teste/fixtures/traducao/lerModelosTraduzidosDoTypescript';
import { serializarModelos } from '@teste/fixtures/traducao/serializarModelos';

/** Os modelos em inglês do TypeScript instalado, por código. */
const ORIGINAIS = lerModelosOriginaisDoTypescript();

/** Os modelos em português (Brasil) do TypeScript instalado, por código. */
const TRADUZIDOS_PT_BR = lerModelosTraduzidosDoTypescript('pt-br');

/** Os modelos em português por código, para achar o de um código. */
const TRADUZIDO_POR_CODIGO = new Map(TRADUZIDOS_PT_BR);

/** O catálogo de português, montado como a extensão o montará: um modelo compilado por código traduzido. */
const CATALOGO_PT_BR: CatalogoDeTraducao = new Map(
	ORIGINAIS.flatMap(([codigo, original]) => {
		const traduzido = TRADUZIDO_POR_CODIGO.get(codigo);

		return traduzido === undefined ? [] : [[String(codigo), compilarModelo(original, traduzido)] as const];
	}),
);

/**
 * Preenche os argumentos de um modelo com valores de amostra, `valor0`, `valor1`..., para obter um texto como o que a
 * fonte publicaria.
 *
 * @param modelo - o modelo com argumentos `{n}`
 * @returns o texto com cada argumento trocado
 */
function instanciar(modelo: string): string {
	return modelo.replace(/\{(\d+)\}/gu, (_argumento, indice: string) => `valor${indice}`);
}

/** Um texto de amostra de cada modelo traduzido, com o que a tradução oficial dele resulta nele. */
const AMOSTRAS = ORIGINAIS.flatMap(([codigo, original]) => {
	const traduzido = TRADUZIDO_POR_CODIGO.get(codigo);

	return traduzido === undefined
		? []
		: [{ codigo: String(codigo), texto: instanciar(original), esperado: instanciar(traduzido) }];
});

/**
 * Verifica o catálogo de tradução do TypeScript: os arquivos do catálogo estão em dia com o compilador instalado, e o
 * tradutor traduz com eles cada modelo do compilador, sem nunca traduzir errado.
 *
 * Os arquivos são gerados por este próprio teste (`pnpm run gerar:traducao`). Sem o `--update`, o teste falha quando um
 * arquivo difere do que o compilador instalado produz, e é assim que a atualização do `typescript` avisa que o catálogo
 * ficou defasado.
 */
describe('CatalogoDeTraducaoDoTypescript', () => {
	/** O catálogo em inglês é o do compilador instalado: se ele mudou, o arquivo precisa ser gerado de novo. */
	it('tem os modelos em inglês do compilador instalado', async () => {
		await expect(serializarModelos(ORIGINAIS)).toMatchFileSnapshot('../../../catalogos/typescript/original.json');
	});

	/** O catálogo em português é a tabela oficial do compilador instalado. */
	it('tem os modelos em português (Brasil) do compilador instalado', async () => {
		await expect(serializarModelos(TRADUZIDOS_PT_BR)).toMatchFileSnapshot(
			'../../../catalogos/typescript/pt-br.json',
		);
	});

	/** Uma tradução sem o modelo em inglês correspondente não serviria a nada: o tradutor parte do original. */
	it('só traduz modelos que existem em inglês', () => {
		const codigosEmIngles = new Set(ORIGINAIS.map(([codigo]) => codigo));

		expect(TRADUZIDOS_PT_BR.filter(([codigo]) => !codigosEmIngles.has(codigo))).toStrictEqual([]);
	});

	/** Quase todos os modelos têm tradução; os poucos sem ela ficam em inglês, e a lista deles está à vista. */
	it('traduz quase todos os modelos do compilador', () => {
		expect(AMOSTRAS.length).toBeGreaterThan(ORIGINAIS.length - 10);
	});

	/** Com o código do diagnóstico, o tradutor traduz cada modelo do compilador exatamente como a tabela oficial. */
	it('traduz pelo código cada modelo do compilador, com argumentos de amostra', () => {
		const falhas = AMOSTRAS.filter(
			amostra => traduzirLinha(CATALOGO_PT_BR, amostra.codigo, amostra.texto) !== amostra.esperado,
		).map(amostra => amostra.codigo);

		expect(falhas).toStrictEqual([]);
	});

	/**
	 * Sem o código, o tradutor procura pelo texto, e a garantia é a de que nunca traduz errado: ou acha a tradução do
	 * modelo certo, ou deixa o texto como veio.
	 */
	it('nunca traduz errado quando procura só pelo texto', () => {
		const erradas = AMOSTRAS.filter(amostra => {
			const traduzida = traduzirLinha(CATALOGO_PT_BR, undefined, amostra.texto);

			return traduzida !== undefined && traduzida !== amostra.esperado;
		}).map(amostra => amostra.codigo);

		expect(erradas).toStrictEqual([]);
	});

	/** A busca só pelo texto acha a tradução da grande maioria dos modelos; o resto é o ambíguo, que fica em inglês. */
	it('acha pelo texto a tradução da grande maioria dos modelos', () => {
		const achadas = AMOSTRAS.filter(
			amostra => traduzirLinha(CATALOGO_PT_BR, undefined, amostra.texto) === amostra.esperado,
		);

		expect(achadas.length / AMOSTRAS.length).toBeGreaterThan(0.95);
	});

	/** Uma mensagem encadeada de verdade, de tipos incompatíveis, sai traduzida em todas as linhas. */
	it('traduz uma mensagem encadeada de atribuição incompatível', () => {
		const mensagem = [
			"Type '{ x: string; y: { z: number; }; }' is not assignable to type 'A'.",
			"  Types of property 'x' are incompatible.",
			"    Type 'string' is not assignable to type 'number'.",
		].join('\n');

		expect(traduzirMensagem(CATALOGO_PT_BR, '2322', mensagem)).toBe(
			[
				"O tipo '{ x: string; y: { z: number; }; }' não pode ser atribuído ao tipo 'A'.",
				"  Tipos de propriedade 'x' são incompatíveis.",
				"    O tipo 'string' não pode ser atribuído ao tipo 'number'.",
			].join('\n'),
		);
	});

	/** O mesmo, numa chamada de função, cuja primeira linha tem outro código. */
	it('traduz uma mensagem encadeada de argumento incompatível', () => {
		const mensagem = [
			"Argument of type '{ x: string; y: { z: number; }; }' is not assignable to parameter of type 'A'.",
			"  Types of property 'x' are incompatible.",
			"    Type 'string' is not assignable to type 'number'.",
		].join('\n');

		expect(traduzirMensagem(CATALOGO_PT_BR, '2345', mensagem)).toBe(
			[
				"O argumento do tipo '{ x: string; y: { z: number; }; }' não é atribuível ao parâmetro do tipo 'A'.",
				"  Tipos de propriedade 'x' são incompatíveis.",
				"    O tipo 'string' não pode ser atribuído ao tipo 'number'.",
			].join('\n'),
		);
	});

	/** Um nome do código do usuário pode conter o que uma substituição interpretaria, e é copiado como está. */
	it('copia como está um nome com sequências de substituição', () => {
		expect(traduzirMensagem(CATALOGO_PT_BR, '2339', "Property '$& $1' does not exist on type 'A'.")).toContain(
			"'$& $1'",
		);
	});
});
