import { describe, expect, it } from 'vitest';

import { SEVERIDADE_POR_VALOR_DO_EDITOR } from '@/adaptadores/vscode/diagnosticos/SEVERIDADE_POR_VALOR_DO_EDITOR';
import { converterSeveridade } from '@/adaptadores/vscode/diagnosticos/converterSeveridade';
import type { Severidade } from '@/dominio/diagnostico/Severidade';

/** Verifica `converterSeveridade` e a tabela dela: os quatro valores do editor, e o valor que ela não conhece. */
describe('converterSeveridade', () => {
	/**
	 * O editor numera as severidades de 0 a 3 (`DiagnosticSeverity.Error` a `Hint`), e a tabela leva cada número à sua
	 * união de texto. Como a tabela não importa `vscode`, este teste fixa os números que ela assume; conferi-los
	 * contra o enum real do editor é papel de um teste de integração.
	 */
	it.each<{ valor: number; esperada: Severidade }>([
		{ valor: 0, esperada: 'erro' },
		{ valor: 1, esperada: 'aviso' },
		{ valor: 2, esperada: 'informacao' },
		{ valor: 3, esperada: 'dica' },
	])('converte o valor $valor em $esperada', ({ valor, esperada }) => {
		expect(converterSeveridade(valor)).toBe(esperada);
	});

	/** Uma severidade que uma versão futura do editor acrescente vira `informacao`, e não um `undefined` que vaza. */
	it.each<{ valor: number }>([{ valor: 4 }, { valor: -1 }, { valor: 1.5 }, { valor: Number.NaN }])(
		'converte o valor desconhecido $valor em informacao',
		({ valor }) => {
			expect(converterSeveridade(valor)).toBe('informacao');
		},
	);

	/** A tabela cobre exatamente os quatro valores: um quinto, ou a falta de um, seria uma mudança deliberada. */
	it('tem uma entrada para cada uma das quatro severidades', () => {
		expect(Object.keys(SEVERIDADE_POR_VALOR_DO_EDITOR)).toEqual(['0', '1', '2', '3']);
	});
});
