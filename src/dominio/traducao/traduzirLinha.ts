import type { CatalogoDeTraducao } from './CatalogoDeTraducao';
import { LIMITE_DE_TEXTO_PARA_TRADUCAO } from './LIMITE_DE_TEXTO_PARA_TRADUCAO';
import { traduzirComModelo } from './traduzirComModelo';

/**
 * Traduz uma linha de mensagem, mantendo o recuo dela.
 *
 * Primeiro tenta o modelo do código do diagnóstico, que é o da primeira linha. Se ele não serve, procura em todo o
 * catálogo: as linhas de continuação de uma mensagem encadeada têm outros códigos que o editor não informa. A busca só
 * vale quando **um único** modelo traduz a linha, porque uns poucos modelos são tão genéricos que casam com mais de um
 * texto; com mais de um, a linha fica como veio, em vez de arriscar a tradução errada. Uma linha maior que
 * {@link LIMITE_DE_TEXTO_PARA_TRADUCAO} também fica como veio.
 *
 * @param catalogo - os modelos da fonte, na língua de destino
 * @param codigo - o código do diagnóstico, ou `undefined` quando não tem
 * @param linha - a linha, com o recuo que ela tiver
 * @returns a linha traduzida, ou `undefined` quando nenhum modelo a traduz
 */
export function traduzirLinha(
	catalogo: CatalogoDeTraducao,
	codigo: string | undefined,
	linha: string,
): string | undefined {
	const texto = linha.trimStart();
	const recuo = linha.slice(0, linha.length - texto.length);
	const modeloDoCodigo = codigo === undefined ? undefined : catalogo.get(codigo);
	const doCodigo = modeloDoCodigo === undefined ? undefined : traduzirComModelo(modeloDoCodigo, texto);
	const porBusca = [...catalogo.values()].flatMap(modelo => traduzirComModelo(modelo, texto) ?? []);
	const traduzida = doCodigo ?? (porBusca.length === 1 ? porBusca[0] : undefined);

	return texto.length > LIMITE_DE_TEXTO_PARA_TRADUCAO || traduzida === undefined ? undefined : recuo + traduzida;
}
