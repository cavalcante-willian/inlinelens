import { relancarErro } from '@/dominio/invariante/relancarErro';

import type { Resultado } from './Resultado';

/**
 * Executa uma operação que lança, e converte para `Resultado` o erro que se espera dela.
 *
 * É o único lugar do domínio com `try/catch`: a fronteira com uma API que genuinamente lança (o construtor de
 * `RegExp` com entrada do usuário, por exemplo). Só o tipo de erro esperado vira falha; qualquer outro é relançado
 * sem alteração, para um defeito não ser mascarado como erro de configuração.
 *
 * @param operacao - a operação que pode lançar
 * @param tipoDoErro - a classe do erro esperado (por exemplo, `SyntaxError`)
 * @param converter - transforma o erro esperado no erro tipado da camada
 * @returns o valor da operação como sucesso, ou o erro convertido como falha
 * @throws o erro original, quando não é uma instância de `tipoDoErro`
 */
export function tentar<T, E, X extends Error>(
	operacao: () => T,
	tipoDoErro: abstract new (...argumentos: never[]) => X,
	converter: (erro: X) => E,
): Resultado<T, E> {
	try {
		return { tipo: 'sucesso', valor: operacao() };
	} catch (erro: unknown) {
		return erro instanceof tipoDoErro ? { tipo: 'falha', erro: converter(erro) } : relancarErro(erro);
	}
}
