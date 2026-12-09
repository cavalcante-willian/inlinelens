import type { ContextoDeLog } from './ContextoDeLog';

/**
 * A porta para registrar o que aconteceu de normal e vale guardar: ativação, desativação, recarga da configuração e
 * o limite de mensagens atingido num documento.
 *
 * Há uma porta por nível de log, e quem registra recebe só a do nível de que precisa. Evento de alta frequência sem
 * mudança (cursor na mesma linha, rolagem) não se registra, nem neste nível.
 */
export interface RegistradorDeInfo {
	/**
	 * Registra um fato normal.
	 *
	 * @param mensagem - o que aconteceu, sem texto de diagnóstico nem conteúdo de documento
	 * @param contexto - metadados primitivos do registro, como contagens e nomes de opção
	 */
	info(mensagem: string, contexto?: ContextoDeLog): void;
}
