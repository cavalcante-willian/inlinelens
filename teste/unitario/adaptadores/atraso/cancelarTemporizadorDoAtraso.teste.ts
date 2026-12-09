import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { cancelarTemporizadorDoAtraso } from '@/adaptadores/atraso/cancelarTemporizadorDoAtraso';
import { criarEstadoDoAtraso } from '@/adaptadores/atraso/criarEstadoDoAtraso';

import { documentoDe } from '@teste/fixtures/valor/documentoDe';

/**
 * Verifica `cancelarTemporizadorDoAtraso`: o temporizador agendado é removido, de modo que o callback nunca roda. O
 * tempo é falso, e o relógio avança só quando o teste manda.
 */
describe('cancelarTemporizadorDoAtraso', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	/** Cancelar remove o temporizador: avançar o relógio depois não dispara o callback, e não há flag que o proteja. */
	it('remove o temporizador, e o callback nunca roda', () => {
		const estado = criarEstadoDoAtraso();
		const aoDisparar = vi.fn();
		estado.temporizadores.add(setTimeout(aoDisparar, 100));

		cancelarTemporizadorDoAtraso(estado);
		vi.advanceTimersByTime(1000);

		expect(aoDisparar).not.toHaveBeenCalled();
	});

	/** O estado deixa de lembrar o temporizador, para um reinício não encontrar um temporizador que já não existe. */
	it('esvazia os temporizadores do estado', () => {
		const estado = criarEstadoDoAtraso();
		estado.temporizadores.add(setTimeout(vi.fn(), 100));

		cancelarTemporizadorDoAtraso(estado);

		expect(estado.temporizadores.size).toBe(0);
	});

	/** Cancelar sem nada agendado é inofensivo: quem descarta não precisa conferir antes. */
	it('aceita cancelar quando não há temporizador agendado', () => {
		const estado = criarEstadoDoAtraso();

		cancelarTemporizadorDoAtraso(estado);

		expect(estado.temporizadores.size).toBe(0);
	});

	/** Cancelar só mexe nos temporizadores: os documentos pendentes continuam, para quem decidir o destino deles. */
	it('não toca nos documentos pendentes', () => {
		const estado = criarEstadoDoAtraso();
		estado.temporizadores.add(setTimeout(vi.fn(), 100));
		estado.pendentes.add(documentoDe('file:///a.ts'));

		cancelarTemporizadorDoAtraso(estado);

		expect(estado.pendentes.size).toBe(1);
	});
});
