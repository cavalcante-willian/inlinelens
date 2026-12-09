import type { Uri } from 'vscode';

import { normalizarDocumento } from '@/adaptadores/vscode/diagnosticos/normalizarDocumento';
import { garantirPresente } from '@/dominio/invariante/garantirPresente';
import type { Documento } from '@/dominio/valor/Documento';

/**
 * Obtém o `Documento` de um endereço pelo mesmo caminho do produto, `normalizarDocumento`.
 *
 * @param endereco - o endereço de um documento do editor
 * @returns o documento; a forma textual de um endereço real nunca é vazia, então a falha é uma invariante violada
 */
export function documentoDoEditor(endereco: Uri): Documento {
	const resultado = normalizarDocumento(endereco);

	return garantirPresente(
		resultado.tipo === 'sucesso' ? resultado.valor : undefined,
		'a forma textual de uma Uri real não é vazia',
	);
}
