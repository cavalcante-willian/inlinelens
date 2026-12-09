/**
 * Deixa passar um conjunto de avisos só quando ele difere do anterior.
 *
 * Repetir o mesmo aviso a cada recarga da configuração irrita sem informar: o usuário já viu. O filtro guarda o último
 * conjunto que viu e devolve o novo só quando algo mudou. Um conjunto vazio também é lembrado, então corrigir a
 * configuração e voltar a errar a mesma opção mostra o aviso de novo. É dono desse estado e tem um por quem filtra.
 */
export class FiltroDeAvisoRepetido {
	private ultimo: string | undefined;

	/**
	 * Devolve o conjunto de avisos quando ele difere do anterior, ou uma lista vazia quando se repete, e o lembra.
	 *
	 * @param textos - os avisos desta carga, na ordem em que foram detectados
	 * @returns os próprios `textos` quando são novos, ou nenhum quando repetem a carga anterior
	 */
	filtrar(textos: readonly string[]): readonly string[] {
		const chave = textos.join('\n');
		const novos = chave === this.ultimo ? [] : textos;
		this.ultimo = chave;
		return novos;
	}
}
