import { describe, expect, it } from 'vitest';

import { ExclusaoPorExpressao } from '@/dominio/exclusao/ExclusaoPorExpressao';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';

/** Verifica a regra que exclui o diagnóstico cuja mensagem casa com a expressão. */
describe('ExclusaoPorExpressao', () => {
	/** A mensagem que casa com a expressão é excluída, e a que não casa fica. */
	it.each<{ mensagem: string; esperado: boolean }>([
		{ mensagem: "Cannot find name 'foo'", esperado: true },
		{ mensagem: 'Variável sem uso', esperado: false },
	])('exclui o diagnóstico cuja mensagem casa com a expressão: "$mensagem" → $esperado', ({ mensagem, esperado }) => {
		const regra = new ExclusaoPorExpressao(/cannot find name/iu);

		expect(regra.exclui(construirDiagnostico({ mensagem }))).toBe(esperado);
	});
});
