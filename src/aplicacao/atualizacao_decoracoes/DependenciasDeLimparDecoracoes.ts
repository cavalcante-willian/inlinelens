import type { DesenhistaDeDecoracoes } from '@/aplicacao/portas/decoracao/DesenhistaDeDecoracoes';

import type { MemoriaDeDecoracoes } from './MemoriaDeDecoracoes';

/**
 * Do que o caso de uso de limpar as decorações precisa: onde desenhar e a memória do que cada documento tem.
 *
 * Não precisa da fonte de diagnósticos: limpar não lê nada. A memória é a mesma que o caso de uso de atualizar usa,
 * para que os dois concordem sobre o que cada documento tem na tela.
 */
export interface DependenciasDeLimparDecoracoes {
	/** Onde as decorações são mostradas. */
	readonly desenhista: DesenhistaDeDecoracoes;
	/** O que cada documento já recebeu; a mesma memória do caso de uso de atualizar. */
	readonly memoria: MemoriaDeDecoracoes;
}
