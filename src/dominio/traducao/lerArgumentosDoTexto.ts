import { garantirPresente } from '@/dominio/invariante/garantirPresente';

import type { ModeloCompilado } from './ModeloCompilado';
import type { ProgressoDaBusca } from './ProgressoDaBusca';
import { avancarNaBusca } from './avancarNaBusca';

/**
 * Lê, na ordem em que aparecem, os argumentos que um texto tem num modelo com argumentos.
 *
 * O texto tem de começar pelo primeiro trecho fixo do modelo, terminar pelo último e ter, entre eles, os trechos do
 * meio na ordem do modelo, com ao menos um caractere em cada argumento. Cada trecho do meio é buscado na primeira
 * posição possível. Como o último trecho está ancorado no fim do texto, isso acha um casamento sempre que ele existe, e
 * custa uma passada pelo texto por trecho, sem retrocesso: uma expressão regular com vários grupos preguiçosos poderia
 * levar tempo polinomial num texto longo que não casa.
 *
 * @param modelo - o modelo compilado, com ao menos um argumento
 * @param texto - o texto a casar, sem o recuo da linha
 * @returns os argumentos, um por argumento do modelo, ou `undefined` quando o texto não casa
 */
export function lerArgumentosDoTexto(modelo: ModeloCompilado, texto: string): readonly string[] | undefined {
	const { partes, indices } = modelo;
	const primeira = garantirPresente(partes[0], 'um modelo compilado tem ao menos um trecho');
	const ultima = garantirPresente(partes.at(-1), 'um modelo compilado tem ao menos um trecho');
	const fim = texto.length - ultima.length;
	const cabe = texto.startsWith(primeira) && texto.endsWith(ultima) && fim - primeira.length >= indices.length;
	const progresso = cabe
		? partes
				.slice(1, -1)
				.reduce<ProgressoDaBusca | undefined>((atual, trecho) => avancarNaBusca(atual, trecho, texto, fim), {
					desde: primeira.length,
					argumentos: [],
				})
		: undefined;
	const todos = progresso === undefined ? undefined : [...progresso.argumentos, texto.slice(progresso.desde, fim)];

	return todos?.every(argumento => argumento !== '') === true ? todos : undefined;
}
