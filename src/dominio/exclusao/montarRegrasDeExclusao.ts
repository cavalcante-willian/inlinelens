import type { ValorComErros } from '@/dominio/configuracao/ValorComErros';
import type { ConfiguracaoDeExclusao } from '@/dominio/configuracao/exclusao/ConfiguracaoDeExclusao';
import type { ErroDeConfiguracao } from '@/dominio/erro/ErroDeConfiguracao';
import type { Resultado } from '@/dominio/resultado/Resultado';

import type { RegraDeExclusao } from './RegraDeExclusao';
import { lerExclusaoPorExpressao } from './lerExclusaoPorExpressao';
import { lerExclusaoPorFonte } from './lerExclusaoPorFonte';
import { lerExclusaoPorMensagem } from './lerExclusaoPorMensagem';

/**
 * Transforma as listas de texto da configuração em regras de exclusão prontas para usar, compilando cada expressão
 * regular uma única vez.
 *
 * Uma regra inválida é ignorada **sozinha**, e o erro dela vem junto: as demais continuam valendo, e a atualização
 * nunca é abortada por causa de uma regra mal escrita. As regras saem na ordem fontes, mensagens, expressões, cada
 * grupo na ordem em que o usuário as escreveu.
 *
 * @param configuracao - as opções de exclusão já validadas como listas de texto
 * @returns as regras válidas e os erros das regras ignoradas
 */
export function montarRegrasDeExclusao(
	configuracao: ConfiguracaoDeExclusao,
): ValorComErros<readonly RegraDeExclusao[], ErroDeConfiguracao> {
	const leituras: readonly Resultado<RegraDeExclusao, ErroDeConfiguracao>[] = [
		...configuracao.fontes.map(lerExclusaoPorFonte),
		...configuracao.mensagens.map(lerExclusaoPorMensagem),
		...configuracao.expressoes.map(lerExclusaoPorExpressao),
	];
	return {
		valor: leituras.flatMap(leitura => (leitura.tipo === 'sucesso' ? [leitura.valor] : [])),
		erros: leituras.flatMap(leitura => (leitura.tipo === 'falha' ? [leitura.erro] : [])),
	};
}
