import assert from 'node:assert/strict';

import { DiagnosticSeverity } from 'vscode';

import { converterSeveridade } from '@/adaptadores/vscode/diagnosticos/converterSeveridade';
import type { Severidade } from '@/dominio/diagnostico/Severidade';

/**
 * Caracteriza os valores numéricos de `DiagnosticSeverity`. `SEVERIDADE_POR_VALOR_DO_EDITOR` não importa `vscode` e
 * assume os números 0 a 3, então este é o teste que os confere contra o enum real do editor, e não só contra o que a
 * tabela supõe.
 */
describe('SeveridadeDoDiagnostico', () => {
	/** Os quatro membros do enum têm os números que a tabela assume. */
	it('numera o enum de 0 (erro) a 3 (dica)', () => {
		assert.deepEqual(
			[
				DiagnosticSeverity.Error,
				DiagnosticSeverity.Warning,
				DiagnosticSeverity.Information,
				DiagnosticSeverity.Hint,
			],
			[0, 1, 2, 3],
		);
	});

	/** A conversão leva cada membro real do enum à `Severidade` certa do domínio, sem cair no valor seguro. */
	it('converte cada membro do enum na severidade do domínio', () => {
		const convertidas: readonly Severidade[] = [
			converterSeveridade(DiagnosticSeverity.Error),
			converterSeveridade(DiagnosticSeverity.Warning),
			converterSeveridade(DiagnosticSeverity.Information),
			converterSeveridade(DiagnosticSeverity.Hint),
		];

		assert.deepEqual(convertidas, ['erro', 'aviso', 'informacao', 'dica']);
	});
});
