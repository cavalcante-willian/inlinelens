import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import { acharDiagnosticoMaisGrave } from '@/dominio/diagnostico/acharDiagnosticoMaisGrave';
import { agruparDiagnosticosPorLinha } from '@/dominio/diagnostico/agruparDiagnosticosPorLinha';
import type { SemProblemaNaLinha } from '@/dominio/erro/SemProblemaNaLinha';
import type { RegraDeExclusao } from '@/dominio/exclusao/RegraDeExclusao';
import { removerDiagnosticosExcluidos } from '@/dominio/exclusao/removerDiagnosticosExcluidos';
import type { Resultado } from '@/dominio/resultado/Resultado';
import type { Linha } from '@/dominio/valor/Linha';

/**
 * Escolhe o problema que o usuário vê numa linha: o mais grave dos que as regras de exclusão não escondem.
 *
 * É o que a linha mostra, e por isso é o que o usuário tem em mente ao pedir para excluir "o problema da linha". Um
 * problema já escondido por uma regra não conta, porque ele não aparece. Os problemas se agrupam pela linha onde
 * começam, como no desenho.
 *
 * @param diagnosticos - os diagnósticos do documento
 * @param regras - as regras de exclusão vigentes
 * @param linha - a linha do cursor
 * @returns o problema mais grave da linha, ou {@link SemProblemaNaLinha} quando a linha não mostra nenhum
 */
export function escolherProblemaDaLinha(
	diagnosticos: readonly Diagnostico[],
	regras: readonly RegraDeExclusao[],
	linha: Linha,
): Resultado<Diagnostico, SemProblemaNaLinha> {
	const grupo = agruparDiagnosticosPorLinha(removerDiagnosticosExcluidos(diagnosticos, regras)).find(
		doGrupo => doGrupo.linha === linha,
	);

	return grupo === undefined
		? { tipo: 'falha', erro: { tipo: 'semProblemaNaLinha' } }
		: { tipo: 'sucesso', valor: acharDiagnosticoMaisGrave(grupo) };
}
