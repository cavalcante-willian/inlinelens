import { describe, expect, it } from 'vitest';

import { truncarMensagem } from '@/dominio/mensagem/truncarMensagem';

/**
 * Verifica o corte em reticências por pontos de código: a mensagem que cabe fica como está, e o emoji nunca é
 * partido ao meio.
 */
describe('truncarMensagem', () => {
	/**
	 * A mensagem que cabe, menor ou exatamente igual ao máximo, fica intacta. A que passa é cortada de modo que o
	 * resultado, com as reticências, tenha no máximo o limite (`abc` com limite 1 vira só as reticências).
	 */
	it.each<{ mensagem: string; maximo: number; esperado: string }>([
		{ mensagem: 'curta', maximo: 10, esperado: 'curta' },
		{ mensagem: 'exata', maximo: 5, esperado: 'exata' },
		{ mensagem: 'passou do limite', maximo: 8, esperado: 'passou …' },
		{ mensagem: 'abc', maximo: 1, esperado: '…' },
	])('corta em "$maximo" caracteres, com reticências: "$mensagem"', ({ mensagem, maximo, esperado }) => {
		expect(truncarMensagem(mensagem, maximo)).toBe(esperado);
	});

	/**
	 * A contagem é por caractere de verdade: um emoji conta um, e três emojis cabem no limite 3 embora ocupem seis
	 * unidades UTF-16.
	 */
	it('conta um emoji como um caractere, e não como duas unidades', () => {
		expect(truncarMensagem('😀😀😀', 3)).toBe('😀😀😀');
	});

	/** O corte nunca cai no meio de um emoji (um par substituto), o que deixaria um caractere inválido na tela. */
	it('nunca parte um emoji ao meio', () => {
		expect(truncarMensagem('😀😀😀😀', 3)).toBe('😀😀…');
	});
});
