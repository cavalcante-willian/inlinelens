import { describe, expect, it } from 'vitest';

import { IDIOMAS_DA_MENSAGEM } from '@/dominio/configuracao/mensagem/IDIOMAS_DA_MENSAGEM';
import { ehIdiomaDaMensagem } from '@/dominio/configuracao/mensagem/ehIdiomaDaMensagem';
import { lerIdioma } from '@/dominio/configuracao/mensagem/lerIdioma';

/** Verifica o idioma da mensagem: aceita exatamente os idiomas da lista, e recusa o resto com o valor recebido. */
describe('lerIdioma', () => {
	/** Cada idioma da lista é aceito e volta como o usuário o escreveu. */
	it.each(IDIOMAS_DA_MENSAGEM)('aceita o idioma %s', idioma => {
		expect(lerIdioma(idioma)).toEqual({ tipo: 'sucesso', valor: idioma });
	});

	/** Um texto fora da lista, a diferença de maiúscula, um espaço, um número e `undefined` viram `IdiomaInvalido`. */
	it.each<{ bruto: unknown }>([
		{ bruto: 'klingon' },
		{ bruto: 'PT-BR' },
		{ bruto: ' pt-br' },
		{ bruto: '' },
		{ bruto: 3 },
		{ bruto: undefined },
	])('devolve IdiomaInvalido com o valor recebido quando o valor não é um idioma aceito: $bruto', ({ bruto }) => {
		expect(lerIdioma(bruto)).toEqual({ tipo: 'falha', erro: { tipo: 'idiomaInvalido', recebido: bruto } });
	});
});

/** Verifica o predicado do idioma, que é o que `lerIdioma` usa. */
describe('ehIdiomaDaMensagem', () => {
	/** Só os idiomas da lista são idiomas: o predicado os aceita todos e nenhum outro texto. */
	it('aceita só os idiomas da lista', () => {
		expect(IDIOMAS_DA_MENSAGEM.every(idioma => ehIdiomaDaMensagem(idioma))).toBe(true);
		expect(ehIdiomaDaMensagem('es')).toBe(false);
	});
});
