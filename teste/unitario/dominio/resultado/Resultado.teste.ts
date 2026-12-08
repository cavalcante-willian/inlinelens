import { describe, expect, it } from 'vitest';

import type { Resultado } from '@/dominio/resultado/Resultado';

/** Consome um `Resultado` pelo discriminante `tipo`, como um chamador real, para provar que o tipo estreita. */
function descrever(resultado: Resultado<number, string>): string {
	return resultado.tipo === 'sucesso' ? `valor ${resultado.valor}` : `erro ${resultado.erro}`;
}

/** Verifica que o discriminante `tipo` de `Resultado` estreita a união para o valor ou para o erro. */
describe('Resultado', () => {
	/**
	 * O discriminante `tipo` faz o compilador estreitar a união: o ramo de sucesso acessa `valor`, e o de falha
	 * acessa `erro`.
	 */
	it.each<{ resultado: Resultado<number, string>; esperado: string }>([
		{ resultado: { tipo: 'sucesso', valor: 7 }, esperado: 'valor 7' },
		{ resultado: { tipo: 'falha', erro: 'sem linha' }, esperado: 'erro sem linha' },
	])('o discriminante `tipo` estreita para o valor ou para o erro: $esperado', ({ resultado, esperado }) => {
		expect(descrever(resultado)).toBe(esperado);
	});
});
