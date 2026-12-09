import { describe, expect, it } from 'vitest';

import { descreverConfiguracaoRecusada } from '@/aplicacao/exclusao_problemas/erro/descreverConfiguracaoRecusada';

/** Verifica o texto do erro de uma gravação de configuração recusada pelo editor. */
describe('descreverConfiguracaoRecusada', () => {
	/** Diz que a exclusão pedida não foi feita, sem repetir o motivo do editor, que pode conter caminho. */
	it('diz que o editor recusou gravar e que a exclusão não foi feita', () => {
		expect(descreverConfiguracaoRecusada()).toBe(
			'O editor recusou gravar a configuração, e a exclusão não foi feita.',
		);
	});
});
