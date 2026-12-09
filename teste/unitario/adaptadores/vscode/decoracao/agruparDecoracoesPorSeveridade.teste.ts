import { describe, expect, it } from 'vitest';

import { agruparDecoracoesPorSeveridade } from '@/adaptadores/vscode/decoracao/agruparDecoracoesPorSeveridade';

import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/**
 * Verifica `agruparDecoracoesPorSeveridade`: cada decoração vai ao grupo da sua severidade, na ordem de entrada, e as
 * quatro severidades aparecem sempre, porque a lista vazia é o que limpa um tipo no editor.
 */
describe('agruparDecoracoesPorSeveridade', () => {
	/** Sem decorações, as quatro severidades existem e estão vazias: é isso que limpa os quatro tipos. */
	it('devolve as quatro severidades vazias quando não há decorações', () => {
		expect(agruparDecoracoesPorSeveridade([])).toStrictEqual({ erro: [], aviso: [], informacao: [], dica: [] });
	});

	/** Cada decoração cai no grupo da sua severidade, e as outras severidades ficam vazias. */
	it('põe cada decoração no grupo da sua severidade', () => {
		const grupos = agruparDecoracoesPorSeveridade([
			{ linha: linhaDe(1), severidade: 'aviso' },
			{ linha: linhaDe(2), severidade: 'erro' },
		]);

		expect(grupos).toStrictEqual({
			erro: [{ linha: 2, severidade: 'erro' }],
			aviso: [{ linha: 1, severidade: 'aviso' }],
			informacao: [],
			dica: [],
		});
	});

	/** Dentro de uma severidade, a ordem de entrada é a de saída, sem ordenar por linha. */
	it('mantém a ordem de entrada dentro de cada severidade', () => {
		const grupos = agruparDecoracoesPorSeveridade([
			{ linha: linhaDe(9), severidade: 'dica' },
			{ linha: linhaDe(3), severidade: 'informacao' },
			{ linha: linhaDe(5), severidade: 'dica' },
			{ linha: linhaDe(1), severidade: 'dica' },
		]);

		expect(grupos.dica.map(decoracao => decoracao.linha)).toStrictEqual([9, 5, 1]);
	});

	/** O texto e a margem acompanham a decoração, sem alteração. */
	it('preserva o texto e a margem da decoração', () => {
		const decoracao = { linha: linhaDe(0), severidade: 'erro' as const, texto: 'falhou', margem: '4ch' };

		expect(agruparDecoracoesPorSeveridade([decoracao]).erro).toStrictEqual([decoracao]);
	});
});
