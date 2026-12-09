/**
 * O texto para o usuário quando a margem configurada não é uma medida aceita.
 *
 * Diz que o valor padrão foi usado e mostra o formato aceito, com um exemplo. Não cita o que foi recebido.
 *
 * @returns a mensagem para mostrar ao usuário
 */
export function descreverMargemInvalida(): string {
	return 'A margem é inválida e o padrão foi usado. Use um número com ch, px, em ou rem, como "4ch".';
}
