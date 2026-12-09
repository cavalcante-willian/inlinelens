import { describe, expect, it } from 'vitest';

import type { DiagnosticoDoEditor } from '@/adaptadores/vscode/diagnosticos/DiagnosticoDoEditor';
import { converterDiagnostico } from '@/adaptadores/vscode/diagnosticos/converterDiagnostico';

/**
 * Monta um diagnóstico do editor, por estrutura, sem o módulo `vscode`.
 *
 * @param alteracoes - os campos que o cenário muda em relação ao diagnóstico mínimo
 * @returns o diagnóstico do editor, de uma linha só e severidade 0
 */
function diagnosticoDoEditor(alteracoes: Partial<DiagnosticoDoEditor> = {}): DiagnosticoDoEditor {
	return { range: { start: { line: 2 }, end: { line: 2 } }, severity: 0, message: 'problema', ...alteracoes };
}

/**
 * Verifica `converterDiagnostico`: os campos viram os do domínio, a fonte e o código só entram quando existem, e uma
 * linha inválida recusa o diagnóstico inteiro.
 */
describe('converterDiagnostico', () => {
	/** Um diagnóstico mínimo vira um diagnóstico do domínio sem fonte e sem código, e esses campos nem existem. */
	it('converte o diagnóstico mínimo, sem fonte nem código', () => {
		const resultado = converterDiagnostico(diagnosticoDoEditor());

		expect(resultado).toStrictEqual({
			tipo: 'sucesso',
			valor: { linhaInicial: 2, linhaFinal: 2, severidade: 'erro', mensagem: 'problema' },
		});
	});

	/** A fonte e o código aparecem quando existem, e o código numérico vira texto. */
	it('inclui a fonte e o código quando existem', () => {
		const resultado = converterDiagnostico(diagnosticoDoEditor({ source: 'ts', code: 2322, severity: 1 }));

		expect(resultado).toStrictEqual({
			tipo: 'sucesso',
			valor: {
				linhaInicial: 2,
				linhaFinal: 2,
				severidade: 'aviso',
				mensagem: 'problema',
				fonte: 'ts',
				codigo: '2322',
			},
		});
	});

	/** Um problema que atravessa linhas guarda a linha inicial e a final, cada uma no seu campo. */
	it('guarda a linha inicial e a final de um problema de várias linhas', () => {
		const resultado = converterDiagnostico(
			diagnosticoDoEditor({ range: { start: { line: 1 }, end: { line: 4 } } }),
		);

		expect(resultado).toStrictEqual({
			tipo: 'sucesso',
			valor: { linhaInicial: 1, linhaFinal: 4, severidade: 'erro', mensagem: 'problema' },
		});
	});

	/** Um código de formato desconhecido é considerado ausente, e a conversão continua. */
	it('ignora um código de formato desconhecido', () => {
		const resultado = converterDiagnostico(diagnosticoDoEditor({ code: { value: { fundo: true } } }));

		expect(resultado).toStrictEqual({
			tipo: 'sucesso',
			valor: { linhaInicial: 2, linhaFinal: 2, severidade: 'erro', mensagem: 'problema' },
		});
	});

	/** Uma linha inicial que não é um inteiro maior ou igual a zero recusa o diagnóstico, com o valor recebido. */
	it('recusa o diagnóstico de linha inicial inválida', () => {
		const resultado = converterDiagnostico(
			diagnosticoDoEditor({ range: { start: { line: -1 }, end: { line: 3 } } }),
		);

		expect(resultado).toStrictEqual({ tipo: 'falha', erro: { tipo: 'linhaInvalida', recebido: -1 } });
	});

	/** Uma linha final inválida também recusa o diagnóstico. */
	it('recusa o diagnóstico de linha final inválida', () => {
		const resultado = converterDiagnostico(
			diagnosticoDoEditor({ range: { start: { line: 1 }, end: { line: Number.NaN } } }),
		);

		expect(resultado).toStrictEqual({ tipo: 'falha', erro: { tipo: 'linhaInvalida', recebido: Number.NaN } });
	});
});
