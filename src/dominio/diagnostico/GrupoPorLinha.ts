import type { Linha } from '@/dominio/valor/Linha';

import type { Diagnostico } from './Diagnostico';

/** Os diagnósticos que começam numa mesma linha, do mais grave para o menos grave. */
export interface GrupoPorLinha {
	readonly linha: Linha;
	/** Ordenados por gravidade; os de mesma gravidade mantêm a ordem em que chegaram. */
	readonly diagnosticos: readonly Diagnostico[];
}
