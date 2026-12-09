import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { criarEstadoDoAtraso } from '@/adaptadores/atraso/criarEstadoDoAtraso';
import { descartarAtraso } from '@/adaptadores/atraso/descartarAtraso';
import { reiniciarTemporizadorDoAtraso } from '@/adaptadores/atraso/reiniciarTemporizadorDoAtraso';

import { documentoDe } from '@teste/fixtures/valor/documentoDe';

/**
 * Verifica `descartarAtraso`: nada agendado roda depois do descarte, e a fila de pendentes fica vazia. O tempo é falso,
 * e o relógio avança só quando o teste manda.
 */
describe('descartarAtraso', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	/** O descarte remove o temporizador, então a atualização agendada nunca chega a rodar. */
	it('cancela a atualização agendada', () => {
		const estado = criarEstadoDoAtraso();
		estado.pendentes.add(documentoDe('file:///a.ts'));
		const aoAtualizar = vi.fn();
		reiniciarTemporizadorDoAtraso(estado, 100, aoAtualizar);

		descartarAtraso(estado);
		vi.advanceTimersByTime(1000);

		expect(aoAtualizar).not.toHaveBeenCalled();
	});

	/** Os documentos que esperavam a atualização são esquecidos, e o estado não guarda nada do que foi descartado. */
	it('esvazia os pendentes e os temporizadores', () => {
		const estado = criarEstadoDoAtraso();
		estado.pendentes.add(documentoDe('file:///a.ts'));
		reiniciarTemporizadorDoAtraso(estado, 100, vi.fn());

		descartarAtraso(estado);

		expect(estado.pendentes.size).toBe(0);
		expect(estado.temporizadores.size).toBe(0);
	});

	/** Descartar um atraso que nada agendou é inofensivo. */
	it('aceita descartar um atraso vazio', () => {
		const estado = criarEstadoDoAtraso();

		descartarAtraso(estado);

		expect(estado.pendentes.size).toBe(0);
	});
});
