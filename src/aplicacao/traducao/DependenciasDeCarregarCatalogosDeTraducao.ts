import type { FonteDeCatalogosDeTraducao } from '@/aplicacao/portas/traducao/FonteDeCatalogosDeTraducao';

import type { RegistradoresDoCatalogo } from './RegistradoresDoCatalogo';

/**
 * Do que o caso de uso de carregar os catálogos de tradução precisa: de onde vêm os catálogos e onde registrar o que
 * aconteceu com cada um.
 *
 * É a lista de dependências, separada do que o caso de uso faz. A composição monta o objeto a cada montagem.
 */
export interface DependenciasDeCarregarCatalogosDeTraducao extends RegistradoresDoCatalogo {
	/** De onde vêm os catálogos, por fonte e por língua. */
	readonly fonte: FonteDeCatalogosDeTraducao;
}
