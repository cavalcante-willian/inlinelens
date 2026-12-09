import type { ErroDeEscrita } from '@/dominio/erro/ErroDeEscrita';
import type { Resultado } from '@/dominio/resultado/Resultado';

/**
 * A porta para gravar, na configuração do usuário, a exclusão de um problema por fonte.
 *
 * A gravação é sempre no escopo do usuário, nunca no do espaço de trabalho. O editor pode recusá-la, e isso volta
 * como `Resultado`, e não como exceção: quem implementa converte a rejeição do editor em `ErroDeEscrita`. Leitura e
 * escrita são portas separadas, porque mudam por motivos diferentes.
 */
export interface EscritorDeConfiguracao {
	/**
	 * Acrescenta uma regra à lista de exclusão por fonte, relendo a lista atual dentro da operação.
	 *
	 * @param regra - o texto da regra, no formato `fonte` ou `fonte(codigo)`
	 * @returns `sucesso`, ou a falha com a causa de o editor ter recusado a gravação
	 */
	adicionarExclusaoPorFonte(regra: string): Promise<Resultado<void, ErroDeEscrita>>;
}
