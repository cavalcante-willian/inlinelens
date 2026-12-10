import type { CatalogoDeTraducao } from '@/dominio/traducao/CatalogoDeTraducao';
import type { CatalogosDeTraducao } from '@/dominio/traducao/CatalogosDeTraducao';

/** O que a carga dos catálogos em segundo plano precisa: como carregar, onde guardar e o que fazer depois. */
export interface PedidoDeCargaEmSegundoPlano {
	/** Carrega os catálogos; é o caso de uso, já com as dependências dele. */
	readonly carregar: () => Promise<CatalogosDeTraducao>;
	/** O mapa que quem desenha lê; a carga o preenche, e ele continua o mesmo objeto. */
	readonly catalogos: Map<string, CatalogoDeTraducao>;
	/** O que fazer quando os catálogos já estão no mapa, ou quando a carga falhou e o mapa ficou como estava. */
	readonly aoConcluir: () => void;
	/** Onde registrar a falha inesperada da carga ou de `aoConcluir`. */
	readonly aoFalhar: (causa: unknown) => void;
}
