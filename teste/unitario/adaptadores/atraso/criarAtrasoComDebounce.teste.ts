import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { criarAtrasoComDebounce } from '@/adaptadores/atraso/criarAtrasoComDebounce';
import type { Documento } from '@/dominio/valor/Documento';

import { documentoDe } from '@teste/fixtures/valor/documentoDe';

/** O primeiro documento dos casos. */
const A = documentoDe('file:///a.ts');

/** O segundo documento dos casos. */
const B = documentoDe('file:///b.ts');

/**
 * Verifica `criarAtrasoComDebounce`: a estratégia junta os eventos num só, só atualiza depois de um intervalo sem
 * eventos novos, e o descartável cancela o que estava agendado. O tempo é falso, e o relógio avança só quando o teste
 * manda.
 */
describe('criarAtrasoComDebounce', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	/** Um evento isolado é atualizado depois da espera, e não antes. */
	it('atualiza o documento do evento depois da espera', () => {
		const aoAtualizar = vi.fn<(documentos: readonly Documento[]) => void>();
		const { estrategia } = criarAtrasoComDebounce(100, aoAtualizar);

		estrategia.aoMudarDiagnosticos([A]);
		vi.advanceTimersByTime(99);

		expect(aoAtualizar).not.toHaveBeenCalled();

		vi.advanceTimersByTime(1);

		expect(aoAtualizar).toHaveBeenCalledExactlyOnceWith([A]);
	});

	/** Vários eventos dentro da espera viram uma só atualização, com os documentos de todos, sem repetição. */
	it('junta os eventos da espera numa só atualização', () => {
		const aoAtualizar = vi.fn<(documentos: readonly Documento[]) => void>();
		const { estrategia } = criarAtrasoComDebounce(100, aoAtualizar);

		estrategia.aoMudarDiagnosticos([A]);
		estrategia.aoMudarDiagnosticos([B, A]);
		vi.advanceTimersByTime(100);

		expect(aoAtualizar).toHaveBeenCalledExactlyOnceWith([A, B]);
	});

	/** Cada evento recomeça a espera, e a atualização só acontece depois de um intervalo inteiro sem eventos. */
	it('recomeça a espera a cada evento', () => {
		const aoAtualizar = vi.fn<(documentos: readonly Documento[]) => void>();
		const { estrategia } = criarAtrasoComDebounce(100, aoAtualizar);

		estrategia.aoMudarDiagnosticos([A]);
		vi.advanceTimersByTime(80);
		estrategia.aoMudarDiagnosticos([B]);
		vi.advanceTimersByTime(80);

		expect(aoAtualizar).not.toHaveBeenCalled();

		vi.advanceTimersByTime(20);

		expect(aoAtualizar).toHaveBeenCalledExactlyOnceWith([A, B]);
	});

	/** Depois de atualizar, o ciclo recomeça do zero: um evento novo entrega só o documento novo. */
	it('entrega só o que chegou depois, no ciclo seguinte', () => {
		const aoAtualizar = vi.fn<(documentos: readonly Documento[]) => void>();
		const { estrategia } = criarAtrasoComDebounce(100, aoAtualizar);
		estrategia.aoMudarDiagnosticos([A]);
		vi.advanceTimersByTime(100);

		estrategia.aoMudarDiagnosticos([B]);
		vi.advanceTimersByTime(100);

		expect(aoAtualizar.mock.calls).toEqual([[[A]], [[B]]]);
	});

	/** Com a espera em `0`, os eventos do mesmo instante se fundem e a atualização acontece no ciclo seguinte. */
	it('funde os eventos do mesmo instante quando a espera é zero', () => {
		const aoAtualizar = vi.fn<(documentos: readonly Documento[]) => void>();
		const { estrategia } = criarAtrasoComDebounce(0, aoAtualizar);

		estrategia.aoMudarDiagnosticos([A]);
		estrategia.aoMudarDiagnosticos([B]);

		expect(aoAtualizar).not.toHaveBeenCalled();

		vi.advanceTimersByTime(0);

		expect(aoAtualizar).toHaveBeenCalledExactlyOnceWith([A, B]);
	});

	/** Descartar cancela a atualização agendada: o callback nunca roda, e nada chega ao editor depois de desativar. */
	it('não atualiza o que estava agendado depois de descartar', () => {
		const aoAtualizar = vi.fn<(documentos: readonly Documento[]) => void>();
		const { estrategia, descartavel } = criarAtrasoComDebounce(100, aoAtualizar);
		estrategia.aoMudarDiagnosticos([A]);

		descartavel.dispose();
		vi.advanceTimersByTime(1000);

		expect(aoAtualizar).not.toHaveBeenCalled();
	});

	/** Descartar também esquece os pendentes: um evento depois do descarte não traz o documento de antes. */
	it('esquece os pendentes ao descartar', () => {
		const aoAtualizar = vi.fn<(documentos: readonly Documento[]) => void>();
		const { estrategia, descartavel } = criarAtrasoComDebounce(100, aoAtualizar);
		estrategia.aoMudarDiagnosticos([A]);

		descartavel.dispose();
		estrategia.aoMudarDiagnosticos([B]);
		vi.advanceTimersByTime(100);

		expect(aoAtualizar).toHaveBeenCalledExactlyOnceWith([B]);
	});

	/** Cada atraso tem o seu estado: o evento de um não é entregue ao outro, e descartar um não cancela o outro. */
	it('mantém independentes dois atrasos', () => {
		const doPrimeiro = vi.fn<(documentos: readonly Documento[]) => void>();
		const doSegundo = vi.fn<(documentos: readonly Documento[]) => void>();
		const primeiro = criarAtrasoComDebounce(100, doPrimeiro);
		const segundo = criarAtrasoComDebounce(100, doSegundo);
		primeiro.estrategia.aoMudarDiagnosticos([A]);
		segundo.estrategia.aoMudarDiagnosticos([B]);

		primeiro.descartavel.dispose();
		vi.advanceTimersByTime(100);

		expect(doPrimeiro).not.toHaveBeenCalled();
		expect(doSegundo).toHaveBeenCalledExactlyOnceWith([B]);
	});
});
