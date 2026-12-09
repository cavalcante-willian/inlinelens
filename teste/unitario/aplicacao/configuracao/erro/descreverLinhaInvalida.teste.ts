import { describe, expect, it } from 'vitest';

import { descreverLinhaInvalida } from '@/aplicacao/configuracao/erro/descreverLinhaInvalida';

/** Verifica o texto do erro de um número de linha configurado que não é uma linha. */
describe('descreverLinhaInvalida', () => {
	/** Diz que o valor foi ignorado, sem citar o que foi recebido. */
	it('diz que o número de linha foi ignorado', () => {
		expect(descreverLinhaInvalida()).toBe('Um número de linha configurado é inválido e foi ignorado.');
	});
});
