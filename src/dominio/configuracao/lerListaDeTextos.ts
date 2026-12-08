import type { OpcaoInvalida } from '@/dominio/erro/OpcaoInvalida';
import type { Resultado } from '@/dominio/resultado/Resultado';

/**
 * Lê uma opção que é uma lista de textos.
 *
 * A lista inteira é recusada se qualquer item não for texto: um item errado no meio da lista torna a intenção do
 * usuário ambígua, e o aviso diz qual opção revisar.
 *
 * @param bruto - o valor da opção como chegou
 * @param opcao - o nome da opção, para o erro
 * @returns a lista, ou {@link OpcaoInvalida} quando não é uma lista, ou quando algum item não é texto
 */
export function lerListaDeTextos(bruto: unknown, opcao: string): Resultado<readonly string[], OpcaoInvalida> {
	return Array.isArray(bruto) && bruto.every((item): item is string => typeof item === 'string')
		? { tipo: 'sucesso', valor: bruto }
		: { tipo: 'falha', erro: { tipo: 'opcaoInvalida', opcao, recebido: bruto } };
}
