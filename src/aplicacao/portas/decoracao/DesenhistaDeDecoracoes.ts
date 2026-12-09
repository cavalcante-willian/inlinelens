import type { Documento } from '@/dominio/valor/Documento';

import type { DecoracaoDeLinha } from './DecoracaoDeLinha';

/**
 * A porta que mostra as decorações de um documento no editor.
 *
 * Cada chamada substitui o conjunto inteiro daquele documento, e não acrescenta: entregar uma lista vazia limpa o
 * documento. Por isso o chamador não reenvia o que não mudou. Quem implementa é dono dos tipos de decoração do editor
 * e os libera ao ser descartado.
 */
export interface DesenhistaDeDecoracoes {
	/**
	 * Substitui as decorações de um documento.
	 *
	 * @param documento - o documento onde desenhar
	 * @param decoracoes - tudo o que deve ficar desenhado nele; vazia, para limpar
	 */
	desenhar(documento: Documento, decoracoes: readonly DecoracaoDeLinha[]): void;
}
