import { describe, expect, it } from 'vitest';

import { descreverSemEditorAtivo } from '@/aplicacao/exclusao_problemas/erro/descreverSemEditorAtivo';

/** Verifica o texto do erro de não haver um editor de texto ativo. */
describe('descreverSemEditorAtivo', () => {
	/** Diz o que faltou e que nada foi alterado. */
	it('diz que não há editor de texto ativo e que nada foi alterado', () => {
		expect(descreverSemEditorAtivo()).toBe('Não há um editor de texto ativo, e nada foi alterado.');
	});
});
