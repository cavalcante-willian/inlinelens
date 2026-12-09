import { describe, expect, it } from 'vitest';

import { formatarValorDoContexto } from '@/adaptadores/vscode/log/formatarValorDoContexto';

/**
 * Verifica `formatarValorDoContexto`: o texto vai entre aspas, como JSON, e o número e o booleano vão como são.
 */
describe('formatarValorDoContexto', () => {
	/** Um texto simples vai entre aspas, para não se confundir com um número ou um booleano. */
	it('põe um texto entre aspas', () => {
		expect(formatarValorDoContexto('linhaInvalida')).toBe('"linhaInvalida"');
	});

	/** Uma quebra de linha dentro do texto é escapada, e não vira uma linha de log falsa. */
	it('escapa a quebra de linha de um texto, para não forjar uma linha de log', () => {
		expect(formatarValorDoContexto('a\n[error] forjada')).toBe('"a\\n[error] forjada"');
	});

	/** Um texto com aspas e espaços fica inteiro dentro das aspas, sem se confundir com o par seguinte. */
	it('mantém espaços e escapa aspas dentro de um texto', () => {
		expect(formatarValorDoContexto('dois "mundos" juntos')).toBe('"dois \\"mundos\\" juntos"');
	});

	/** Número e booleano vão sem aspas. */
	it.each<{ valor: number | boolean; esperado: string }>([
		{ valor: 3, esperado: '3' },
		{ valor: 0, esperado: '0' },
		{ valor: -1.5, esperado: '-1.5' },
		{ valor: true, esperado: 'true' },
		{ valor: false, esperado: 'false' },
	])('escreve $valor como $esperado, sem aspas', ({ valor, esperado }) => {
		expect(formatarValorDoContexto(valor)).toBe(esperado);
	});
});
