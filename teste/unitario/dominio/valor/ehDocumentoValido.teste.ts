import { describe, expect, it } from 'vitest';

import { ehDocumentoValido } from '@/dominio/valor/ehDocumentoValido';

/** Verifica `ehDocumentoValido`: só um texto com conteúdo pode identificar um documento. */
describe('ehDocumentoValido', () => {
	/** Qualquer texto com conteúdo serve, seja um endereço de arquivo ou o de um documento ainda não salvo. */
	it.each<{ valor: unknown }>([{ valor: 'file:///a.ts' }, { valor: 'untitled:Untitled-1' }, { valor: ' ' }])(
		'aceita um texto com conteúdo: "$valor"',
		({ valor }) => {
			expect(ehDocumentoValido(valor)).toBe(true);
		},
	);

	/**
	 * Recusa o que não é texto e o texto vazio, que não identifica documento nenhum: dois documentos distintos
	 * cairiam na mesma identidade.
	 */
	it.each<{ valor: unknown }>([
		{ valor: '' },
		{ valor: 0 },
		{ valor: null },
		{ valor: undefined },
		{ valor: {} },
		{ valor: ['file:///a.ts'] },
	])('recusa o que não é um texto com conteúdo: $valor', ({ valor }) => {
		expect(ehDocumentoValido(valor)).toBe(false);
	});
});
