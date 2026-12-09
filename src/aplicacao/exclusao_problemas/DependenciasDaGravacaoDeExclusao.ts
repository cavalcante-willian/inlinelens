import type { SerializadorDeOperacoes } from '@/aplicacao/concorrencia/SerializadorDeOperacoes';
import type { EscritorDeConfiguracao } from '@/aplicacao/portas/configuracao/EscritorDeConfiguracao';

/**
 * Do que a gravação de uma exclusão precisa: a porta que escreve na configuração e a fila que ordena as escritas.
 *
 * Separada das dependências de avisar o usuário porque grava-se e avisa-se por motivos diferentes. A composição cria um
 * serializador por alvo de escrita e o entrega aqui.
 */
export interface DependenciasDaGravacaoDeExclusao {
	/** Por onde a regra é gravada na configuração do usuário. */
	readonly escritor: EscritorDeConfiguracao;
	/** A fila das escritas na configuração: uma por vez, na ordem de chegada. */
	readonly serializador: SerializadorDeOperacoes;
}
