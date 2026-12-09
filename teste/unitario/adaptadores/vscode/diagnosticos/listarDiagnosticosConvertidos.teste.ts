import { describe, expect, it, vi } from 'vitest';

import type { DiagnosticoDoEditor } from '@/adaptadores/vscode/diagnosticos/DiagnosticoDoEditor';
import { listarDiagnosticosConvertidos } from '@/adaptadores/vscode/diagnosticos/listarDiagnosticosConvertidos';
import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';

/**
 * Monta um diagnóstico do editor de uma linha só, com a mensagem dada.
 *
 * @param mensagem - o texto do problema
 * @param linha - a linha do problema, válida ou não
 * @returns o diagnóstico do editor, de severidade 0
 */
function diagnosticoNaLinha(mensagem: string, linha: number): DiagnosticoDoEditor {
	return { range: { start: { line: linha }, end: { line: linha } }, severity: 0, message: mensagem };
}

/**
 * Prepara o cenário: um registrador de aviso falso, tipado pela porta.
 *
 * @returns o registrador, para entregar à função, e o dublê de `aviso`, para conferir
 */
function preparar(): { readonly registrador: RegistradorDeAviso; readonly aviso: ReturnType<typeof vi.fn> } {
	const aviso = vi.fn<RegistradorDeAviso['aviso']>();

	return { registrador: { aviso }, aviso };
}

/**
 * Verifica `listarDiagnosticosConvertidos`: converte todos, na ordem, e descarta com aviso, sem derrubar os outros,
 * o que não tem linha válida.
 */
describe('listarDiagnosticosConvertidos', () => {
	/** Sem diagnósticos, a lista é vazia e nada é registrado. */
	it('devolve uma lista vazia, sem aviso, para nenhum diagnóstico', () => {
		const { registrador, aviso } = preparar();

		expect(listarDiagnosticosConvertidos(registrador, [])).toStrictEqual([]);
		expect(aviso).not.toHaveBeenCalled();
	});

	/** Todos válidos: saem convertidos, na ordem de entrada, sem aviso. */
	it('converte todos os diagnósticos válidos, na ordem de entrada', () => {
		const { registrador, aviso } = preparar();

		const lista = listarDiagnosticosConvertidos(registrador, [
			diagnosticoNaLinha('b', 5),
			diagnosticoNaLinha('a', 1),
		]);

		expect(lista.map(diagnostico => diagnostico.mensagem)).toStrictEqual(['b', 'a']);
		expect(aviso).not.toHaveBeenCalled();
	});

	/** O de linha inválida é descartado e os outros seguem. */
	it('descarta o de linha inválida e mantém os outros', () => {
		const { registrador } = preparar();

		const lista = listarDiagnosticosConvertidos(registrador, [
			diagnosticoNaLinha('antes', 0),
			diagnosticoNaLinha('ruim', -3),
			diagnosticoNaLinha('depois', 7),
		]);

		expect(lista.map(diagnostico => diagnostico.mensagem)).toStrictEqual(['antes', 'depois']);
	});

	/** Cada descarte vira um aviso, só com a variante: nem a mensagem do problema nem o valor recebido vão ao log. */
	it('registra um aviso por descarte, só com a variante do erro', () => {
		const { registrador, aviso } = preparar();

		listarDiagnosticosConvertidos(registrador, [
			diagnosticoNaLinha('segredo', -1),
			diagnosticoNaLinha('outro', -2),
		]);

		expect(aviso).toHaveBeenCalledTimes(2);
		expect(aviso).toHaveBeenNthCalledWith(1, 'Diagnóstico descartado', { tipo: 'linhaInvalida' });
		expect(aviso).toHaveBeenNthCalledWith(2, 'Diagnóstico descartado', { tipo: 'linhaInvalida' });
	});
});
