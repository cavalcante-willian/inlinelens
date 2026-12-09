import { describe, expect, it } from 'vitest';

import { lerDocumento } from '@/dominio/valor/lerDocumento';

/** Verifica a leitura de um documento: o próprio texto quando válido, ou `DocumentoInvalido` com o valor recebido. */
describe('lerDocumento', () => {
	/** Um texto com conteúdo vira o próprio documento, sem nenhuma conversão: a normalização é do adaptador. */
	it('devolve o próprio texto como documento quando ele tem conteúdo', () => {
		expect(lerDocumento('file:///a.ts')).toEqual({ tipo: 'sucesso', valor: 'file:///a.ts' });
	});

	/** O que não é texto com conteúdo vira `DocumentoInvalido` com o valor recebido, para quem chamou descartá-lo. */
	it.each<{ bruto: unknown }>([{ bruto: '' }, { bruto: 3 }, { bruto: null }, { bruto: undefined }])(
		'devolve DocumentoInvalido com o valor recebido quando ele não identifica um documento: $bruto',
		({ bruto }) => {
			expect(lerDocumento(bruto)).toEqual({
				tipo: 'falha',
				erro: { tipo: 'documentoInvalido', recebido: bruto },
			});
		},
	);
});
