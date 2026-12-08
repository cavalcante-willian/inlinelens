import { describe, expect, it } from 'vitest';

import { ExclusaoPorFonte } from '@/dominio/exclusao/ExclusaoPorFonte';
import { ExclusaoPorFonteECodigo } from '@/dominio/exclusao/ExclusaoPorFonteECodigo';
import { criarExclusaoPorFonte } from '@/dominio/exclusao/criarExclusaoPorFonte';

/** Verifica a escolha da regra: fonte inteira quando o código é ausente ou vazio, e fonte e código quando há código. */
describe('criarExclusaoPorFonte', () => {
	/** Sem código, ou com código vazio, a regra é a da fonte inteira. */
	it.each<{ codigo: string | undefined }>([{ codigo: undefined }, { codigo: '' }])(
		'cria a regra da fonte inteira quando o código é ausente ou vazio: $codigo',
		({ codigo }) => {
			expect(criarExclusaoPorFonte('eslint', codigo)).toBeInstanceOf(ExclusaoPorFonte);
		},
	);

	/** Com código, a regra é a de fonte e código. */
	it('cria a regra de fonte e código quando há código', () => {
		expect(criarExclusaoPorFonte('eslint', 'padded-blocks')).toBeInstanceOf(ExclusaoPorFonteECodigo);
	});
});
