import type { MemoriaDeDecoracoes } from '@/aplicacao/atualizacao_decoracoes/MemoriaDeDecoracoes';
import type { EstrategiaDeAtraso } from '@/aplicacao/portas/atraso/EstrategiaDeAtraso';
import type { Documento } from '@/dominio/valor/Documento';

/**
 * Do que a reação à mudança dos editores visíveis precisa: a memória do que já foi desenhado, a quem pedir a
 * atualização e a leitura dos documentos visíveis.
 *
 * A leitura dos documentos visíveis é entregue pela composição, e não importada, porque quem a faz é o editor: com ela
 * por parâmetro, a reação roda em Node com uma lista falsa.
 */
export interface DependenciasDeReagirAEditoresVisiveis {
	/** O que cada documento já recebeu em decorações; a mesma memória do caso de uso de atualizar. */
	readonly memoria: MemoriaDeDecoracoes;
	/** A quem pedir a atualização dos documentos visíveis. */
	readonly estrategia: EstrategiaDeAtraso;
	/** Lista os documentos que os editores visíveis mostram agora. */
	readonly listarDocumentosVisiveis: () => readonly Documento[];
}
