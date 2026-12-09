import { describe, expect, it } from 'vitest';

import { descreverCausaDaRecusa } from '@/adaptadores/vscode/configuracao/descreverCausaDaRecusa';

/**
 * Verifica `descreverCausaDaRecusa`: o `Error` vira a mensagem dele, e qualquer outro valor vira o texto desse valor,
 * porque o editor pode rejeitar a promessa com o que quiser.
 */
describe('descreverCausaDaRecusa', () => {
	/** Um `Error` vira a mensagem dele, sem o nome do tipo nem a pilha. */
	it('devolve a mensagem de um Error', () => {
		expect(descreverCausaDaRecusa(new TypeError('não registrada'))).toBe('não registrada');
	});

	/** Um texto rejeitado é o próprio texto. */
	it('devolve o próprio texto quando a causa é um texto', () => {
		expect(descreverCausaDaRecusa('recusado')).toBe('recusado');
	});

	/** Qualquer outro valor vira o texto dele, para a causa nunca se perder. */
	it.each<{ causa: unknown; esperado: string }>([
		{ causa: 42, esperado: '42' },
		{ causa: undefined, esperado: 'undefined' },
		{ causa: null, esperado: 'null' },
	])('converte a causa $causa em "$esperado"', ({ causa, esperado }) => {
		expect(descreverCausaDaRecusa(causa)).toBe(esperado);
	});
});
