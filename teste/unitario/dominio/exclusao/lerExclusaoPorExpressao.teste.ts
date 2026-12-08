import { describe, expect, it } from 'vitest';

import { lerExclusaoPorExpressao } from '@/dominio/exclusao/lerExclusaoPorExpressao';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';

/**
 * Verifica a leitura de uma exclusão por expressão: a regra compilada, ou `ExpressaoRegularInvalida` quando não
 * compila.
 */
describe('lerExclusaoPorExpressao', () => {
	/** O texto compilado vira uma regra que exclui a mensagem que casa. */
	it('devolve a regra da expressão compilada, que exclui a mensagem que casa', () => {
		const leitura = lerExclusaoPorExpressao('^cannot find');

		expect(
			leitura.tipo === 'sucesso' &&
				leitura.valor.exclui(construirDiagnostico({ mensagem: "Cannot find name 'x'" })),
		).toBe(true);
	});

	/** O texto que não compila devolve o erro com o texto recebido, para o aviso mostrar a expressão que falhou. */
	it('devolve ExpressaoRegularInvalida com o texto recebido quando a expressão não compila', () => {
		expect(lerExclusaoPorExpressao('(')).toEqual({
			tipo: 'falha',
			erro: { tipo: 'expressaoRegularInvalida', origem: '(' },
		});
	});
});
