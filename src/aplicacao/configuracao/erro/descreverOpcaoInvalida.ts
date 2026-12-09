import type { OpcaoInvalida } from '@/dominio/erro/OpcaoInvalida';

/**
 * O texto para o usuário quando uma opção de configuração tem valor inválido.
 *
 * Cita só o nome da opção, para ele achá-la, e diz que o valor padrão foi usado nela. Nunca cita o valor recebido,
 * que pode ser longo ou conter um caminho.
 *
 * @param erro - a opção inválida
 * @returns a mensagem para mostrar ao usuário
 */
export function descreverOpcaoInvalida(erro: OpcaoInvalida): string {
	return `A opção "${erro.opcao}" tem um valor inválido; o valor padrão foi usado.`;
}
