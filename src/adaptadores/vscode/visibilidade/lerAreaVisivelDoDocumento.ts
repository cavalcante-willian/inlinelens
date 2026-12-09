import { editoresDoDocumento } from '@/adaptadores/vscode/decoracao/editoresDoDocumento';
import type { Documento } from '@/dominio/valor/Documento';
import type { AreaVisivel } from '@/dominio/visibilidade/AreaVisivel';

import { reunirAreaVisivel } from './reunirAreaVisivel';

/**
 * Lê do editor a área que o usuário está vendo de um documento.
 *
 * Junta o que todos os editores visíveis do documento mostram. Um documento sem editor visível não tem área, e não
 * tem onde ser desenhado.
 *
 * @param documento - o documento, na forma textual do endereço
 * @returns a área visível, ou `undefined` quando o documento não está visível
 */
export function lerAreaVisivelDoDocumento(documento: Documento): AreaVisivel | undefined {
	return reunirAreaVisivel(editoresDoDocumento(documento));
}
