import { ehRegistro } from '@/dominio/configuracao/ehRegistro';

import { converterValorDeCodigo } from './converterValorDeCodigo';

/**
 * Converte o `code` de um diagnóstico do editor em texto, ou em ausência.
 *
 * A API entrega o código como texto, como número ou como um objeto `{ value, target }`, em que `value` é o texto ou o
 * número e `target` é um endereço. Uma resposta de outro formato é tratada aqui, na fronteira: o código é considerado
 * ausente, e nenhum `unknown` segue para dentro da aplicação.
 *
 * @param codigo - o `code` do diagnóstico, como a API o entregou
 * @returns o código como texto, ou `undefined` quando ele não existe ou não tem um formato reconhecido
 */
export function converterCodigoDoDiagnostico(codigo: unknown): string | undefined {
	return converterValorDeCodigo(ehRegistro(codigo) ? codigo['value'] : codigo);
}
