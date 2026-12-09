import type { ExpressaoRegularInvalida } from '@/dominio/erro/ExpressaoRegularInvalida';

/**
 * O texto para o usuário quando uma expressão regular de exclusão não compila.
 *
 * Cita a expressão como o usuário a escreveu, para ele achá-la na configuração, e diz que só ela foi ignorada.
 *
 * @param erro - a expressão regular inválida
 * @returns a mensagem para mostrar ao usuário
 */
export function descreverExpressaoRegularInvalida(erro: ExpressaoRegularInvalida): string {
	return `A expressão regular "${erro.origem}" é inválida e foi ignorada.`;
}
