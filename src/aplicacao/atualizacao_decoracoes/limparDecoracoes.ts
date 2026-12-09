import type { Documento } from '@/dominio/valor/Documento';

import type { DependenciasDeLimparDecoracoes } from './DependenciasDeLimparDecoracoes';
import { filtrarDecoracoesRepetidas } from './filtrarDecoracoesRepetidas';

/**
 * O caso de uso de limpar as decorações de um documento, como ao desligar a extensão para ele.
 *
 * Entrega ao desenhista a lista vazia, mas só se o documento tinha decorações: um documento já limpo não gera chamada.
 * Passar pelo filtro também faz a memória lembrar o documento como vazio, então a próxima atualização redesenha tudo,
 * mesmo com os mesmos diagnósticos de antes.
 *
 * @param dependencias - o desenhista e a memória do que já foi desenhado
 * @param documento - o documento a limpar
 */
export function limparDecoracoes(dependencias: DependenciasDeLimparDecoracoes, documento: Documento): void {
	const { desenhista, memoria } = dependencias;

	filtrarDecoracoesRepetidas(memoria, documento, []).forEach(vazias => {
		desenhista.desenhar(documento, vazias);
	});
}
