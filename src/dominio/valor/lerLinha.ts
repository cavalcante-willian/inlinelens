import type { LinhaInvalida } from '@/dominio/erro/LinhaInvalida';
import type { Resultado } from '@/dominio/resultado/Resultado';

import type { Linha } from './Linha';
import { ehLinhaValida } from './ehLinhaValida';

/**
 * Lê uma linha de um dado cru. É o único ponto que fabrica uma `Linha` a partir de um valor de fora do domínio.
 *
 * @param valorBruto - o valor como chegou (a API do editor, um argumento de comando)
 * @returns a linha, ou {@link LinhaInvalida} quando o valor não é um inteiro maior ou igual a zero; o chamador deve
 *   descartar o dado que trouxe o número
 */
export function lerLinha(valorBruto: unknown): Resultado<Linha, LinhaInvalida> {
	return ehLinhaValida(valorBruto)
		? { tipo: 'sucesso', valor: valorBruto }
		: { tipo: 'falha', erro: { tipo: 'linhaInvalida', recebido: valorBruto } };
}
