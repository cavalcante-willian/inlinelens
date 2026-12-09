import { workspace } from 'vscode';

import type { EscritorDeConfiguracao } from '@/aplicacao/portas/configuracao/EscritorDeConfiguracao';

import { acrescentarRegraNaListaDeExclusao } from './acrescentarRegraNaListaDeExclusao';
import { gravarListaDeExclusaoNoEditor } from './gravarListaDeExclusaoNoEditor';
import { lerFontesGravadasPeloUsuario } from './lerFontesGravadasPeloUsuario';

/**
 * Cria o escritor que grava a configuração da extensão no editor.
 *
 * Só orquestra, na ordem: relê a lista atual do usuário dentro de cada operação, acrescenta a regra e grava. Cada passo
 * é uma função própria (`lerFontesGravadasPeloUsuario`, `acrescentarRegraNaListaDeExclusao` e
 * `gravarListaDeExclusaoNoEditor`), e a rejeição do editor volta como `ErroDeEscrita`. É o único ponto que grava a
 * configuração.
 *
 * @param secao - o nome da seção da extensão no editor, como `inlinelens`
 * @returns o escritor, que não guarda nada entre as chamadas
 */
export function criarEscritorDeConfiguracaoDoEditor(secao: string): EscritorDeConfiguracao {
	return {
		adicionarExclusaoPorFonte: regra => {
			const configuracao = workspace.getConfiguration(secao);
			const lista = acrescentarRegraNaListaDeExclusao(lerFontesGravadasPeloUsuario(configuracao), regra);

			return lista.tipo === 'falha'
				? Promise.resolve(lista)
				: gravarListaDeExclusaoNoEditor(configuracao, lista.valor);
		},
	};
}
