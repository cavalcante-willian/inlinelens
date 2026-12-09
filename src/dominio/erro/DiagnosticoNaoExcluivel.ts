/**
 * O diagnóstico não pode virar uma regra de exclusão: não tem fonte, ou a fonte não cabe no formato `fonte` e
 * `fonte(codigo)` das regras. O chamador deve avisar o usuário de que nada foi alterado.
 *
 * Não leva o diagnóstico: o texto dele pode conter trechos de código do usuário, e não há uso para ele aqui.
 */
export interface DiagnosticoNaoExcluivel {
	readonly tipo: 'diagnosticoNaoExcluivel';
}
