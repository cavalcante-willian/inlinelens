import type { CatalogoDeTraducao } from './CatalogoDeTraducao';
import { traduzirLinha } from './traduzirLinha';

/**
 * Traduz a mensagem de um diagnóstico, linha por linha.
 *
 * Uma mensagem encadeada, como as de tipos incompatíveis do TypeScript, vem em várias linhas com recuo, e cada linha é
 * um modelo à parte. Cada linha que um modelo traduz é trocada, e a que nenhum traduz fica como veio: uma mensagem
 * pode sair meio traduzida, mas nunca com uma tradução errada. Sem tradução em nenhuma linha, devolve a mensagem
 * recebida.
 *
 * @param catalogo - os modelos da fonte do diagnóstico, na língua de destino
 * @param codigo - o código do diagnóstico, ou `undefined` quando não tem
 * @param mensagem - a mensagem como a fonte a publicou
 * @returns a mensagem, com as linhas que o catálogo traduz trocadas
 */
export function traduzirMensagem(catalogo: CatalogoDeTraducao, codigo: string | undefined, mensagem: string): string {
	return mensagem
		.split('\n')
		.map(linha => traduzirLinha(catalogo, codigo, linha) ?? linha)
		.join('\n');
}
