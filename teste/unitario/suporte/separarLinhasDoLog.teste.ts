import { describe, expect, it } from 'vitest';

import { separarLinhasDoLog } from '@teste/integracao/suporte/separarLinhasDoLog';

/** Verifica `separarLinhasDoLog`: o fim de linha do sistema não fica nas linhas, e as linhas vazias saem. */
describe('separarLinhasDoLog', () => {
	/** Com `\n`, o fim de linha de Linux e de macOS, cada linha vem inteira. */
	it('separa as linhas com fim de linha `\\n`', () => {
		expect(separarLinhasDoLog('[info] a\n[error] b\n')).toEqual(['[info] a', '[error] b']);
	});

	/** Com `\r\n`, o fim de linha do Windows, nenhuma linha termina em `\r`, como um `endsWith` precisa. */
	it('separa as linhas com fim de linha `\\r\\n` sem deixar `\\r` no fim', () => {
		const linhas = separarLinhasDoLog('[info] a\r\n[error] b\r\n');

		expect(linhas).toEqual(['[info] a', '[error] b']);
		expect(linhas.every(linha => linha.endsWith('a') || linha.endsWith('b'))).toBe(true);
	});

	/** Linhas vazias, no meio ou no fim, não entram. */
	it('descarta as linhas vazias', () => {
		expect(separarLinhasDoLog('a\n\nb\r\n\r\n')).toEqual(['a', 'b']);
	});

	/** Um arquivo vazio não tem linhas. */
	it('devolve uma lista vazia para um texto vazio', () => {
		expect(separarLinhasDoLog('')).toEqual([]);
	});
});
