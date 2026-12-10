import type { IdiomaInvalido } from '@/dominio/erro/IdiomaInvalido';
import type { Resultado } from '@/dominio/resultado/Resultado';

import type { IdiomaDaMensagem } from './IdiomaDaMensagem';
import { ehIdiomaDaMensagem } from './ehIdiomaDaMensagem';

/**
 * Lê o idioma da mensagem de um dado cru. É o único ponto que fabrica um `IdiomaDaMensagem` a partir de um valor de
 * fora do domínio.
 *
 * @param bruto - o valor como chegou da configuração
 * @returns o idioma, ou {@link IdiomaInvalido} com o valor recebido quando ele não é um dos idiomas aceitos
 */
export function lerIdioma(bruto: unknown): Resultado<IdiomaDaMensagem, IdiomaInvalido> {
	return ehIdiomaDaMensagem(bruto)
		? { tipo: 'sucesso', valor: bruto }
		: { tipo: 'falha', erro: { tipo: 'idiomaInvalido', recebido: bruto } };
}
