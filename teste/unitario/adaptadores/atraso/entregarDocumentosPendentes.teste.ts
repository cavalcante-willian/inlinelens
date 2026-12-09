import { describe, expect, it, vi } from 'vitest';

import { criarEstadoDoAtraso } from '@/adaptadores/atraso/criarEstadoDoAtraso';
import { entregarDocumentosPendentes } from '@/adaptadores/atraso/entregarDocumentosPendentes';
import type { Documento } from '@/dominio/valor/Documento';

import { documentoDe } from '@teste/fixtures/valor/documentoDe';

/** O primeiro documento dos casos. */
const A = documentoDe('file:///a.ts');

/** O segundo documento dos casos. */
const B = documentoDe('file:///b.ts');

/** Verifica `entregarDocumentosPendentes`: entrega o que se acumulou e deixa o estado pronto para o ciclo seguinte. */
describe('entregarDocumentosPendentes', () => {
	/** Quem atualiza recebe todos os documentos pendentes, na ordem em que chegaram. */
	it('entrega os documentos pendentes a quem atualiza', () => {
		const estado = criarEstadoDoAtraso();
		estado.pendentes.add(A);
		estado.pendentes.add(B);
		const aoAtualizar = vi.fn<(documentos: readonly Documento[]) => void>();

		entregarDocumentosPendentes(estado, aoAtualizar);

		expect(aoAtualizar).toHaveBeenCalledExactlyOnceWith([A, B]);
	});

	/** Depois de entregar, não há pendentes nem temporizador: o ciclo seguinte começa do zero. */
	it('esvazia os pendentes e solta o temporizador', () => {
		const estado = criarEstadoDoAtraso();
		estado.pendentes.add(A);
		estado.temporizadores.add(setTimeout(vi.fn(), 1));

		entregarDocumentosPendentes(estado, vi.fn());

		expect(estado.pendentes.size).toBe(0);
		expect(estado.temporizadores.size).toBe(0);
	});

	/**
	 * O estado é esvaziado antes de chamar quem atualiza. Um evento que chega durante a atualização entra num ciclo
	 * novo, e se o estado fosse esvaziado depois, esse documento se perderia.
	 */
	it('mantém o documento que chega durante a atualização', () => {
		const estado = criarEstadoDoAtraso();
		estado.pendentes.add(A);

		entregarDocumentosPendentes(estado, () => {
			estado.pendentes.add(B);
		});

		expect([...estado.pendentes]).toEqual([B]);
	});

	/** A lista entregue é uma cópia: quem atualiza não altera o estado do atraso por ela. */
	it('entrega uma cópia dos pendentes', () => {
		const estado = criarEstadoDoAtraso();
		estado.pendentes.add(A);
		const recebidos: (readonly Documento[])[] = [];

		entregarDocumentosPendentes(estado, documentos => {
			recebidos.push(documentos);
		});
		estado.pendentes.add(B);

		expect(recebidos).toEqual([[A]]);
	});
});
