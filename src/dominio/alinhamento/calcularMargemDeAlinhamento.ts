import type { ParametrosDeAlinhamento } from './ParametrosDeAlinhamento';
import { calcularMargemPorColunaDeFim } from './calcularMargemPorColunaDeFim';
import { calcularMargemPorColunaDeInicio } from './calcularMargemPorColunaDeInicio';

/**
 * Escolhe a estratégia de alinhamento e devolve quantas células de margem separam o fim da linha da mensagem.
 *
 * A coluna de início tem prioridade sobre a de fim; sem nenhuma das duas, não há alinhamento. Em todos os casos a
 * margem nunca é menor que a margem mínima.
 *
 * @param parametros - as medidas da linha e da mensagem, em células de tela
 * @returns a margem, em células; nunca menor que a margem mínima
 */
export function calcularMargemDeAlinhamento(parametros: ParametrosDeAlinhamento): number {
	const { colunaVisualDaLinha, colunaDeInicio, colunaDeFim, tamanhoDaMensagem, preenchimentoHorizontal } = parametros;
	const margemDoAlinhamento =
		calcularMargemPorColunaDeInicio(colunaVisualDaLinha, colunaDeInicio) ??
		calcularMargemPorColunaDeFim(colunaVisualDaLinha, colunaDeFim, tamanhoDaMensagem, preenchimentoHorizontal) ??
		0;
	return Math.max(parametros.margemMinima, margemDoAlinhamento);
}
