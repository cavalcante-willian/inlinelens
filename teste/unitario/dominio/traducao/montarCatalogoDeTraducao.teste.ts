import { describe, expect, it } from 'vitest';

import { montarCatalogoDeTraducao } from '@/dominio/traducao/montarCatalogoDeTraducao';
import { traduzirLinha } from '@/dominio/traducao/traduzirLinha';

/** Os modelos originais dos casos. */
const ORIGINAIS = { '1005': "'{0}' expected.", '1109': 'Expression expected.', '9999': 'Só em inglês.' };

/** Os modelos traduzidos dos casos: um código a menos que os originais, e um que o original não tem. */
const TRADUZIDOS = { '1005': "'{0}' esperado.", '1109': 'Expressão esperada.', '7777': 'Sem original.' };

/** Verifica `montarCatalogoDeTraducao`: só entram os códigos com original e tradução, e o malformado é recusado. */
describe('montarCatalogoDeTraducao', () => {
	/** O catálogo montado traduz com os modelos dos dois arquivos, pelo código e pelo texto. */
	it('monta um catálogo que traduz com os modelos dos dois arquivos', () => {
		const montagem = montarCatalogoDeTraducao(ORIGINAIS, TRADUZIDOS);

		expect(montagem.tipo).toBe('sucesso');
		expect(montagem.tipo === 'sucesso' ? traduzirLinha(montagem.valor, '1005', "'}' expected.") : undefined).toBe(
			"'}' esperado.",
		);
	});

	/** Só os códigos que têm original e tradução entram: o sem tradução fica em inglês, e o sem original não casaria. */
	it('inclui só os códigos que têm o original e a tradução', () => {
		const montagem = montarCatalogoDeTraducao(ORIGINAIS, TRADUZIDOS);

		expect(montagem.tipo === 'sucesso' ? [...montagem.valor.keys()] : undefined).toStrictEqual(['1005', '1109']);
	});

	/** Os arquivos de um idioma sem nenhuma tradução dão um catálogo vazio, e não uma falha. */
	it('monta um catálogo vazio quando não há tradução nenhuma', () => {
		const montagem = montarCatalogoDeTraducao(ORIGINAIS, {});

		expect(montagem.tipo === 'sucesso' ? montagem.valor.size : undefined).toBe(0);
	});

	/** Se qualquer dos dois arquivos não é um objeto de textos, nada é aproveitado, com o motivo `invalido`. */
	it.each<{ caso: string; originais: unknown; traduzidos: unknown }>([
		{ caso: 'os originais não são um objeto', originais: [], traduzidos: TRADUZIDOS },
		{ caso: 'as traduções não são um objeto', originais: ORIGINAIS, traduzidos: 'texto' },
		{ caso: 'um original não é texto', originais: { '1': 1 }, traduzidos: TRADUZIDOS },
		{ caso: 'uma tradução não é texto', originais: ORIGINAIS, traduzidos: { '1005': null } },
	])('recusa o catálogo quando $caso', ({ originais, traduzidos }) => {
		expect(montarCatalogoDeTraducao(originais, traduzidos)).toStrictEqual({
			tipo: 'falha',
			erro: { tipo: 'catalogoDeTraducaoIndisponivel', motivo: 'invalido' },
		});
	});
});
