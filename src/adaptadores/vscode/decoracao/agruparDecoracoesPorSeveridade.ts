import type { DecoracaoDeLinha } from '@/aplicacao/portas/decoracao/DecoracaoDeLinha';
import type { Severidade } from '@/dominio/diagnostico/Severidade';

/**
 * Separa as decorações por severidade, porque o editor guarda um conjunto de decorações por tipo, e há um tipo por
 * severidade.
 *
 * Toda severidade aparece no resultado, mesmo sem nenhuma decoração: a lista vazia é o que limpa, no editor, o que
 * aquele tipo mostrava antes. Dentro de cada severidade, a ordem de entrada é mantida.
 *
 * @param decoracoes - tudo o que deve ficar desenhado no documento
 * @returns as decorações de cada severidade
 */
export function agruparDecoracoesPorSeveridade(
	decoracoes: readonly DecoracaoDeLinha[],
): Readonly<Record<Severidade, readonly DecoracaoDeLinha[]>> {
	const daSeveridade = (severidade: Severidade): readonly DecoracaoDeLinha[] =>
		decoracoes.filter(decoracao => decoracao.severidade === severidade);

	return {
		erro: daSeveridade('erro'),
		aviso: daSeveridade('aviso'),
		informacao: daSeveridade('informacao'),
		dica: daSeveridade('dica'),
	};
}
