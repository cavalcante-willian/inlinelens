import type { DecoracaoDeLinha } from '@/aplicacao/portas/decoracao/DecoracaoDeLinha';
import type { Linha } from '@/dominio/valor/Linha';

import type { OpcaoDeDecoracao } from './OpcaoDeDecoracao';
import { montarOpcaoDeDecoracao } from './montarOpcaoDeDecoracao';

/**
 * Monta as opções de um grupo de decorações, uma por decoração, na ordem de entrada.
 *
 * O intervalo de cada linha vem de `criarIntervalo`, que é do editor, para a função não depender da classe do editor
 * e rodar em Node.
 *
 * @param decoracoes - as decorações de uma severidade
 * @param criarIntervalo - leva o índice de uma linha ao intervalo que o editor entende
 * @returns as opções para entregar a `setDecorations`, vazia quando o grupo é vazio
 */
export function montarOpcoesDoGrupo<I>(
	decoracoes: readonly DecoracaoDeLinha[],
	criarIntervalo: (linha: Linha) => I,
): readonly OpcaoDeDecoracao<I>[] {
	return decoracoes.map(decoracao => montarOpcaoDeDecoracao(criarIntervalo(decoracao.linha), decoracao));
}
