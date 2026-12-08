/**
 * Os critérios que um diagnóstico precisa cumprir para ser alvo de uma transmutação. Todo critério presente tem de
 * casar (um E entre eles); um critério ausente não é avaliado.
 */
export interface AlvoDaTransmutacao {
	/** A fonte do diagnóstico, comparada exatamente. Um diagnóstico sem fonte nunca casa com este critério. */
	readonly fonte?: string;
	/** O código do diagnóstico, comparado exatamente. Um diagnóstico sem código nunca casa com este critério. */
	readonly codigo?: string;
	/** Um trecho de texto que a mensagem contém, sem diferenciar maiúsculas de minúsculas. */
	readonly trechoDaMensagem?: string;
	/** Uma expressão regular já compilada (sem `g` e `y`), aplicada só ao começo da mensagem. */
	readonly expressaoDaMensagem?: RegExp;
}
