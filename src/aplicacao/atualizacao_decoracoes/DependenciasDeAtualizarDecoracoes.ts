import type { DesenhistaDeDecoracoes } from '@/aplicacao/portas/decoracao/DesenhistaDeDecoracoes';
import type { FonteDeDiagnosticos } from '@/aplicacao/portas/diagnosticos/FonteDeDiagnosticos';
import type { RegistradorDeInfo } from '@/aplicacao/portas/log/RegistradorDeInfo';
import type { CatalogosDeTraducao } from '@/dominio/traducao/CatalogosDeTraducao';

import type { MemoriaDeDecoracoes } from './MemoriaDeDecoracoes';
import type { MemoriaDoLimiteDeMensagens } from './MemoriaDoLimiteDeMensagens';

/**
 * Do que o caso de uso de atualizar as decorações precisa: de onde vêm os diagnósticos, onde desenhar, as memórias do
 * que já foi desenhado e avisado, onde registrar o limite de mensagens e os catálogos de tradução.
 *
 * É a lista de dependências, separada do que o caso de uso faz. A composição cria as memórias uma vez, é dona delas e
 * as entrega também a quem esquece um documento quando ele fecha. Os catálogos também são dela: ela os carrega, e o
 * mapa pode estar vazio quando ainda não carregaram, ou quando o idioma é `original`.
 */
export interface DependenciasDeAtualizarDecoracoes {
	/** De onde vêm os diagnósticos, consultados por documento. */
	readonly fonte: FonteDeDiagnosticos;
	/** Onde as decorações são mostradas. */
	readonly desenhista: DesenhistaDeDecoracoes;
	/** O que cada documento já recebeu, para não reenviar o que não mudou; uma por quem atualiza. */
	readonly memoria: MemoriaDeDecoracoes;
	/** Onde registrar que um documento atingiu o limite de mensagens. */
	readonly registradorDeInfo: RegistradorDeInfo;
	/** Quais documentos já atingiram o limite, para registrá-lo uma vez; uma por quem atualiza. */
	readonly memoriaDoLimite: MemoriaDoLimiteDeMensagens;
	/** Os catálogos de tradução em uso, por fonte; uma fonte sem catálogo mostra a mensagem como a publicou. */
	readonly catalogos: CatalogosDeTraducao;
}
