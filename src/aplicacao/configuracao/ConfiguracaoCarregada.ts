import type { ConfiguracaoDaExtensao } from '@/dominio/configuracao/ConfiguracaoDaExtensao';
import type { RegraDeExclusao } from '@/dominio/exclusao/RegraDeExclusao';

/**
 * Tudo o que sai de uma carga da configuração, pronto para uso: os valores já validados e as regras de exclusão já
 * montadas.
 *
 * As regras vêm montadas aqui porque compilar expressões regulares custa, e isso se faz uma vez por carga, e não por
 * diagnóstico.
 */
export interface ConfiguracaoCarregada {
	readonly configuracao: ConfiguracaoDaExtensao;
	readonly regrasDeExclusao: readonly RegraDeExclusao[];
}
