import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import { casarExpressaoComMensagem } from '@/dominio/mensagem/casarExpressaoComMensagem';

import type { AlvoDaTransmutacao } from './AlvoDaTransmutacao';

/**
 * Diz se um diagnóstico cumpre todos os critérios presentes de um alvo.
 *
 * Um alvo sem nenhum critério não casa com nada. Um critério presente que o diagnóstico não tem (a fonte ou o código
 * ausentes) **não casa**: o critério nunca é ignorado por falta do campo, o que faria uma transmutação atingir
 * diagnósticos que ela não pediu.
 *
 * @param alvo - os critérios da transmutação
 * @param diagnostico - o diagnóstico a avaliar
 * @returns `true` quando há ao menos um critério e todos os presentes casam
 */
export function casarAlvoDaTransmutacao(alvo: AlvoDaTransmutacao, diagnostico: Diagnostico): boolean {
	const criterios = [
		alvo.fonte === undefined ? undefined : diagnostico.fonte === alvo.fonte,
		alvo.codigo === undefined ? undefined : diagnostico.codigo === alvo.codigo,
		alvo.trechoDaMensagem === undefined
			? undefined
			: diagnostico.mensagem.toLowerCase().includes(alvo.trechoDaMensagem.toLowerCase()),
		alvo.expressaoDaMensagem === undefined
			? undefined
			: casarExpressaoComMensagem(alvo.expressaoDaMensagem, diagnostico.mensagem),
	].filter((criterio): criterio is boolean => criterio !== undefined);
	return criterios.length > 0 && criterios.every(casou => casou);
}
