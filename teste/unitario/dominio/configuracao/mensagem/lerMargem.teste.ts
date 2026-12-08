import { describe, expect, it } from 'vitest';

import { lerMargem } from '@/dominio/configuracao/mensagem/lerMargem';

/** Verifica a leitura da margem: devolve a medida como escrita, ou `MargemInvalida` com o valor recebido. */
describe('lerMargem', () => {
	/** A medida válida volta exatamente como o usuário a escreveu (`0.3em`), sem normalização. */
	it('devolve a medida exatamente como o usuário a escreveu', () => {
		expect(lerMargem('0.3em')).toEqual({ tipo: 'sucesso', valor: '0.3em' });
	});

	/** Medida sem unidade, número e `undefined` viram `MargemInvalida` com o valor recebido. */
	it.each<{ bruto: unknown }>([{ bruto: '4' }, { bruto: 4 }, { bruto: undefined }])(
		'devolve MargemInvalida com o valor recebido quando não é uma medida aceita: $bruto',
		({ bruto }) => {
			expect(lerMargem(bruto)).toEqual({ tipo: 'falha', erro: { tipo: 'margemInvalida', recebido: bruto } });
		},
	);
});
