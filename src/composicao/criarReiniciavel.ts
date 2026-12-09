import type { Descartavel } from '@/aplicacao/concorrencia/Descartavel';

import type { ReiniciavelCriado } from './ReiniciavelCriado';

/** O que está montado quando uma montagem falhou: nada, e liberar nada é inofensivo. */
const NADA_MONTADO: Descartavel = {
	dispose: () => undefined,
};

/**
 * Monta um recurso e entrega o meio de montá-lo de novo.
 *
 * Reiniciar libera o recurso atual **antes** de montar o novo: os dois não convivem. Se a nova montagem falhar, a
 * falha sobe a quem reiniciou, e o que está montado passa a ser nada, de modo que liberar depois não libera de novo o
 * recurso antigo.
 *
 * @param montar - monta o recurso e devolve o que o libera; roda agora e a cada reinício
 * @returns o reinício e o descartável que libera o que estiver montado
 */
export function criarReiniciavel(montar: () => Descartavel): ReiniciavelCriado {
	let montado = montar();

	return {
		reiniciar: () => {
			const anterior = montado;
			montado = NADA_MONTADO;
			anterior.dispose();
			montado = montar();
		},
		descartavel: {
			dispose: () => {
				montado.dispose();
			},
		},
	};
}
