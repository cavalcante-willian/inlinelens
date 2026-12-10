import { garantirPresente } from '@/dominio/invariante/garantirPresente';

/**
 * Preenche um modelo com o valor de cada argumento.
 *
 * Troca cada `{n}` pelo valor do argumento `n`, com uma função, e não com um texto de substituição: um valor que
 * contenha `$&` ou `$1` é copiado como está, sem ser interpretado. Se o modelo usa um argumento que não foi dado, o
 * modelo não serve a este texto e o resultado é a ausência.
 *
 * @param modelo - o modelo, como `A propriedade '{0}' não existe no tipo '{1}'.`
 * @param argumentos - o valor de cada argumento, pelo número dele
 * @returns o texto preenchido, ou `undefined` quando falta o valor de um argumento do modelo
 */
export function preencherModelo(modelo: string, argumentos: ReadonlyMap<number, string>): string | undefined {
	const usados = [...modelo.matchAll(/\{(\d+)\}/gu)].map(argumento => Number(argumento[1]));

	return usados.every(indice => argumentos.has(indice))
		? modelo.replace(/\{(\d+)\}/gu, (_argumento, indice: string) =>
				garantirPresente(argumentos.get(Number(indice)), 'todo argumento do modelo tem valor'),
			)
		: undefined;
}
