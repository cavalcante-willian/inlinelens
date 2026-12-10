import { listarErroDoResultado } from '@/dominio/resultado/listarErroDoResultado';
import { listarValorDoResultado } from '@/dominio/resultado/listarValorDoResultado';

import type { DependenciasDeExcluirProblemaDaLinha } from './DependenciasDeExcluirProblemaDaLinha';
import { descreverErroDeExclusao } from './descreverErroDeExclusao';
import { excluirProblema } from './excluirProblema';
import { localizarProblemaDoCursor } from './localizarProblemaDoCursor';

/**
 * O caso de uso de excluir o problema da linha do cursor: localiza o problema que a linha mostra e o exclui.
 *
 * Foi o usuário quem pediu, então o que impede o pedido de ser atendido vira uma mensagem de erro visível: não haver
 * editor de texto ativo, e a linha do cursor não mostrar nenhum problema. Nenhum dos dois é falha da extensão, e por
 * isso não vai ao log. A exclusão em si, e as falhas dela, são de {@link excluirProblema}.
 *
 * @param dependencias - o que localiza o problema e o que excluir um problema precisa
 */
export async function excluirProblemaDaLinha(dependencias: DependenciasDeExcluirProblemaDaLinha): Promise<void> {
	const localizado = localizarProblemaDoCursor(dependencias);

	listarErroDoResultado(localizado).forEach(erro => {
		dependencias.notificadorDeErro.informarErro(descreverErroDeExclusao(erro));
	});
	await Promise.all(listarValorDoResultado(localizado).map(problema => excluirProblema(dependencias, problema)));
}
