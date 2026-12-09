import { type TextEditor, window } from 'vscode';

import type { Documento } from '@/dominio/valor/Documento';

/**
 * Lista os editores visíveis que mostram um documento.
 *
 * `setDecorations` é do editor, e não do documento: o mesmo documento pode estar em mais de um editor visível, numa
 * divisão por exemplo, e todos precisam das decorações. O documento é achado pela forma textual do endereço, a mesma
 * que o `Documento` carrega, e nunca por referência. Um documento sem editor visível não tem onde ser desenhado.
 *
 * @param documento - o documento procurado
 * @returns os editores visíveis dele, ou uma lista vazia
 */
export function editoresDoDocumento(documento: Documento): readonly TextEditor[] {
	return window.visibleTextEditors.filter(editor => editor.document.uri.toString() === documento);
}
