import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import type { Documento } from '@/dominio/valor/Documento';

/**
 * A porta de onde vêm os diagnósticos, consultada por documento.
 *
 * Pedir os diagnósticos do projeto inteiro para filtrar por documento custa proporcional ao projeto, e não ao que o
 * usuário vê; por isso a consulta é sempre de um documento. Quem implementa traduz o diagnóstico do editor para o do
 * domínio.
 */
export interface FonteDeDiagnosticos {
	/**
	 * Obtém os diagnósticos de um documento.
	 *
	 * @param documento - o documento cujos diagnósticos se quer
	 * @returns os diagnósticos do documento, ou uma lista vazia quando não há nenhum
	 */
	obter(documento: Documento): readonly Diagnostico[];
}
