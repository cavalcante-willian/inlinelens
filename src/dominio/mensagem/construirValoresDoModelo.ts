import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import { converterLinhaParaExibicao } from '@/dominio/valor/converterLinhaParaExibicao';

import type { ValoresDoModelo } from './ValoresDoModelo';

/**
 * Monta os valores que um modelo de mensagem pode usar a partir de um diagnóstico.
 *
 * As linhas do problema vão em base um (o número que o usuário lê), e a severidade com o nome que o domínio dá a ela.
 *
 * @param diagnostico - o diagnóstico exibido na linha
 * @param quantidadeNaLinha - o total de diagnósticos da linha, para `$quantidade`
 * @returns os valores prontos para virar texto
 */
export function construirValoresDoModelo(diagnostico: Diagnostico, quantidadeNaLinha: number): ValoresDoModelo {
	return {
		mensagem: diagnostico.mensagem,
		fonte: diagnostico.fonte,
		codigo: diagnostico.codigo,
		quantidade: quantidadeNaLinha,
		severidade: diagnostico.severidade,
		linhaInicial: converterLinhaParaExibicao(diagnostico.linhaInicial),
		linhaFinal: converterLinhaParaExibicao(diagnostico.linhaFinal),
	};
}
