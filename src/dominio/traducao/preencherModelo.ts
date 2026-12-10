import { substituirArgumentos } from './substituirArgumentos';

/**
 * Preenche um modelo com o valor de cada argumento.
 *
 * Troca cada `{n}` pelo valor do argumento `n`, sem interpretar o valor (ver {@link substituirArgumentos}). Se o modelo
 * usa um argumento que não foi dado, o modelo não serve a este texto e o resultado é a ausência.
 *
 * @param modelo - o modelo, como `A propriedade '{0}' não existe no tipo '{1}'.`
 * @param argumentos - o valor de cada argumento, pelo número dele
 * @returns o texto preenchido, ou `undefined` quando falta o valor de um argumento do modelo
 */
export function preencherModelo(modelo: string, argumentos: ReadonlyMap<number, string>): string | undefined {
	const usados = [...modelo.matchAll(/\{(\d+)\}/gu)].map(argumento => Number(argumento[1]));

	return usados.every(indice => argumentos.has(indice)) ? substituirArgumentos(modelo, argumentos) : undefined;
}
