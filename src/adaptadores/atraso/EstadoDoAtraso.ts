import type { Documento } from '@/dominio/valor/Documento';

/**
 * O que um atraso lembra entre um evento de diagnósticos e a atualização que ele agenda.
 *
 * É só dado: quem acumula, quem reinicia o temporizador, quem entrega e quem descarta são funções em arquivos próprios,
 * que recebem este estado. A fábrica que monta o atraso cria um por atraso e é a dona dele. As duas partes são
 * coleções mudadas por método (`add`, `clear`), e não campos reatribuídos, porque uma função não reatribui o que
 * recebe por parâmetro.
 */
export interface EstadoDoAtraso {
	/** O temporizador que vai entregar a atualização: um só, ou nenhum quando não há atualização agendada. */
	readonly temporizadores: Set<ReturnType<typeof setTimeout>>;
	/** Os documentos cujos diagnósticos mudaram desde a última atualização entregue, sem repetição. */
	readonly pendentes: Set<Documento>;
}
