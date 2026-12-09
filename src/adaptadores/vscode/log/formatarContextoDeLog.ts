import type { ContextoDeLog } from '@/aplicacao/portas/log/ContextoDeLog';

import { formatarValorDoContexto } from './formatarValorDoContexto';

/**
 * Escreve em texto os metadados de um registro, como pares `chave=valor` separados por espaço.
 *
 * Um metadado `undefined` é omitido, e não escrito como `chave=undefined`. A ordem das chaves é a do contexto. Sem
 * contexto, ou com todos os valores ausentes, o texto é vazio.
 *
 * @param contexto - os metadados do registro, só valores primitivos
 * @returns os pares em texto, ou um texto vazio quando não há nenhum
 */
export function formatarContextoDeLog(contexto: ContextoDeLog | undefined): string {
	return Object.entries(contexto ?? {})
		.flatMap(([chave, valor]) => (valor === undefined ? [] : [`${chave}=${formatarValorDoContexto(valor)}`]))
		.join(' ');
}
