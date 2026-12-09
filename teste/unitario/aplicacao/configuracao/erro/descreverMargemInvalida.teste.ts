import { describe, expect, it } from 'vitest';

import { descreverMargemInvalida } from '@/aplicacao/configuracao/erro/descreverMargemInvalida';

/** Verifica o texto do erro de uma margem configurada que não é uma medida aceita. */
describe('descreverMargemInvalida', () => {
	/** Diz que o padrão foi usado e mostra o formato aceito com um exemplo, sem citar o que foi recebido. */
	it('diz que o padrão foi usado e mostra o formato aceito', () => {
		expect(descreverMargemInvalida()).toBe(
			'A margem é inválida e o padrão foi usado. Use um número com ch, px, em ou rem, como "4ch".',
		);
	});
});
