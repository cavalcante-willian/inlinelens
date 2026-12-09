import { describe, expect, it } from 'vitest';

import { acumularDocumentosPendentes } from '@/adaptadores/atraso/acumularDocumentosPendentes';
import { criarEstadoDoAtraso } from '@/adaptadores/atraso/criarEstadoDoAtraso';

import { documentoDe } from '@teste/fixtures/valor/documentoDe';

/** O primeiro documento dos casos. */
const A = documentoDe('file:///a.ts');

/** O segundo documento dos casos. */
const B = documentoDe('file:///b.ts');

/** Verifica `acumularDocumentosPendentes`: os documentos de vários eventos ficam juntos, e sem repetição. */
describe('acumularDocumentosPendentes', () => {
	/** Os documentos do evento passam a ser pendentes, na ordem em que chegaram. */
	it('acrescenta os documentos do evento aos pendentes', () => {
		const estado = criarEstadoDoAtraso();

		acumularDocumentosPendentes(estado, [A, B]);

		expect([...estado.pendentes]).toEqual([A, B]);
	});

	/** Os eventos que chegam no mesmo instante se fundem: o que já estava pendente é mantido, e o novo se soma. */
	it('soma os documentos de eventos seguidos', () => {
		const estado = criarEstadoDoAtraso();

		acumularDocumentosPendentes(estado, [A]);
		acumularDocumentosPendentes(estado, [B]);

		expect([...estado.pendentes]).toEqual([A, B]);
	});

	/** Um documento que aparece em vários eventos é atualizado uma vez só, e por isso fica uma vez só na lista. */
	it('não repete o documento que aparece em mais de um evento', () => {
		const estado = criarEstadoDoAtraso();

		acumularDocumentosPendentes(estado, [A, A]);
		acumularDocumentosPendentes(estado, [A]);

		expect([...estado.pendentes]).toEqual([A]);
	});

	/** Um evento sem documentos não muda nada. */
	it('aceita um evento sem documentos', () => {
		const estado = criarEstadoDoAtraso();

		acumularDocumentosPendentes(estado, []);

		expect(estado.pendentes.size).toBe(0);
	});
});
