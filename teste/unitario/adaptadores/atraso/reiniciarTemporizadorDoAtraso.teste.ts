import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { criarEstadoDoAtraso } from '@/adaptadores/atraso/criarEstadoDoAtraso';
import { reiniciarTemporizadorDoAtraso } from '@/adaptadores/atraso/reiniciarTemporizadorDoAtraso';
import type { Documento } from '@/dominio/valor/Documento';

import { documentoDe } from '@teste/fixtures/valor/documentoDe';

/** O documento dos casos. */
const A = documentoDe('file:///a.ts');

/**
 * Verifica `reiniciarTemporizadorDoAtraso`: entrega depois de um intervalo sem eventos novos, e cada evento recomeça a
 * contagem. O tempo é falso, e o relógio avança só quando o teste manda.
 */
describe('reiniciarTemporizadorDoAtraso', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	/** A atualização só acontece quando a espera termina, e entrega o que se acumulou. */
	it('entrega os pendentes só quando a espera termina', () => {
		const estado = criarEstadoDoAtraso();
		estado.pendentes.add(A);
		const aoAtualizar = vi.fn<(documentos: readonly Documento[]) => void>();

		reiniciarTemporizadorDoAtraso(estado, 100, aoAtualizar);
		vi.advanceTimersByTime(99);

		expect(aoAtualizar).not.toHaveBeenCalled();

		vi.advanceTimersByTime(1);

		expect(aoAtualizar).toHaveBeenCalledExactlyOnceWith([A]);
	});

	/** Um evento novo no meio da espera recomeça a contagem: a atualização atrasa, e acontece uma vez só. */
	it('recomeça a contagem a cada chamada', () => {
		const estado = criarEstadoDoAtraso();
		estado.pendentes.add(A);
		const aoAtualizar = vi.fn<(documentos: readonly Documento[]) => void>();

		reiniciarTemporizadorDoAtraso(estado, 100, aoAtualizar);
		vi.advanceTimersByTime(60);
		reiniciarTemporizadorDoAtraso(estado, 100, aoAtualizar);
		vi.advanceTimersByTime(60);

		expect(aoAtualizar).not.toHaveBeenCalled();

		vi.advanceTimersByTime(40);

		expect(aoAtualizar).toHaveBeenCalledTimes(1);
	});

	/** O estado nunca guarda mais de um temporizador: reiniciar cancela o anterior antes de agendar o novo. */
	it('mantém um só temporizador agendado', () => {
		const estado = criarEstadoDoAtraso();

		reiniciarTemporizadorDoAtraso(estado, 100, vi.fn());
		reiniciarTemporizadorDoAtraso(estado, 100, vi.fn());

		expect(estado.temporizadores.size).toBe(1);
	});

	/** Com a espera em `0`, a atualização acontece no ciclo seguinte, e é a fusão dos eventos do mesmo instante. */
	it('entrega no ciclo seguinte quando a espera é zero', () => {
		const estado = criarEstadoDoAtraso();
		estado.pendentes.add(A);
		const aoAtualizar = vi.fn<(documentos: readonly Documento[]) => void>();

		reiniciarTemporizadorDoAtraso(estado, 0, aoAtualizar);

		expect(aoAtualizar).not.toHaveBeenCalled();

		vi.advanceTimersByTime(0);

		expect(aoAtualizar).toHaveBeenCalledExactlyOnceWith([A]);
	});

	/** Depois de entregar, o estado não guarda o temporizador que já disparou. */
	it('solta o temporizador quando ele dispara', () => {
		const estado = criarEstadoDoAtraso();

		reiniciarTemporizadorDoAtraso(estado, 100, vi.fn());
		vi.advanceTimersByTime(100);

		expect(estado.temporizadores.size).toBe(0);
	});
});
