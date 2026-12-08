import type { Severidade } from '@/dominio/diagnostico/Severidade';

import type { AlvoDaTransmutacao } from './AlvoDaTransmutacao';

/**
 * Uma regra do tipo "se o problema casa com este alvo, mude a severidade dele ou o estilo com que é desenhado".
 *
 * Por exemplo: tratar como aviso um erro que a fonte considera grave demais, ou destacar com outra cor um problema
 * específico.
 */
export interface Transmutacao {
	/** O nome que o usuário deu à transmutação na configuração; é a chave de busca no catálogo. */
	readonly identificador: string;
	/** Quais diagnósticos a transmutação atinge. */
	readonly alvo: AlvoDaTransmutacao;
	/** A nova severidade, quando a transmutação muda a gravidade; `undefined` mantém a original. */
	readonly severidade?: Severidade;
	/** Propriedades de estilo (nome → valor), repassadas sem interpretação a quem desenha; `undefined` não muda. */
	readonly estilo?: Readonly<Record<string, string>>;
}
