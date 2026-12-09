/**
 * O texto para o usuário quando o editor recusou gravar a configuração.
 *
 * Diz que a exclusão que ele pediu não foi feita. Não repete o motivo que o editor deu, que serve a quem diagnostica e
 * pode conter caminho de arquivo.
 *
 * @returns a mensagem para mostrar ao usuário
 */
export function descreverConfiguracaoRecusada(): string {
	return 'O editor recusou gravar a configuração, e a exclusão não foi feita.';
}
