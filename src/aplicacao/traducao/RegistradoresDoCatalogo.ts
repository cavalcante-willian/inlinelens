import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';
import type { RegistradorDeInfo } from '@/aplicacao/portas/log/RegistradorDeInfo';

/** Onde registrar o que aconteceu com cada catálogo de tradução. */
export interface RegistradoresDoCatalogo {
	/** Onde registrar cada catálogo carregado, só com a fonte, a língua e a contagem de modelos. */
	readonly registradorDeInfo: RegistradorDeInfo;
	/** Onde registrar cada catálogo indisponível, só com a fonte, a língua e o motivo. */
	readonly registradorDeAviso: RegistradorDeAviso;
}
