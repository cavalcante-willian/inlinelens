import type { Resultado } from '@/dominio/resultado/Resultado';

import type { ValorComErros } from './ValorComErros';

/**
 * Transforma o resultado da leitura de uma opção em um valor sempre utilizável: o valor lido, ou o padrão se a leitura
 * falhou.
 *
 * Uma opção inválida nunca desliga a extensão: ela é ignorada, o padrão vale no lugar dela, e o erro é devolvido junto
 * para o chamador avisar o usuário. As demais opções continuam valendo.
 *
 * @param leitura - o resultado da leitura da opção
 * @param padrao - o valor a usar quando a leitura falhou
 * @returns o valor (lido ou padrão) e os erros: nenhum se deu certo, o da falha se não deu
 */
export function aplicarPadraoNaFalha<T, E>(leitura: Resultado<T, E>, padrao: T): ValorComErros<T, E> {
	return leitura.tipo === 'sucesso' ? { valor: leitura.valor, erros: [] } : { valor: padrao, erros: [leitura.erro] };
}
