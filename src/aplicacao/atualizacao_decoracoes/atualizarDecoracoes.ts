import { agruparDiagnosticosPorLinha } from '@/dominio/diagnostico/agruparDiagnosticosPorLinha';
import { removerDiagnosticosExcluidos } from '@/dominio/exclusao/removerDiagnosticosExcluidos';
import { selecionarGruposComMensagem } from '@/dominio/visibilidade/selecionarGruposComMensagem';

import type { DependenciasDeAtualizarDecoracoes } from './DependenciasDeAtualizarDecoracoes';
import type { PedidoDeAtualizacao } from './PedidoDeAtualizacao';
import { filtrarDecoracoesRepetidas } from './filtrarDecoracoesRepetidas';
import { montarDecoracoesDoDocumento } from './montarDecoracoesDoDocumento';
import { registrarLimiteDeMensagens } from './registrarLimiteDeMensagens';

/**
 * O caso de uso de atualizar as decorações de um documento.
 *
 * Lê os diagnósticos do documento, tira os que as regras de exclusão escondem, agrupa por linha, escolhe as linhas que
 * recebem texto, monta uma decoração por linha e entrega ao desenhista, mas só quando o resultado difere do que o
 * documento já tem. É síncrono e curto. Roda a cada evento de diagnóstico, então só registra no log o que muda de
 * estado: o documento passar a atingir o limite de mensagens, uma vez.
 *
 * @param dependencias - a fonte de diagnósticos, o desenhista, as memórias e a porta de log
 * @param pedido - o documento, a área visível e a configuração vigente
 */
export function atualizarDecoracoes(
	dependencias: DependenciasDeAtualizarDecoracoes,
	pedido: PedidoDeAtualizacao,
): void {
	const { fonte, desenhista, memoria, registradorDeInfo, memoriaDoLimite, catalogos } = dependencias;
	const { documento, areaVisivel, carregada } = pedido;
	const configuracaoDeMensagem = carregada.configuracao.mensagem;

	const diagnosticos = removerDiagnosticosExcluidos(fonte.obter(documento), carregada.regrasDeExclusao);
	const grupos = agruparDiagnosticosPorLinha(diagnosticos);
	const gruposComTexto = selecionarGruposComMensagem(grupos, configuracaoDeMensagem.maximoDeMensagens, areaVisivel);
	const decoracoes = montarDecoracoesDoDocumento(grupos, gruposComTexto, configuracaoDeMensagem, catalogos);

	registrarLimiteDeMensagens(registradorDeInfo, memoriaDoLimite, documento, grupos.length - gruposComTexto.length);
	filtrarDecoracoesRepetidas(memoria, documento, decoracoes).forEach(novas => {
		desenhista.desenhar(documento, novas);
	});
}
