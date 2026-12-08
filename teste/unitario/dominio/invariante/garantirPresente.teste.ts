import { describe, expect, it } from 'vitest';

import { garantirPresente } from '@/dominio/invariante/garantirPresente';

/**
 * Verifica que `garantirPresente` devolve o próprio valor, mesmo vazio ou "falso", e lança `Error` com o prefixo da
 * invariante para `undefined`.
 */
describe('garantirPresente', () => {
	/**
	 * Devolve o próprio valor quando ele existe, mesmo vazio, zero, falso ou `null`: só `undefined` é ausência, e
	 * um valor falso legítimo não pode ser tratado como violação.
	 */
	it.each<{ valor: unknown }>([{ valor: 'texto' }, { valor: 0 }, { valor: '' }, { valor: false }, { valor: null }])(
		'devolve o próprio valor quando ele existe, mesmo vazio ou "falso": $valor',
		({ valor }) => {
			expect(garantirPresente(valor, 'o valor existe')).toBe(valor);
		},
	);

	/**
	 * Para `undefined` lança `Error` com o prefixo `Invariante violada:` e a explicação recebida, escrita para
	 * quem depura.
	 */
	it('lança um Error com a mensagem recebida quando o valor é undefined', () => {
		expect(() => garantirPresente(undefined, 'a sessão sempre tem editor')).toThrow(
			new Error('Invariante violada: a sessão sempre tem editor'),
		);
	});
});
