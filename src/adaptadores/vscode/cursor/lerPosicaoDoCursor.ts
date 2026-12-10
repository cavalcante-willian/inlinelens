import { normalizarDocumento } from '@/adaptadores/vscode/diagnosticos/normalizarDocumento';
import type { PosicaoDoCursor } from '@/aplicacao/portas/editor/PosicaoDoCursor';
import { lerLinha } from '@/dominio/valor/lerLinha';

import type { EditorComCursor } from './EditorComCursor';

/**
 * Lê de um editor o documento e a linha em que o cursor está.
 *
 * O documento passa por `normalizarDocumento` e a linha por `lerLinha`, como toda posição que vem do editor. Se um dos
 * dois não é válido, não há posição em que confiar: o resultado é a ausência, a mesma de não haver editor ativo.
 *
 * @param editor - o editor de texto ativo
 * @returns o documento e a linha do cursor, ou `undefined` quando o documento ou a linha não são válidos
 */
export function lerPosicaoDoCursor(editor: EditorComCursor): PosicaoDoCursor | undefined {
	const documento = normalizarDocumento(editor.document.uri);
	const linha = lerLinha(editor.selection.active.line);

	return documento.tipo === 'sucesso' && linha.tipo === 'sucesso'
		? { documento: documento.valor, linha: linha.valor }
		: undefined;
}
