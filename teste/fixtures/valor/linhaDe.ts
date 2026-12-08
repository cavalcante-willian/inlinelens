import { garantirPresente } from '@/dominio/invariante/garantirPresente';
import type { Linha } from '@/dominio/valor/Linha';
import { lerLinha } from '@/dominio/valor/lerLinha';

/**
 * Fabrica uma `Linha` para um teste, pelo mesmo caminho que o código de produção usa (`lerLinha`).
 *
 * @param numero - um inteiro maior ou igual a zero
 * @returns a linha, já com a marca do tipo
 * @throws `Error` se o número não for uma linha válida: é um defeito do próprio teste
 */
export function linhaDe(numero: number): Linha {
	const leitura = lerLinha(numero);
	return garantirPresente(leitura.tipo === 'sucesso' ? leitura.valor : undefined, `${numero} não é uma linha válida`);
}
