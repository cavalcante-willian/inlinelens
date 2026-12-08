import type { OpcaoInvalida } from '@/dominio/erro/OpcaoInvalida';
import type { Resultado } from '@/dominio/resultado/Resultado';

/**
 * Lê uma opção que é um texto com algum conteúdo (não vazio e não só de espaços).
 *
 * @param bruto - o valor da opção como chegou
 * @param opcao - o nome da opção, para o erro
 * @returns o texto, exatamente como chegou, ou {@link OpcaoInvalida} quando não é texto ou está vazio
 */
export function lerTextoNaoVazio(bruto: unknown, opcao: string): Resultado<string, OpcaoInvalida> {
	return typeof bruto === 'string' && bruto.trim() !== ''
		? { tipo: 'sucesso', valor: bruto }
		: { tipo: 'falha', erro: { tipo: 'opcaoInvalida', opcao, recebido: bruto } };
}
