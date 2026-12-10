import type { ModeloCompilado } from './ModeloCompilado';
import { casarComModelo } from './casarComModelo';
import { preencherModelo } from './preencherModelo';

/**
 * Traduz um texto com um modelo: lê os argumentos do texto pelo modelo original e os põe no modelo traduzido.
 *
 * @param modelo - o modelo compilado
 * @param texto - o texto na língua da fonte, sem o recuo da linha
 * @returns o texto traduzido, ou `undefined` quando o texto não casa com o modelo ou o modelo traduzido não serve
 */
export function traduzirComModelo(modelo: ModeloCompilado, texto: string): string | undefined {
	const argumentos = casarComModelo(modelo, texto);

	return argumentos === undefined ? undefined : preencherModelo(modelo.traduzido, argumentos);
}
