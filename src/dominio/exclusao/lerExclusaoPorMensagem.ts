import type { OpcaoInvalida } from '@/dominio/erro/OpcaoInvalida';
import type { Resultado } from '@/dominio/resultado/Resultado';

import { ExclusaoPorMensagem } from './ExclusaoPorMensagem';

/**
 * Lê o texto de uma exclusão por trecho de mensagem.
 *
 * @param texto - o trecho exatamente como o usuário o escreveu, com os espaços que ele quis
 * @returns a regra, ou {@link OpcaoInvalida} da opção `exclusao.mensagens` quando o trecho é vazio ou só de espaços,
 *   porque casaria com toda mensagem e esconderia tudo; o chamador deve avisar o usuário e ignorar só esse trecho
 */
export function lerExclusaoPorMensagem(texto: string): Resultado<ExclusaoPorMensagem, OpcaoInvalida> {
	return texto.trim() === ''
		? { tipo: 'falha', erro: { tipo: 'opcaoInvalida', opcao: 'exclusao.mensagens', recebido: texto } }
		: { tipo: 'sucesso', valor: new ExclusaoPorMensagem(texto) };
}
