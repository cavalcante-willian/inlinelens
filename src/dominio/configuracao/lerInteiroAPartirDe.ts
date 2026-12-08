import type { OpcaoInvalida } from '@/dominio/erro/OpcaoInvalida';
import type { Resultado } from '@/dominio/resultado/Resultado';

/**
 * Cria o leitor de uma opção que é um número inteiro maior ou igual a um mínimo.
 *
 * Com mínimo zero, o zero é um valor válido, e não "ausente": numa opção de limite, `0` significa "sem limite".
 *
 * @param minimo - o menor valor aceito, inclusive
 * @returns a função que lê o valor da opção (e recebe o nome dela, para o erro): o número, ou {@link OpcaoInvalida}
 *   quando não é um inteiro maior ou igual ao mínimo
 */
export function lerInteiroAPartirDe(
	minimo: number,
): (bruto: unknown, opcao: string) => Resultado<number, OpcaoInvalida> {
	return (bruto, opcao) =>
		typeof bruto === 'number' && Number.isInteger(bruto) && bruto >= minimo
			? { tipo: 'sucesso', valor: bruto }
			: { tipo: 'falha', erro: { tipo: 'opcaoInvalida', opcao, recebido: bruto } };
}
