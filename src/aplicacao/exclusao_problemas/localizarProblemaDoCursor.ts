import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import type { SemEditorAtivo } from '@/dominio/erro/SemEditorAtivo';
import type { SemProblemaNaLinha } from '@/dominio/erro/SemProblemaNaLinha';
import type { Resultado } from '@/dominio/resultado/Resultado';

import type { DependenciasDeLocalizarProblemaDoCursor } from './DependenciasDeLocalizarProblemaDoCursor';
import { escolherProblemaDaLinha } from './escolherProblemaDaLinha';

/**
 * Localiza o problema que a linha do cursor mostra: lê o cursor, busca os diagnósticos do documento dele e escolhe o
 * mais grave que as regras não escondem.
 *
 * Não avisa ninguém: devolve o resultado, e quem pediu decide o que mostrar.
 *
 * @param dependencias - o cursor, a fonte de diagnósticos e as regras vigentes
 * @returns o problema, ou o motivo de não haver: {@link SemEditorAtivo} ou {@link SemProblemaNaLinha}
 */
export function localizarProblemaDoCursor(
	dependencias: DependenciasDeLocalizarProblemaDoCursor,
): Resultado<Diagnostico, SemEditorAtivo | SemProblemaNaLinha> {
	const { leitorDoCursor, fonte, regrasDeExclusao } = dependencias;
	const cursor = leitorDoCursor.ler();

	return cursor === undefined
		? { tipo: 'falha', erro: { tipo: 'semEditorAtivo' } }
		: escolherProblemaDaLinha(fonte.obter(cursor.documento), regrasDeExclusao, cursor.linha);
}
