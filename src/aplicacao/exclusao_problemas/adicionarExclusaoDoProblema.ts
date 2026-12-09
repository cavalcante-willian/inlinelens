import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import type { ErroDeExclusao } from '@/dominio/erro/ErroDeExclusao';
import { montarTextoDeExclusao } from '@/dominio/exclusao/montarTextoDeExclusao';
import type { Resultado } from '@/dominio/resultado/Resultado';

import type { DependenciasDaGravacaoDeExclusao } from './DependenciasDaGravacaoDeExclusao';

/**
 * Grava, na configuração do usuário, a regra que exclui o problema.
 *
 * Monta a regra a partir do diagnóstico e a entrega ao escritor pela fila de escritas: duas exclusões seguidas não se
 * intercalam, e a segunda só começa depois da primeira, relendo a lista atual dentro da operação. Não avisa ninguém:
 * devolve o resultado, e quem pediu decide o que mostrar.
 *
 * @param dependencias - o escritor da configuração e a fila das escritas
 * @param diagnostico - o problema que o usuário quer esconder
 * @returns `sucesso`, ou a falha: o diagnóstico não dá uma regra, ou o editor recusou a gravação
 */
export async function adicionarExclusaoDoProblema(
	dependencias: DependenciasDaGravacaoDeExclusao,
	diagnostico: Diagnostico,
): Promise<Resultado<void, ErroDeExclusao>> {
	const { escritor, serializador } = dependencias;
	const regra = montarTextoDeExclusao(diagnostico);
	return regra.tipo === 'falha'
		? regra
		: serializador.executar(() => escritor.adicionarExclusaoPorFonte(regra.valor));
}
