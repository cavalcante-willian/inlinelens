import type { TextEditorDecorationType } from 'vscode';

import type { Severidade } from '@/dominio/diagnostico/Severidade';

import { criarTipoDeDecoracao } from './criarTipoDeDecoracao';

/**
 * Cria os quatro tipos de decoração, um por severidade.
 *
 * @returns o tipo de cada severidade, que o chamador passa a possuir e deve liberar
 */
export function criarTiposDeDecoracao(): Readonly<Record<Severidade, TextEditorDecorationType>> {
	return {
		erro: criarTipoDeDecoracao('erro'),
		aviso: criarTipoDeDecoracao('aviso'),
		informacao: criarTipoDeDecoracao('informacao'),
		dica: criarTipoDeDecoracao('dica'),
	};
}
