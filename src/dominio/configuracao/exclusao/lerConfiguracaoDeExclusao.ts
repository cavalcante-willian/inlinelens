import { CONFIGURACAO_PADRAO } from '@/dominio/configuracao/CONFIGURACAO_PADRAO';
import type { ValorComErros } from '@/dominio/configuracao/ValorComErros';
import { criarLeitorDeOpcoes } from '@/dominio/configuracao/criarLeitorDeOpcoes';
import { lerGrupo } from '@/dominio/configuracao/lerGrupo';
import { lerListaDeTextos } from '@/dominio/configuracao/lerListaDeTextos';
import type { ErroDeConfiguracao } from '@/dominio/erro/ErroDeConfiguracao';

import type { ConfiguracaoDeExclusao } from './ConfiguracaoDeExclusao';

/**
 * Lê o grupo de opções de exclusão.
 *
 * Só verifica que cada opção é uma lista de textos; o conteúdo de cada texto (uma fonte sem nome, uma expressão que não
 * compila) é verificado por `montarRegrasDeExclusao`, que ignora apenas a regra inválida.
 *
 * @param bruto - o valor do grupo `exclusao` como chegou, ou `undefined` quando o usuário não o definiu
 * @returns a configuração completa e os erros das opções que foram ignoradas
 */
export function lerConfiguracaoDeExclusao(bruto: unknown): ValorComErros<ConfiguracaoDeExclusao, ErroDeConfiguracao> {
	const padrao = CONFIGURACAO_PADRAO.exclusao;
	const grupo = lerGrupo(bruto, 'exclusao');
	const ler = criarLeitorDeOpcoes(grupo.valor, 'exclusao');
	const fontes = ler('fontes', lerListaDeTextos, padrao.fontes);
	const mensagens = ler('mensagens', lerListaDeTextos, padrao.mensagens);
	const expressoes = ler('expressoes', lerListaDeTextos, padrao.expressoes);
	const padroesDeArquivo = ler('padroesDeArquivo', lerListaDeTextos, padrao.padroesDeArquivo);
	return {
		valor: {
			fontes: fontes.valor,
			mensagens: mensagens.valor,
			expressoes: expressoes.valor,
			padroesDeArquivo: padroesDeArquivo.valor,
		},
		erros: [...grupo.erros, ...fontes.erros, ...mensagens.erros, ...expressoes.erros, ...padroesDeArquivo.erros],
	};
}
