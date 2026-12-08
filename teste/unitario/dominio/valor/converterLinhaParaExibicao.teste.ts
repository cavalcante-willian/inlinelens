import { describe, expect, it } from 'vitest';

import { converterLinhaParaExibicao } from '@/dominio/valor/converterLinhaParaExibicao';

import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/** Verifica a conversão da linha de base zero para o número que o usuário lê, somando um. */
describe('converterLinhaParaExibicao', () => {
	/**
	 * A linha de base zero ganha um: a primeira linha do editor (0) aparece como 1. É a única conversão para base
	 * um do domínio.
	 */
	it.each<{ linha: number; esperado: number }>([
		{ linha: 0, esperado: 1 },
		{ linha: 9, esperado: 10 },
		{ linha: 1203, esperado: 1204 },
	])('soma um à linha de base zero: linha $linha aparece como $esperado', ({ linha, esperado }) => {
		expect(converterLinhaParaExibicao(linhaDe(linha))).toBe(esperado);
	});
});
