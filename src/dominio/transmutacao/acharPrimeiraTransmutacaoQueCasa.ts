import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';

import type { Transmutacao } from './Transmutacao';
import { casarAlvoDaTransmutacao } from './casarAlvoDaTransmutacao';

/**
 * Acha a primeira transmutação, na ordem recebida, cujo alvo casa com o diagnóstico.
 *
 * A ordem é a da configuração: quando duas transmutações atingem o mesmo diagnóstico, vale a que o usuário escreveu
 * primeiro.
 *
 * @param transmutacoes - as transmutações na ordem em que o usuário as escreveu
 * @param diagnostico - o diagnóstico a avaliar
 * @returns a transmutação, ou `undefined` quando nenhuma atinge o diagnóstico
 */
export function acharPrimeiraTransmutacaoQueCasa(
	transmutacoes: readonly Transmutacao[],
	diagnostico: Diagnostico,
): Transmutacao | undefined {
	return transmutacoes.find(transmutacao => casarAlvoDaTransmutacao(transmutacao.alvo, diagnostico));
}
