import { describe, expect, it } from 'vitest';

import { garantirExaustivo } from '@/dominio/invariante/garantirExaustivo';

/** Uma união fechada de duas variantes, para provar a checagem de exaustividade. */
type Cor = 'verde' | 'vermelha';

/** Uso típico: o `default` só compila enquanto todas as variantes de `Cor` têm o seu `case`. */
function descrever(cor: Cor): string {
	switch (cor) {
		case 'verde':
			return 'ok';
		case 'vermelha':
			return 'erro';
		default:
			return garantirExaustivo(cor);
	}
}

/**
 * Verifica que `garantirExaustivo` não interfere enquanto todas as variantes são tratadas, e lança um `Error` que
 * diz qual valor escapou da união.
 */
describe('garantirExaustivo', () => {
	/**
	 * Enquanto todas as variantes têm o seu `case`, o `default` nunca executa e a função não interfere no
	 * resultado.
	 */
	it.each<{ cor: Cor; esperado: string }>([
		{ cor: 'verde', esperado: 'ok' },
		{ cor: 'vermelha', esperado: 'erro' },
	])('não interfere quando todas as variantes têm um caso: "$cor" vira "$esperado"', ({ cor, esperado }) => {
		expect(descrever(cor)).toBe(esperado);
	});

	/**
	 * Um valor fora da união só aparece por defeito, e aqui é forçado com `as never`. O erro lançado diz qual
	 * valor escapou, para quem depura achar o caso esquecido.
	 */
	it('lança um Error que diz qual valor escapou da união', () => {
		expect(() => descrever('azul' as never)).toThrow(new Error('Caso não tratado: azul'));
	});
});
