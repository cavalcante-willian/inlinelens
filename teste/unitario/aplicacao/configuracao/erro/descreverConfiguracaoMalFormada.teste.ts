import { describe, expect, it } from 'vitest';

import { descreverConfiguracaoMalFormada } from '@/aplicacao/configuracao/erro/descreverConfiguracaoMalFormada';

/** Verifica o texto do erro de configuração que não é um objeto. */
describe('descreverConfiguracaoMalFormada', () => {
	/** Diz o que aconteceu e o que a extensão fez, e não cita o que foi recebido, que pode ser qualquer coisa. */
	it('diz que a configuração foi ignorada e que os valores padrão foram usados', () => {
		expect(descreverConfiguracaoMalFormada()).toBe(
			'A configuração da extensão não é um objeto e foi ignorada; os valores padrão foram usados.',
		);
	});
});
