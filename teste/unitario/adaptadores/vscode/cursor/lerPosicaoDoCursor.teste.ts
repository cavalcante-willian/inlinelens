import { describe, expect, it } from 'vitest';

import type { EditorComCursor } from '@/adaptadores/vscode/cursor/EditorComCursor';
import { lerPosicaoDoCursor } from '@/adaptadores/vscode/cursor/lerPosicaoDoCursor';

import { documentoDe } from '@teste/fixtures/valor/documentoDe';
import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/**
 * Monta um editor falso com o endereço e a linha do cursor.
 *
 * @param endereco - a forma textual do endereço do documento
 * @param linha - a linha da extremidade ativa da seleção
 * @returns o editor falso
 */
function editorEm(endereco: string, linha: number): EditorComCursor {
	return { document: { uri: { toString: () => endereco } }, selection: { active: { line: linha } } };
}

/** Verifica que a posição do cursor é o documento e a linha, e que um dos dois inválido dá a ausência. */
describe('lerPosicaoDoCursor', () => {
	/** O documento é a forma textual do endereço, e a linha é a da extremidade ativa da seleção. */
	it('lê o documento e a linha do cursor', () => {
		expect(lerPosicaoDoCursor(editorEm('file:///a.ts', 7))).toStrictEqual({
			documento: documentoDe('file:///a.ts'),
			linha: linhaDe(7),
		});
	});

	/** A primeira linha do documento é a linha zero, e é válida. */
	it('aceita a primeira linha', () => {
		expect(lerPosicaoDoCursor(editorEm('file:///a.ts', 0))?.linha).toBe(linhaDe(0));
	});

	/** Um endereço sem forma textual não identifica documento, e não há posição em que confiar. */
	it('devolve a ausência quando o endereço não tem forma textual', () => {
		expect(lerPosicaoDoCursor(editorEm('', 3))).toBeUndefined();
	});

	/** Uma linha negativa ou fracionária não é linha, e não há posição em que confiar. */
	it.each([-1, 2.5])('devolve a ausência quando a linha é %s', linha => {
		expect(lerPosicaoDoCursor(editorEm('file:///a.ts', linha))).toBeUndefined();
	});
});
