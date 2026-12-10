import { garantirPresente } from '@/dominio/invariante/garantirPresente';

import type { ModeloCompilado } from './ModeloCompilado';
import { lerArgumentosDoTexto } from './lerArgumentosDoTexto';

/**
 * Casa um texto com um modelo e devolve o valor de cada argumento, pelo número dele no modelo.
 *
 * Um modelo sem argumentos é um texto fixo, e casa só com o texto igual, devolvendo nenhum argumento. Um modelo com
 * argumentos casa pela busca de {@link lerArgumentosDoTexto}.
 *
 * @param modelo - o modelo compilado
 * @param texto - o texto a casar, sem o recuo da linha
 * @returns o valor de cada argumento, ou `undefined` quando o texto não casa
 */
export function casarComModelo(modelo: ModeloCompilado, texto: string): ReadonlyMap<number, string> | undefined {
	const doTextoFixo = texto === modelo.partes[0] ? [] : undefined;
	const argumentos = modelo.indices.length === 0 ? doTextoFixo : lerArgumentosDoTexto(modelo, texto);

	return argumentos === undefined
		? undefined
		: new Map(
				modelo.indices.map((indice, posicao) => [
					indice,
					garantirPresente(argumentos[posicao], 'o texto casado tem um argumento por argumento do modelo'),
				]),
			);
}
