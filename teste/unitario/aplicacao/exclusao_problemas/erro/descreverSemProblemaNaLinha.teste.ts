import { describe, expect, it } from 'vitest';

import { descreverSemProblemaNaLinha } from '@/aplicacao/exclusao_problemas/erro/descreverSemProblemaNaLinha';

/** Verifica o texto do erro de a linha do cursor não mostrar problema. */
describe('descreverSemProblemaNaLinha', () => {
	/** Diz o que faltou e que nada foi alterado. */
	it('diz que não há problema na linha do cursor e que nada foi alterado', () => {
		expect(descreverSemProblemaNaLinha()).toBe('Não há um problema na linha do cursor, e nada foi alterado.');
	});
});
