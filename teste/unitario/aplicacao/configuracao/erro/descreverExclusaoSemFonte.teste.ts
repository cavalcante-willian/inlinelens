import { describe, expect, it } from 'vitest';

import { descreverExclusaoSemFonte } from '@/aplicacao/configuracao/erro/descreverExclusaoSemFonte';

/** Verifica o texto do erro de uma exclusão por fonte sem o nome da fonte. */
describe('descreverExclusaoSemFonte', () => {
	/** Cita a exclusão como o usuário a escreveu, para ele achá-la, e mostra os dois formatos aceitos. */
	it('cita a exclusão, diz que foi ignorada e mostra os formatos aceitos', () => {
		expect(descreverExclusaoSemFonte({ tipo: 'exclusaoSemFonte', origem: '(regra)' })).toBe(
			'A exclusão "(regra)" não tem a fonte e foi ignorada. Use "fonte" ou "fonte(código)".',
		);
	});
});
