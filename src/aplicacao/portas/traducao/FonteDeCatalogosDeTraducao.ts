import type { CatalogoDeTraducaoIndisponivel } from '@/dominio/erro/CatalogoDeTraducaoIndisponivel';
import type { Resultado } from '@/dominio/resultado/Resultado';
import type { CatalogoDeTraducao } from '@/dominio/traducao/CatalogoDeTraducao';

/**
 * A porta por onde a aplicação obtém o catálogo de tradução de uma fonte numa língua.
 *
 * Existe para que o caso de uso que carrega os catálogos não saiba de onde eles vêm: a implementação lê os arquivos
 * do pacote da extensão, e os testes entregam um catálogo qualquer.
 */
export interface FonteDeCatalogosDeTraducao {
	/**
	 * Carrega o catálogo de uma fonte numa língua.
	 *
	 * @param pasta - a pasta do catálogo da fonte, como `typescript`
	 * @param idioma - a língua do catálogo, como `pt-br`
	 * @returns o catálogo, ou {@link CatalogoDeTraducaoIndisponivel} quando ele não pôde ser lido ou não tem o formato
	 *   esperado
	 */
	carregar(pasta: string, idioma: string): Promise<Resultado<CatalogoDeTraducao, CatalogoDeTraducaoIndisponivel>>;
}
