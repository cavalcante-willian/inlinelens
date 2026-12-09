import type { DocumentoInvalido } from '@/dominio/erro/DocumentoInvalido';
import type { Resultado } from '@/dominio/resultado/Resultado';

import type { Documento } from './Documento';
import { ehDocumentoValido } from './ehDocumentoValido';

/**
 * Lê um documento de um dado cru. É o único ponto que fabrica um `Documento` a partir de um valor de fora do domínio.
 *
 * @param valorBruto - o valor como chegou, já na forma textual normalizada que o adaptador escolheu
 * @returns o documento, ou {@link DocumentoInvalido} quando o valor não é um texto com conteúdo
 */
export function lerDocumento(valorBruto: unknown): Resultado<Documento, DocumentoInvalido> {
	return ehDocumentoValido(valorBruto)
		? { tipo: 'sucesso', valor: valorBruto }
		: { tipo: 'falha', erro: { tipo: 'documentoInvalido', recebido: valorBruto } };
}
