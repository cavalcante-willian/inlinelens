import type { ContextoDeLog } from './ContextoDeLog';

/**
 * A porta para registrar uma falha: um comando que não conseguiu fazer o que o usuário pediu, ou uma falha
 * inesperada capturada na fronteira com o editor.
 *
 * Há uma porta por nível de log, e quem registra recebe só a do nível de que precisa.
 */
export interface RegistradorDeErro {
	/**
	 * Registra uma falha.
	 *
	 * @param mensagem - o que falhou, sem texto de diagnóstico nem conteúdo de documento
	 * @param causa - o erro original, com a pilha, nunca engolido; ausente quando a falha é um erro tipado
	 * @param contexto - metadados primitivos do registro, como a variante do erro tipado
	 */
	erro(mensagem: string, causa?: unknown, contexto?: ContextoDeLog): void;
}
