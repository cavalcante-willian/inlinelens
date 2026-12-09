/**
 * Envolve uma função que o editor chama, para que nenhuma falha dela vire um "erro não tratado" sem causa.
 *
 * É o único lugar em que uma falha inesperada é capturada sem ser convertida numa variante conhecida, porque aqui, por
 * definição, ela é um defeito. A operação começa a rodar na hora, no mesmo ciclo da chamada, e tanto o que ela lança
 * quanto a rejeição da promessa que devolve chegam a `aoFalhar`, com a causa original. Nada é engolido, e a falha não
 * é transformada num estado "normal".
 *
 * @param operacao - a função que o editor vai chamar; pode ser síncrona ou devolver uma promessa
 * @param aoFalhar - o que fazer com a causa de uma falha, em geral registrá-la
 * @returns a função que o editor deve chamar no lugar de `operacao`, com os mesmos argumentos
 */
export function protegerCallbackDoEditor<A extends unknown[]>(
	operacao: (...argumentos: A) => Promise<void> | void,
	aoFalhar: (causa: unknown) => void,
): (...argumentos: A) => void {
	return (...argumentos) => {
		new Promise<void>(resolver => {
			resolver(operacao(...argumentos));
		}).catch(aoFalhar);
	};
}
