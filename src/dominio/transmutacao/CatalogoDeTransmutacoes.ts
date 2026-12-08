import type { Transmutacao } from './Transmutacao';

/**
 * As transmutações da configuração, indexadas pelo identificador, montadas uma única vez.
 *
 * O identificador é escolhido pelo usuário, então a busca usa um `Map` (um objeto literal herdaria propriedades do
 * protótipo, como `constructor`). O catálogo não decide o que fazer com identificador repetido: a leitura da
 * configuração é quem o rejeita. Se mesmo assim chegar um repetido, vale o último.
 */
export class CatalogoDeTransmutacoes {
	private readonly porIdentificador: ReadonlyMap<string, Transmutacao>;

	/**
	 * @param transmutacoes - as transmutações, com identificadores sem repetição
	 */
	constructor(transmutacoes: readonly Transmutacao[]) {
		this.porIdentificador = new Map(transmutacoes.map(transmutacao => [transmutacao.identificador, transmutacao]));
	}

	/**
	 * Busca uma transmutação pelo identificador.
	 *
	 * @param identificador - o nome dado na configuração
	 * @returns a transmutação, ou `undefined` quando não existe uma com esse nome
	 */
	buscarPorIdentificador(identificador: string): Transmutacao | undefined {
		return this.porIdentificador.get(identificador);
	}
}
