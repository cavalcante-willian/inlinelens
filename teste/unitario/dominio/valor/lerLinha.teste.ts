import { describe, expect, it } from 'vitest';

import { lerLinha } from '@/dominio/valor/lerLinha';

/** Verifica a leitura de uma linha: a própria linha quando válida, ou `LinhaInvalida` com o valor recebido. */
describe('lerLinha', () => {
	/** Um inteiro maior ou igual a zero vira a própria linha. */
	it('devolve a própria linha quando o valor é um inteiro maior ou igual a zero', () => {
		expect(lerLinha(4)).toEqual({ tipo: 'sucesso', valor: 4 });
	});

	/**
	 * O que não é linha vira `LinhaInvalida` com o valor recebido, para quem chamou descartar o dado que trouxe o
	 * número.
	 */
	it.each<{ bruto: unknown }>([{ bruto: -2 }, { bruto: 0.5 }, { bruto: 'quatro' }, { bruto: undefined }])(
		'devolve LinhaInvalida com o valor recebido quando ele não é uma linha: $bruto',
		({ bruto }) => {
			expect(lerLinha(bruto)).toEqual({ tipo: 'falha', erro: { tipo: 'linhaInvalida', recebido: bruto } });
		},
	);
});
