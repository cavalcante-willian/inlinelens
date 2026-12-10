import type { AtrasoCriado } from '@/adaptadores/atraso/AtrasoCriado';
import type { ConfiguracaoCarregada } from '@/aplicacao/configuracao/ConfiguracaoCarregada';
import type { FonteDeCatalogosDeTraducao } from '@/aplicacao/portas/traducao/FonteDeCatalogosDeTraducao';
import type { CatalogoDeTraducao } from '@/dominio/traducao/CatalogoDeTraducao';

import type { LogCriado } from './LogCriado';

/** Do que a carga dos catálogos da extensão precisa: a configuração, o mapa, a fonte, o atraso e o log. */
export interface DependenciasDeCarregarCatalogosDaExtensao {
	/** A configuração vigente, de onde vem o idioma. */
	readonly carregada: ConfiguracaoCarregada;
	/** O mapa que quem desenha lê, preenchido quando a carga termina. */
	readonly catalogos: Map<string, CatalogoDeTraducao>;
	/** De onde vêm os catálogos. */
	readonly fonte: FonteDeCatalogosDeTraducao;
	/** A estratégia que recebe o pedido da primeira atualização. */
	readonly atraso: AtrasoCriado;
	/** Onde registrar a carga e a falha dela. */
	readonly log: LogCriado;
}
