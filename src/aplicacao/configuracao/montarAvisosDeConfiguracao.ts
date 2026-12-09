/**
 * Junta os textos dos erros de uma carga num único aviso visível, ou em nenhum quando não há o que avisar.
 *
 * É uma lista de zero ou um aviso, e não um texto que pode faltar: quem mostra percorre a lista, e uma lista vazia não
 * mostra nada, sem um `if` para decidir. O usuário recebe um só aviso por carga, com todos os problemas nele.
 *
 * @param textos - os textos dos erros novos, já em português
 * @returns uma lista com o aviso, ou vazia quando `textos` é vazio
 */
export function montarAvisosDeConfiguracao(textos: readonly string[]): readonly string[] {
	return textos.length === 0 ? [] : [textos.join(' ')];
}
