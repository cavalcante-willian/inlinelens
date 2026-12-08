import type { MargemInvalida } from '@/dominio/erro/MargemInvalida';
import type { Resultado } from '@/dominio/resultado/Resultado';

import { ehMargemValida } from './ehMargemValida';

/**
 * Lê a opção de margem de um dado cru.
 *
 * @param bruto - o valor da opção como chegou
 * @returns a medida, exatamente como o usuário a escreveu, ou {@link MargemInvalida} quando não é uma medida de CSS
 *   aceita; o chamador deve avisar o usuário e usar o valor padrão apenas dessa opção
 */
export function lerMargem(bruto: unknown): Resultado<string, MargemInvalida> {
	return ehMargemValida(bruto)
		? { tipo: 'sucesso', valor: bruto }
		: { tipo: 'falha', erro: { tipo: 'margemInvalida', recebido: bruto } };
}
