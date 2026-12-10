import { describe, expect, it } from 'vitest';

import { compilarModelo } from '@/dominio/traducao/compilarModelo';

/** Verifica `compilarModelo`: os trechos fixos, a ordem dos argumentos e o modelo traduzido guardado como veio. */
describe('compilarModelo', () => {
	/** Sem argumentos o modelo é um texto fixo: um só trecho, o próprio texto, e nenhum argumento. */
	it('guarda um modelo sem argumentos como um único trecho fixo', () => {
		expect(compilarModelo('Expression expected.', 'Expressão esperada.')).toStrictEqual({
			partes: ['Expression expected.'],
			indices: [],
			traduzido: 'Expressão esperada.',
		});
	});

	/** Os trechos fixos são os que cercam cada argumento, e há sempre um a mais que argumentos. */
	it('separa os trechos fixos em volta de cada argumento', () => {
		expect(compilarModelo("'{0}' expected.", "'{0}' esperado.")).toStrictEqual({
			partes: ["'", "' expected."],
			indices: [0],
			traduzido: "'{0}' esperado.",
		});
	});

	/** O número de cada argumento é o que o modelo escreve, na ordem em que aparece, e não a ordem natural. */
	it('guarda os argumentos na ordem em que aparecem, com o número que o modelo usa', () => {
		const modelo = compilarModelo('{1} before {0}', '{0} depois de {1}');

		expect(modelo.indices).toStrictEqual([1, 0]);
		expect(modelo.partes).toStrictEqual(['', ' before ', '']);
	});

	/** Argumentos colados dão um trecho vazio entre eles, e o último trecho pode ser vazio. */
	it('aceita argumentos colados e um modelo que termina em argumento', () => {
		expect(compilarModelo('{0}{1}', '{1}{0}').partes).toStrictEqual(['', '', '']);
	});
});
