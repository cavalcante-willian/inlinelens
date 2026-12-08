import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';

import { aplicarModelo } from './aplicarModelo';
import { construirValoresDoModelo } from './construirValoresDoModelo';

/**
 * Monta o texto da mensagem inline de uma linha a partir do modelo configurado.
 *
 * As linhas do problema são mostradas em base um (o número que o usuário lê). Variáveis ausentes no diagnóstico (fonte,
 * código) são removidas junto da pontuação que as cerca, como em {@link aplicarModelo}.
 *
 * @param modelo - o modelo, com as variáveis `$mensagem`, `$fonte`, `$codigo` e as demais de {@link aplicarModelo}
 * @param diagnostico - o diagnóstico exibido na linha
 * @param quantidadeNaLinha - o total de diagnósticos da linha, para `$quantidade`
 * @returns o texto pronto; `undefined` se o diagnóstico não tem mensagem, e então não há o que mostrar
 */
export function montarMensagemInline(
	modelo: string,
	diagnostico: Diagnostico,
	quantidadeNaLinha: number,
): string | undefined {
	return diagnostico.mensagem === ''
		? undefined
		: aplicarModelo(modelo, construirValoresDoModelo(diagnostico, quantidadeNaLinha));
}
