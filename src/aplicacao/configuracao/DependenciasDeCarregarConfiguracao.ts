import type { LeitorDeConfiguracao } from '@/aplicacao/portas/configuracao/LeitorDeConfiguracao';
import type { RegistradorDeAviso } from '@/aplicacao/portas/log/RegistradorDeAviso';
import type { RegistradorDeInfo } from '@/aplicacao/portas/log/RegistradorDeInfo';
import type { NotificadorDeAviso } from '@/aplicacao/portas/notificacao/NotificadorDeAviso';

import type { FiltroDeAvisoRepetido } from './FiltroDeAvisoRepetido';

/**
 * Do que o caso de uso de carregar a configuração precisa: as portas que ele chama e o filtro que lembra o último
 * aviso mostrado.
 *
 * É a lista de dependências, separada do que o caso de uso faz: acrescentar uma porta muda este arquivo, e mudar a
 * ordem dos passos muda o outro. A composição monta o objeto uma vez e decide o ciclo de vida do filtro.
 */
export interface DependenciasDeCarregarConfiguracao {
	/** De onde vem a configuração crua, como o editor a entrega. */
	readonly leitor: LeitorDeConfiguracao;
	/** Onde registrar a carga, só com contagens. */
	readonly registradorDeInfo: RegistradorDeInfo;
	/** Onde registrar, uma linha por erro, o que foi ignorado. */
	readonly registradorDeAviso: RegistradorDeAviso;
	/** Por onde o usuário é avisado dos erros. */
	readonly notificador: NotificadorDeAviso;
	/** Lembra o último conjunto de erros mostrado, para não repetir o aviso; um por quem carrega. */
	readonly filtro: FiltroDeAvisoRepetido;
}
