import type { PedidoDeAtualizacao } from '@/aplicacao/atualizacao_decoracoes/PedidoDeAtualizacao';
import { atualizarDecoracoes } from '@/aplicacao/atualizacao_decoracoes/atualizarDecoracoes';
import type { Documento } from '@/dominio/valor/Documento';

import type { DependenciasDeAtualizarDocumentos } from './DependenciasDeAtualizarDocumentos';

/**
 * Atualiza as decorações de cada documento que o usuário está vendo, e só desses.
 *
 * Monta o pedido de cada documento com a área visível dele e chama o caso de uso. Um documento sem área não está
 * visível: não tem onde ser desenhado, e pular não altera a memória do que já foi desenhado, então ele é atualizado
 * por inteiro quando voltar a aparecer.
 *
 * @param dependencias - o caso de uso, a configuração vigente e a leitura da área visível
 * @param documentos - os documentos cujos diagnósticos mudaram
 */
export function atualizarDocumentosVisiveis(
	dependencias: DependenciasDeAtualizarDocumentos,
	documentos: readonly Documento[],
): void {
	const { atualizacao, carregada, lerAreaVisivel } = dependencias;
	const pedidos = documentos.flatMap((documento): readonly PedidoDeAtualizacao[] => {
		const areaVisivel = lerAreaVisivel(documento);

		return areaVisivel === undefined ? [] : [{ documento, areaVisivel, carregada }];
	});

	pedidos.forEach(pedido => {
		atualizarDecoracoes(atualizacao, pedido);
	});
}
