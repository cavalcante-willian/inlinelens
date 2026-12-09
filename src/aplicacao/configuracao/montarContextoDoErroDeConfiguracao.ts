import type { ContextoDeLog } from '@/aplicacao/portas/log/ContextoDeLog';
import type { ErroDeConfiguracao } from '@/dominio/erro/ErroDeConfiguracao';

/**
 * Monta os metadados de log de um erro de configuração: a variante e, quando há, o nome da opção.
 *
 * O log nunca recebe o que o usuário escreveu (o valor de uma opção, o texto de uma exclusão ou de uma expressão),
 * porque pode conter caminho ou texto livre. Para explicar a falha bastam a variante e o nome da opção.
 *
 * @param erro - o erro, como a leitura da configuração o devolveu
 * @returns `tipo`, mais `opcao` quando o erro é de uma opção
 */
export function montarContextoDoErroDeConfiguracao(erro: ErroDeConfiguracao): ContextoDeLog {
	return 'opcao' in erro ? { tipo: erro.tipo, opcao: erro.opcao } : { tipo: erro.tipo };
}
