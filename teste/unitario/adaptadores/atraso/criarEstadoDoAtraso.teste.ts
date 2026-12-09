import { describe, expect, it } from 'vitest';

import { criarEstadoDoAtraso } from '@/adaptadores/atraso/criarEstadoDoAtraso';

/** Verifica `criarEstadoDoAtraso`: o estado nasce vazio, e cada atraso tem o seu. */
describe('criarEstadoDoAtraso', () => {
	/** Um atraso novo não tem temporizador agendado nem documento pendente. */
	it('cria o estado sem temporizador e sem documento pendente', () => {
		const estado = criarEstadoDoAtraso();

		expect(estado.temporizadores.size).toBe(0);
		expect(estado.pendentes.size).toBe(0);
	});

	/** Dois atrasos não compartilham coleções: o que um acumula não aparece no outro. */
	it('cria um estado independente a cada chamada', () => {
		const primeiro = criarEstadoDoAtraso();
		const segundo = criarEstadoDoAtraso();

		expect(primeiro.pendentes).not.toBe(segundo.pendentes);
		expect(primeiro.temporizadores).not.toBe(segundo.temporizadores);
	});
});
