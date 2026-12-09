import type { Linha } from '@/dominio/valor/Linha';

/**
 * O trecho do documento que o usuário está vendo, da primeira à última linha visível, ambas inclusive.
 */
export interface AreaVisivel {
	readonly primeiraLinha: Linha;
	readonly ultimaLinha: Linha;
}
