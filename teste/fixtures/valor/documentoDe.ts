import { garantirPresente } from '@/dominio/invariante/garantirPresente';
import type { Documento } from '@/dominio/valor/Documento';
import { lerDocumento } from '@/dominio/valor/lerDocumento';

/**
 * Fabrica um `Documento` para um teste, pelo mesmo caminho que o código de produção usa (`lerDocumento`).
 *
 * @param texto - um texto com conteúdo, como `file:///a.ts`
 * @returns o documento, já com a marca do tipo
 * @throws `Error` se o texto não for um documento válido: é um defeito do próprio teste
 */
export function documentoDe(texto: string): Documento {
	const leitura = lerDocumento(texto);
	return garantirPresente(leitura.tipo === 'sucesso' ? leitura.valor : undefined, `"${texto}" não é um documento`);
}
