import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import type { DiagnosticoNaoExcluivel } from '@/dominio/erro/DiagnosticoNaoExcluivel';
import type { Resultado } from '@/dominio/resultado/Resultado';

import { lerExclusaoPorFonte } from './lerExclusaoPorFonte';

/**
 * Monta o texto da regra que exclui um diagnóstico: a fonte e, quando há, o código, como `fonte` ou `fonte(codigo)`.
 *
 * É o caminho inverso de `lerExclusaoPorFonte`, e só devolve o texto se lê-lo de volta dá uma regra que de fato exclui
 * o diagnóstico. Assim uma fonte que o formato não consegue escrever (com parênteses no nome, ou com espaços nas
 * bordas) não vira uma regra que exclui outra coisa em silêncio. Um código em branco conta como ausente.
 *
 * @param diagnostico - o problema que o usuário quer esconder
 * @returns o texto da regra, ou {@link DiagnosticoNaoExcluivel} quando o diagnóstico não tem fonte ou ela não cabe
 */
export function montarTextoDeExclusao(diagnostico: Diagnostico): Resultado<string, DiagnosticoNaoExcluivel> {
	const codigo = diagnostico.codigo ?? '';
	const sufixoDoCodigo = codigo.trim() === '' ? '' : `(${codigo})`;
	const texto = `${diagnostico.fonte ?? ''}${sufixoDoCodigo}`;
	const leitura = lerExclusaoPorFonte(texto);
	return leitura.tipo === 'sucesso' && leitura.valor.exclui(diagnostico)
		? { tipo: 'sucesso', valor: texto }
		: { tipo: 'falha', erro: { tipo: 'diagnosticoNaoExcluivel' } };
}
