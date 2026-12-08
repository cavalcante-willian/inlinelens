import type { Resultado } from '@/dominio/resultado/Resultado';

import type { ValorComErros } from './ValorComErros';
import { aplicarPadraoNaFalha } from './aplicarPadraoNaFalha';

/**
 * Lê uma opção que o usuário pode não ter escrito.
 *
 * Uma opção ausente (`undefined`) não é erro: vale o padrão, sem nenhum aviso. Uma opção presente e inválida também
 * cai no padrão, mas devolve o erro.
 *
 * @param bruto - o valor da opção como chegou, ou `undefined` quando o usuário não a definiu
 * @param leitor - a função que valida o valor presente
 * @param padrao - o valor a usar quando a opção falta ou é inválida
 * @returns o valor utilizável e os erros da leitura
 */
export function lerOpcaoOuPadrao<T, E>(
	bruto: unknown,
	leitor: (valorBruto: unknown) => Resultado<T, E>,
	padrao: T,
): ValorComErros<T, E> {
	return bruto === undefined ? { valor: padrao, erros: [] } : aplicarPadraoNaFalha(leitor(bruto), padrao);
}
