import type { ExclusaoSemFonte } from '@/dominio/erro/ExclusaoSemFonte';

/**
 * O texto para o usuário quando uma exclusão por fonte não traz o nome da fonte.
 *
 * Cita a exclusão como o usuário a escreveu, para ele achá-la na configuração, diz que foi ignorada e mostra os dois
 * formatos aceitos.
 *
 * @param erro - a exclusão sem fonte
 * @returns a mensagem para mostrar ao usuário
 */
export function descreverExclusaoSemFonte(erro: ExclusaoSemFonte): string {
	return `A exclusão "${erro.origem}" não tem a fonte e foi ignorada. Use "fonte" ou "fonte(código)".`;
}
