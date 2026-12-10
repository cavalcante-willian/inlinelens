/**
 * O texto para o usuário quando ele pede para excluir o problema da linha, mas não há um editor de texto ativo.
 *
 * @returns a mensagem para mostrar ao usuário
 */
export function descreverSemEditorAtivo(): string {
	return 'Não há um editor de texto ativo, e nada foi alterado.';
}
