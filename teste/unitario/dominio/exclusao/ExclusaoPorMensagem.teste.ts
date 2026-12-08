import { describe, expect, it } from 'vitest';

import { ExclusaoPorMensagem } from '@/dominio/exclusao/ExclusaoPorMensagem';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';

/** Verifica a regra que exclui o diagnóstico cuja mensagem contém o trecho, como texto e sem diferenciar maiúsculas. */
describe('ExclusaoPorMensagem', () => {
	/**
	 * O trecho é procurado como texto, e não como expressão regular (o ponto de `a.b` não é curinga), e sem
	 * diferenciar maiúsculas de minúsculas.
	 */
	it.each<{ trecho: string; mensagem: string; esperado: boolean }>([
		{ trecho: 'sem uso', mensagem: 'A variável está sem uso', esperado: true },
		{ trecho: 'SEM USO', mensagem: 'a variável está sem uso', esperado: true },
		{ trecho: 'sem uso', mensagem: 'A variável está EM USO', esperado: false },
		{ trecho: 'a.b', mensagem: 'valor axb', esperado: false },
	])(
		'procura o trecho como texto, sem diferenciar maiúsculas: "$trecho" em "$mensagem" → $esperado',
		({ trecho, mensagem, esperado }) => {
			expect(new ExclusaoPorMensagem(trecho).exclui(construirDiagnostico({ mensagem }))).toBe(esperado);
		},
	);
});
