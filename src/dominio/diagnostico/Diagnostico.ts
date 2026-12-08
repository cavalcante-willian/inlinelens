import type { Linha } from '@/dominio/valor/Linha';

import type { Severidade } from './Severidade';

/**
 * Um problema apontado por uma fonte de análise (o compilador, um linter), no formato próprio do domínio, e não no do
 * editor. Quem traduz o diagnóstico do editor para este tipo é o adaptador; daqui em diante nada depende da API do
 * editor.
 */
export interface Diagnostico {
	/** Linha onde o problema começa. */
	readonly linhaInicial: Linha;
	/** Linha onde o problema termina; é igual à inicial quando ele cabe numa linha só. */
	readonly linhaFinal: Linha;
	readonly severidade: Severidade;
	/** Texto do problema, como a fonte o escreveu. */
	readonly mensagem: string;
	/** Nome da fonte que apontou o problema (`eslint`, `ts`), quando ela se identifica. */
	readonly fonte?: string;
	/** Código do problema dentro da fonte (`no-unused-vars`, `2322`), sempre como texto, quando existe. */
	readonly codigo?: string;
}
