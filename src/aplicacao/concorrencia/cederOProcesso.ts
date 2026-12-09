/**
 * Devolve a linha de execução ao editor por um instante, entre uma fatia de trabalho e a seguinte.
 *
 * Quem percorre uma coleção grande processa um bloco, confere o orçamento de tempo e espera esta promessa antes do
 * próximo bloco, para que o editor trate os eventos pendentes (digitação, rolagem) em vez de ficar travado.
 *
 * @returns uma promessa que se resolve no próximo ciclo de eventos
 */
export function cederOProcesso(): Promise<void> {
	return new Promise(resolver => setTimeout(resolver, 0));
}
