import { describe, expect, it } from 'vitest';

import { descreverDiagnosticoNaoExcluivel } from '@/aplicacao/exclusao_problemas/erro/descreverDiagnosticoNaoExcluivel';

/** Verifica o texto do erro de um problema que não dá uma regra de exclusão. */
describe('descreverDiagnosticoNaoExcluivel', () => {
	/** Diz que nada foi alterado, e não cita o problema, cujo texto pode conter trechos de código do usuário. */
	it('diz que o problema não tem fonte para a regra e que nada foi alterado', () => {
		expect(descreverDiagnosticoNaoExcluivel()).toBe(
			'Este problema não tem uma fonte que possa virar regra de exclusão, e nada foi alterado.',
		);
	});
});
