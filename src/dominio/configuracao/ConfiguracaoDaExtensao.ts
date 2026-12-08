import type { ConfiguracaoDeAtraso } from './atraso/ConfiguracaoDeAtraso';
import type { ConfiguracaoDeExclusao } from './exclusao/ConfiguracaoDeExclusao';
import type { ConfiguracaoDeMensagem } from './mensagem/ConfiguracaoDeMensagem';

/**
 * Toda a configuração da extensão, já validada: o único tipo de configuração que a aplicação consome.
 *
 * Nenhum caso de uso lê a configuração bruta do editor; isso é do adaptador. O que o usuário escreve entra como
 * `unknown` em `lerConfiguracaoDaExtensao`, e só sai como este tipo, com cada opção válida (ou no valor padrão).
 */
export interface ConfiguracaoDaExtensao {
	readonly mensagem: ConfiguracaoDeMensagem;
	readonly exclusao: ConfiguracaoDeExclusao;
	readonly atraso: ConfiguracaoDeAtraso;
}
