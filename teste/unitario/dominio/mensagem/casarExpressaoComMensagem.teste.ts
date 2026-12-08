import { describe, expect, it } from 'vitest';

import { LIMITE_DE_TEXTO_PARA_EXPRESSAO } from '@/dominio/mensagem/LIMITE_DE_TEXTO_PARA_EXPRESSAO';
import { casarExpressaoComMensagem } from '@/dominio/mensagem/casarExpressaoComMensagem';

/**
 * Verifica a aplicação de uma expressão do usuário à mensagem: casamento sem diferenciar maiúsculas e corte no
 * limite de texto.
 */
describe('casarExpressaoComMensagem', () => {
	/** Casa a expressão com a mensagem. Com a opção `i`, sem diferenciar maiúsculas de minúsculas. */
	it.each<{ mensagem: string; esperado: boolean }>([
		{ mensagem: "Cannot find name 'foo'", esperado: true },
		{ mensagem: "cannot FIND name 'foo'", esperado: true },
		{ mensagem: 'Variável sem uso', esperado: false },
	])('casa a expressão com a mensagem: "$mensagem" → $esperado', ({ mensagem, esperado }) => {
		expect(casarExpressaoComMensagem(/cannot find name/iu, mensagem)).toBe(esperado);
	});

	/**
	 * A expressão só vê o começo da mensagem, até o limite de texto: o que casa só depois do limite não casa, e o
	 * que casa no começo casa mesmo com a mensagem muito longa. Isso limita o custo de uma expressão com
	 * retrocesso catastrófico.
	 */
	it('aplica a expressão só ao começo da mensagem, até o limite de texto', () => {
		const comecoQueCasa = `final${'x'.repeat(LIMITE_DE_TEXTO_PARA_EXPRESSAO)}`;
		const casaSoDepoisDoLimite = `${'x'.repeat(LIMITE_DE_TEXTO_PARA_EXPRESSAO)}final`;

		expect(casarExpressaoComMensagem(/final/iu, comecoQueCasa)).toBe(true);
		expect(casarExpressaoComMensagem(/final/iu, casaSoDepoisDoLimite)).toBe(false);
	});
});
