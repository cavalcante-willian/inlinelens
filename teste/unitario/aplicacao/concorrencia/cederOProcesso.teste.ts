import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { cederOProcesso } from '@/aplicacao/concorrencia/cederOProcesso';

/**
 * Verifica `cederOProcesso`: a promessa só se resolve num ciclo posterior, depois do que já estava agendado. O tempo é
 * falso, e o relógio avança só quando o teste manda.
 */
describe('cederOProcesso', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	/** Não se resolve de imediato: é a espera que dá ao editor a chance de tratar os eventos pendentes. */
	it('não resolve antes de o ciclo de eventos avançar', async () => {
		const resolvidas: string[] = [];

		void cederOProcesso().then(() => resolvidas.push('cedeu'));
		await Promise.resolve();

		expect(resolvidas).toEqual([]);
	});

	/** Depois de um ciclo, resolve: quem cedeu o processo volta a executar. */
	it('resolve quando o ciclo de eventos avança', async () => {
		const resolvidas: string[] = [];

		const espera = cederOProcesso().then(() => resolvidas.push('cedeu'));
		await vi.advanceTimersByTimeAsync(0);
		await espera;

		expect(resolvidas).toEqual(['cedeu']);
	});

	/** O que já estava agendado para antes roda primeiro, e é por isso que ceder o processo deixa o editor andar. */
	it('deixa rodar o que já estava agendado antes', async () => {
		const ordem: string[] = [];
		setTimeout(() => ordem.push('agendado antes'), 0);

		const espera = cederOProcesso().then(() => ordem.push('cedeu'));
		await vi.advanceTimersByTimeAsync(0);
		await espera;

		expect(ordem).toEqual(['agendado antes', 'cedeu']);
	});
});
