import type { MemoriaDeDecoracoes } from '@/aplicacao/atualizacao_decoracoes/MemoriaDeDecoracoes';
import type { MemoriaDoLimiteDeMensagens } from '@/aplicacao/atualizacao_decoracoes/MemoriaDoLimiteDeMensagens';

/** Do que a reação ao fechamento de um documento precisa: as duas memórias de que ele deve ser esquecido. */
export interface DependenciasDeReagirAoFechamento {
	/** O que cada documento já recebeu em decorações; a mesma memória do caso de uso de atualizar. */
	readonly memoria: MemoriaDeDecoracoes;
	/** Quais documentos já atingiram o limite de mensagens; a mesma memória do caso de uso de atualizar. */
	readonly memoriaDoLimite: MemoriaDoLimiteDeMensagens;
}
