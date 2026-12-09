import type * as casoDeUso from '@/aplicacao/atualizacao_decoracoes/DependenciasDeAtualizarDecoracoes';
import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';

/** As dependências do caso de uso de atualizar as decorações, com o nome curto que o import longo não permite. */
type DependenciasDoCasoDeUso = casoDeUso.DependenciasDeAtualizarDecoracoes;

/**
 * O que o desenho das decorações entrega: as dependências do caso de uso que as atualiza e o que libera os tipos de
 * decoração.
 *
 * Ficam separados porque quem atualiza não ganha o poder de liberar os tipos. O dono (`montarExtensao`) guarda o
 * `descartavel`.
 */
export interface DecoracaoCriada {
	/** O que o caso de uso de atualizar as decorações usa, com as memórias dele. */
	readonly dependencias: DependenciasDoCasoDeUso;
	/** Libera os tipos de decoração, quando o dono é descartado. */
	readonly descartavel: Descartavel;
}
