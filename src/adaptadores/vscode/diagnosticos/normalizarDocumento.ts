import type { Uri } from 'vscode';

import type { DocumentoInvalido } from '@/dominio/erro/DocumentoInvalido';
import type { Resultado } from '@/dominio/resultado/Resultado';
import type { Documento } from '@/dominio/valor/Documento';
import { lerDocumento } from '@/dominio/valor/lerDocumento';

/**
 * Converte o endereço de um documento do editor na identidade textual dele, o `Documento` do domínio.
 *
 * O editor entrega o mesmo documento em objetos `Uri` que podem ou não ser a mesma referência, então nunca se compara
 * por `===`: o que circula no código é a forma textual (`toString`), igual para o mesmo documento. É o único ponto da
 * fronteira que fabrica um `Documento` a partir do editor.
 *
 * @param uri - o endereço do documento; só o `toString` dele é usado
 * @returns o documento, ou {@link DocumentoInvalido} se a forma textual vier vazia
 */
export function normalizarDocumento(uri: Pick<Uri, 'toString'>): Resultado<Documento, DocumentoInvalido> {
	return lerDocumento(uri.toString());
}
