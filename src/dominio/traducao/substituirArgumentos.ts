import { garantirPresente } from '@/dominio/invariante/garantirPresente';

/**
 * Troca cada `{n}` de um modelo pelo valor do argumento `n`.
 *
 * A troca é feita com uma função, e não com um texto de substituição: um valor que contenha `$&` ou `$1` é copiado
 * como está, sem ser interpretado.
 *
 * @param modelo - o modelo, como `A propriedade '{0}' não existe no tipo '{1}'.`
 * @param argumentos - o valor de cada argumento, pelo número dele; tem de ter todos os que o modelo usa
 * @returns o texto com os argumentos no lugar
 */
export function substituirArgumentos(modelo: string, argumentos: ReadonlyMap<number, string>): string {
	return modelo.replace(/\{(\d+)\}/gu, (_argumento, indice: string) =>
		garantirPresente(argumentos.get(Number(indice)), 'todo argumento do modelo tem valor'),
	);
}
