import type { DecoracaoDeLinha } from '@/aplicacao/portas/decoracao/DecoracaoDeLinha';

import type { OpcaoDeDecoracao } from './OpcaoDeDecoracao';
import { montarRenderOptionsDaMensagem } from './montarRenderOptionsDaMensagem';

/**
 * Monta a opção de uma decoração, dado o intervalo da linha dela.
 *
 * Sem mensagem, a linha mantém só o realce, que é do tipo de decoração: `renderOptions` é **omitido**, e não
 * esvaziado, porque um objeto vazio ainda cria um estilo no editor. O intervalo é entregue por quem chama, para a
 * função não depender da classe do editor e rodar em Node.
 *
 * @param intervalo - o intervalo da linha, como o editor o espera
 * @param decoracao - o que desenhar na linha
 * @returns a opção para entregar a `setDecorations`
 */
export function montarOpcaoDeDecoracao<I>(intervalo: I, decoracao: DecoracaoDeLinha): OpcaoDeDecoracao<I> {
	return decoracao.texto === undefined
		? { range: intervalo }
		: { range: intervalo, renderOptions: montarRenderOptionsDaMensagem(decoracao.texto, decoracao.margem) };
}
