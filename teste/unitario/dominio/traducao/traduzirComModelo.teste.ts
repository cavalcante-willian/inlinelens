import { describe, expect, it } from 'vitest';

import { compilarModelo } from '@/dominio/traducao/compilarModelo';
import { traduzirComModelo } from '@/dominio/traducao/traduzirComModelo';

/** Verifica `traduzirComModelo`: lê os argumentos pelo modelo original e os põe no modelo traduzido. */
describe('traduzirComModelo', () => {
	/** Os argumentos do texto vão para o modelo traduzido. */
	it('traduz um texto que casa com o modelo', () => {
		const modelo = compilarModelo("'{0}' expected.", "'{0}' esperado.");

		expect(traduzirComModelo(modelo, "'}' expected.")).toBe("'}' esperado.");
	});

	/** A tradução pode usar os argumentos em outra ordem que o original. */
	it('traduz com os argumentos em outra ordem', () => {
		const modelo = compilarModelo('{0} before {1}', '{1} antes de {0}');

		expect(traduzirComModelo(modelo, 'a before b')).toBe('b antes de a');
	});

	/** Um texto que o modelo original não reconhece não é traduzido. */
	it('devolve a ausência quando o texto não casa com o modelo', () => {
		const modelo = compilarModelo("'{0}' expected.", "'{0}' esperado.");

		expect(traduzirComModelo(modelo, 'Outra coisa.')).toBeUndefined();
	});

	/** Um modelo traduzido que pede um argumento que o original não tem não serve, e não inventa um valor. */
	it('devolve a ausência quando o modelo traduzido pede um argumento que o original não tem', () => {
		const modelo = compilarModelo("'{0}' expected.", "'{0}' esperado em '{1}'.");

		expect(traduzirComModelo(modelo, "'}' expected.")).toBeUndefined();
	});

	/** Um modelo sem argumentos traduz o texto fixo. */
	it('traduz um texto fixo', () => {
		const modelo = compilarModelo('Expression expected.', 'Expressão esperada.');

		expect(traduzirComModelo(modelo, 'Expression expected.')).toBe('Expressão esperada.');
	});
});
