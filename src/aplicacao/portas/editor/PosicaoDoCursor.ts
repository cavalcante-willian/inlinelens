import type { Documento } from '@/dominio/valor/Documento';
import type { Linha } from '@/dominio/valor/Linha';

/**
 * Onde o cursor está: o documento e a linha. A coluna não importa, porque os problemas se agrupam por linha.
 */
export interface PosicaoDoCursor {
	/** O documento do editor ativo, na forma textual do endereço. */
	readonly documento: Documento;
	/** A linha do cursor, base zero. */
	readonly linha: Linha;
}
