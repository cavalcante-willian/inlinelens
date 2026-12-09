import { describe, expect, it } from 'vitest';

import { FiltroDeAvisoRepetido } from '@/aplicacao/configuracao/FiltroDeAvisoRepetido';

/**
 * Verifica `FiltroDeAvisoRepetido`: deixa passar o conjunto que difere do anterior, suprime o que se repete e lembra
 * até o conjunto vazio, para um erro que volta a aparecer ser mostrado de novo.
 */
describe('FiltroDeAvisoRepetido', () => {
	/** Na primeira carga não há anterior, então todo conjunto com algo é novo. */
	it('deixa passar o primeiro conjunto', () => {
		const filtro = new FiltroDeAvisoRepetido();

		expect(filtro.filtrar(['a', 'b'])).toEqual(['a', 'b']);
	});

	/** O mesmo conjunto, na mesma ordem, é o que o usuário já viu: não reaparece. */
	it('suprime o conjunto igual ao anterior', () => {
		const filtro = new FiltroDeAvisoRepetido();
		filtro.filtrar(['a', 'b']);

		expect(filtro.filtrar(['a', 'b'])).toEqual([]);
	});

	/** Qualquer diferença, de conteúdo, de quantidade ou de ordem, faz do conjunto algo novo para o usuário. */
	it.each<{ depois: readonly string[] }>([{ depois: ['a'] }, { depois: ['a', 'b', 'c'] }, { depois: ['b', 'a'] }])(
		'deixa passar o conjunto que mudou: $depois',
		({ depois }) => {
			const filtro = new FiltroDeAvisoRepetido();
			filtro.filtrar(['a', 'b']);

			expect(filtro.filtrar(depois)).toEqual(depois);
		},
	);

	/** O que passou por último é o que vale: voltar a um conjunto antigo, depois de outro, ainda é uma mudança. */
	it('compara só com o conjunto imediatamente anterior', () => {
		const filtro = new FiltroDeAvisoRepetido();
		filtro.filtrar(['a']);
		filtro.filtrar(['b']);

		expect(filtro.filtrar(['a'])).toEqual(['a']);
	});

	/** Uma carga sem erros nada mostra, mas é lembrada: se o mesmo erro voltar depois, o usuário precisa vê-lo. */
	it('lembra o conjunto vazio e volta a deixar passar o erro que reaparece', () => {
		const filtro = new FiltroDeAvisoRepetido();
		filtro.filtrar(['a']);

		expect(filtro.filtrar([])).toEqual([]);
		expect(filtro.filtrar(['a'])).toEqual(['a']);
	});

	/** Dois filtros não compartilham memória: cada avisador suprime só o que ele mesmo já mostrou. */
	it('mantém independentes dois filtros', () => {
		const primeiro = new FiltroDeAvisoRepetido();
		const segundo = new FiltroDeAvisoRepetido();
		primeiro.filtrar(['a']);

		expect(segundo.filtrar(['a'])).toEqual(['a']);
	});
});
