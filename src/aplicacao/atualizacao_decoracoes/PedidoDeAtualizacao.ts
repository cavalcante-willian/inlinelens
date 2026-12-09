import type { ConfiguracaoCarregada } from '@/aplicacao/configuracao/ConfiguracaoCarregada';
import type { Documento } from '@/dominio/valor/Documento';
import type { AreaVisivel } from '@/dominio/visibilidade/AreaVisivel';

/**
 * O que se pede ao caso de uso de atualizar as decorações: de qual documento, o que o usuário vê dele e com que
 * configuração.
 *
 * Quem pede (o observador do editor, depois do atraso) traduz o que sabe do editor para estes três dados, e o caso de
 * uso não precisa saber de onde vieram.
 */
export interface PedidoDeAtualizacao {
	/** O documento a atualizar. */
	readonly documento: Documento;
	/** O trecho do documento que o usuário está vendo, para quando o limite de mensagens se aplica. */
	readonly areaVisivel: AreaVisivel;
	/** A configuração vigente, já validada, com as regras de exclusão montadas. */
	readonly carregada: ConfiguracaoCarregada;
}
