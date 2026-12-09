import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';

import type { RegraDeExclusao } from './RegraDeExclusao';

/**
 * Tira dos diagnósticos os que alguma regra de exclusão esconde.
 *
 * Um diagnóstico basta ser excluído por uma regra para sair: as regras não se combinam, cada uma decide sozinha. Os
 * que ficam mantêm a ordem em que chegaram, e a lista recebida não é alterada.
 *
 * @param diagnosticos - os diagnósticos de um documento, como a fonte os entregou
 * @param regras - as regras de exclusão vigentes
 * @returns os diagnósticos que nenhuma regra exclui
 */
export function removerDiagnosticosExcluidos(
	diagnosticos: readonly Diagnostico[],
	regras: readonly RegraDeExclusao[],
): readonly Diagnostico[] {
	return diagnosticos.filter(diagnostico => !regras.some(regra => regra.exclui(diagnostico)));
}
