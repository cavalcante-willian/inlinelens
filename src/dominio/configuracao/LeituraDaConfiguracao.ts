import type { ErroDeConfiguracao } from '@/dominio/erro/ErroDeConfiguracao';

import type { ConfiguracaoDaExtensao } from './ConfiguracaoDaExtensao';

/**
 * O resultado de ler a configuração do usuário: sempre uma configuração utilizável, mais os erros das opções que
 * foram ignoradas.
 *
 * A configuração inválida nunca desliga a extensão. Quem consome mostra os `erros` ao usuário e segue com a
 * `configuracao`, em que cada opção inválida já está no valor padrão.
 */
export interface LeituraDaConfiguracao {
	readonly configuracao: ConfiguracaoDaExtensao;
	/** Vazia quando toda opção estava válida. */
	readonly erros: readonly ErroDeConfiguracao[];
}
