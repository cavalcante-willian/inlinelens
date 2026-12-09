import { describe, expect, it } from 'vitest';

import { descreverExpressaoRegularInvalida } from '@/aplicacao/configuracao/erro/descreverExpressaoRegularInvalida';

/** Verifica o texto do erro de uma expressão regular de exclusão que não compila. */
describe('descreverExpressaoRegularInvalida', () => {
	/** Cita a expressão como o usuário a escreveu, para ele achá-la, e diz que só ela foi ignorada. */
	it('cita a expressão e diz que foi ignorada', () => {
		expect(descreverExpressaoRegularInvalida({ tipo: 'expressaoRegularInvalida', origem: '[' })).toBe(
			'A expressão regular "[" é inválida e foi ignorada.',
		);
	});
});
