import type * as casoDeUso from '@/aplicacao/atualizacao_decoracoes/DependenciasDeAtualizarDecoracoes';
import type { ConfiguracaoCarregada } from '@/aplicacao/configuracao/ConfiguracaoCarregada';
import type { Documento } from '@/dominio/valor/Documento';
import type { AreaVisivel } from '@/dominio/visibilidade/AreaVisivel';

/** As dependências do caso de uso de atualizar as decorações, com o nome curto que o import longo não permite. */
type DependenciasDoCasoDeUso = casoDeUso.DependenciasDeAtualizarDecoracoes;

/**
 * Do que a atualização de um conjunto de documentos precisa: as dependências do caso de uso, a configuração vigente e
 * a leitura da área visível.
 *
 * A leitura da área é entregue pela composição, e não importada, porque quem a faz é o editor: com ela por parâmetro,
 * a atualização roda em Node com uma área falsa.
 */
export interface DependenciasDeAtualizarDocumentos {
	/** O que o caso de uso de atualizar as decorações usa. */
	readonly atualizacao: DependenciasDoCasoDeUso;
	/** A configuração e as regras de exclusão desta carga. */
	readonly carregada: ConfiguracaoCarregada;
	/** Lê a área que o usuário vê de um documento; `undefined` quando o documento não está visível. */
	readonly lerAreaVisivel: (documento: Documento) => AreaVisivel | undefined;
}
