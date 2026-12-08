import type { Diagnostico } from './Diagnostico';
import type { GrupoPorLinha } from './GrupoPorLinha';
import { compararPorGravidade } from './compararPorGravidade';

/**
 * Agrupa os diagnósticos pela linha onde começam e ordena cada grupo por gravidade.
 *
 * Os grupos saem na ordem crescente de linha, e dentro de cada um o erro vem antes do aviso, o aviso antes da
 * informação e a informação antes da dica; a ordenação é estável, então diagnósticos de mesma gravidade mantêm a ordem
 * em que chegaram. A lista recebida não é alterada.
 *
 * @param diagnosticos - os diagnósticos de um documento, em qualquer ordem
 * @returns um grupo por linha que tem diagnóstico; lista vazia quando não há nenhum
 */
export function agruparDiagnosticosPorLinha(diagnosticos: readonly Diagnostico[]): readonly GrupoPorLinha[] {
	return [...Map.groupBy(diagnosticos, diagnostico => diagnostico.linhaInicial)]
		.toSorted(([linhaA], [linhaB]) => linhaA - linhaB)
		.map(([linha, doGrupo]) => ({ linha, diagnosticos: doGrupo.toSorted(compararPorGravidade) }));
}
