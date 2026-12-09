import { describe, expect, it, vi } from 'vitest';

import { montarOpcoesDoGrupo } from '@/adaptadores/vscode/decoracao/montarOpcoesDoGrupo';
import type { Linha } from '@/dominio/valor/Linha';

import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/**
 * Prepara o cenário: uma fábrica de intervalo falsa, que devolve um objeto com a linha recebida.
 *
 * @returns a fábrica, para entregar à função, e o dublê dela, para conferir as linhas pedidas
 */
function preparar(): {
	readonly criarIntervalo: (linha: Linha) => { readonly linha: number };
	readonly dubleDaFabrica: ReturnType<typeof vi.fn<(linha: Linha) => { readonly linha: number }>>;
} {
	const dubleDaFabrica = vi.fn((linha: Linha) => ({ linha }));

	return { criarIntervalo: dubleDaFabrica, dubleDaFabrica };
}

/**
 * Verifica `montarOpcoesDoGrupo`: uma opção por decoração, na ordem de entrada, com o intervalo que a fábrica deu para
 * a linha de cada uma.
 */
describe('montarOpcoesDoGrupo', () => {
	/** Um grupo vazio dá uma lista vazia, sem pedir nenhum intervalo. */
	it('devolve uma lista vazia, sem pedir intervalo, para um grupo vazio', () => {
		const { criarIntervalo, dubleDaFabrica } = preparar();

		expect(montarOpcoesDoGrupo([], criarIntervalo)).toStrictEqual([]);
		expect(dubleDaFabrica).not.toHaveBeenCalled();
	});

	/** Cada decoração vira uma opção, na ordem, com o intervalo da própria linha. */
	it('monta uma opção por decoração, na ordem, com o intervalo da linha dela', () => {
		const { criarIntervalo, dubleDaFabrica } = preparar();

		const opcoes = montarOpcoesDoGrupo(
			[
				{ linha: linhaDe(7), severidade: 'erro', texto: 'a' },
				{ linha: linhaDe(2), severidade: 'erro' },
			],
			criarIntervalo,
		);

		expect(opcoes).toStrictEqual([
			{ range: { linha: 7 }, renderOptions: { after: { contentText: 'a' } } },
			{ range: { linha: 2 } },
		]);
		expect(dubleDaFabrica.mock.calls.map(([linha]) => linha)).toStrictEqual([7, 2]);
	});
});
