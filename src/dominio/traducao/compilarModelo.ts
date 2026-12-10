import type { ModeloCompilado } from './ModeloCompilado';

/**
 * Compila um par de modelos, o original e o traduzido, no formato que a busca usa.
 *
 * Separa o modelo original nos trechos fixos entre os argumentos `{n}` e guarda o número de cada argumento na ordem em
 * que aparece. Não valida nada: um modelo sem argumentos é um texto fixo, e um modelo traduzido que use um argumento
 * que o original não tem é recusado só na hora de preencher.
 *
 * @param original - o modelo na língua da fonte, como `'{0}' expected.`
 * @param traduzido - o mesmo modelo na língua de destino, como `'{0}' esperado.`
 * @returns o modelo compilado
 */
export function compilarModelo(original: string, traduzido: string): ModeloCompilado {
	return {
		partes: original.split(/\{\d+\}/u),
		indices: [...original.matchAll(/\{(\d+)\}/gu)].map(argumento => Number(argumento[1])),
		traduzido,
	};
}
