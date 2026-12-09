/**
 * O texto para o usuário quando o problema que ele quis excluir não dá uma regra de exclusão.
 *
 * Diz o que aconteceu e que nada foi alterado. Não cita o problema: o texto dele pode conter trechos de código.
 *
 * @returns a mensagem para mostrar ao usuário
 */
export function descreverDiagnosticoNaoExcluivel(): string {
	return 'Este problema não tem uma fonte que possa virar regra de exclusão, e nada foi alterado.';
}
