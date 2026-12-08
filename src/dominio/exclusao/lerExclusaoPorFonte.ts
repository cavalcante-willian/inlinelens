import type { ExclusaoSemFonte } from '@/dominio/erro/ExclusaoSemFonte';
import type { Resultado } from '@/dominio/resultado/Resultado';

import type { RegraDeExclusao } from './RegraDeExclusao';
import { criarExclusaoPorFonte } from './criarExclusaoPorFonte';

/**
 * Lê o texto de uma exclusão por fonte, escrito como `fonte` ou `fonte(codigo)` (`eslint`, `eslint(padded-blocks)`).
 *
 * @param texto - o texto exatamente como o usuário o escreveu na configuração
 * @returns a regra (por fonte, ou por fonte e código quando o texto traz o código), ou {@link ExclusaoSemFonte} quando
 *   o texto não tem o nome da fonte (vazio, só espaços ou só o código entre parênteses); o chamador deve avisar o
 *   usuário e ignorar apenas essa exclusão
 */
export function lerExclusaoPorFonte(texto: string): Resultado<RegraDeExclusao, ExclusaoSemFonte> {
	const grupos = /^(?<fonte>[^()]+?)(?:\((?<codigo>.+)\))?$/u.exec(texto.trim())?.groups;
	const fonte = grupos?.['fonte']?.trim();
	return fonte === undefined
		? { tipo: 'falha', erro: { tipo: 'exclusaoSemFonte', origem: texto } }
		: { tipo: 'sucesso', valor: criarExclusaoPorFonte(fonte, grupos?.['codigo']?.trim()) };
}
