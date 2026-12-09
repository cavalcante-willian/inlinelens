import type { ContextoDeLog } from './ContextoDeLog';

/**
 * A porta para registrar o que não está certo mas a extensão contornou: uma opção de configuração inválida ignorada
 * (uma linha por opção) ou uma regra de exclusão descartada por ser inválida.
 *
 * Há uma porta por nível de log, e quem registra recebe só a do nível de que precisa.
 */
export interface RegistradorDeAviso {
	/**
	 * Registra algo que foi contornado.
	 *
	 * @param mensagem - o que foi contornado, sem texto de diagnóstico nem o valor bruto digitado pelo usuário
	 * @param contexto - metadados primitivos do registro, como o nome da opção e a variante do erro
	 */
	aviso(mensagem: string, contexto?: ContextoDeLog): void;
}
