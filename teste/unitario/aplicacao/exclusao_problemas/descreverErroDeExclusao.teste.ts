import { describe, expect, it } from 'vitest';

import { descreverErroDeExclusao } from '@/aplicacao/exclusao_problemas/descreverErroDeExclusao';
import { descreverConfiguracaoRecusada } from '@/aplicacao/exclusao_problemas/erro/descreverConfiguracaoRecusada';
import { descreverDiagnosticoNaoExcluivel } from '@/aplicacao/exclusao_problemas/erro/descreverDiagnosticoNaoExcluivel';
import { descreverSemEditorAtivo } from '@/aplicacao/exclusao_problemas/erro/descreverSemEditorAtivo';
import { descreverSemProblemaNaLinha } from '@/aplicacao/exclusao_problemas/erro/descreverSemProblemaNaLinha';
import type { ErroDeExclusao } from '@/dominio/erro/ErroDeExclusao';

/**
 * Verifica `descreverErroDeExclusao`: cada variante do erro é entregue à função que a descreve. O texto de cada
 * mensagem é conferido no teste da própria função, e aqui só a escolha.
 */
describe('descreverErroDeExclusao', () => {
	/**
	 * Uma linha por variante da união, comparando o resultado com o da função esperada. Se uma variante nova entrar em
	 * `ErroDeExclusao`, a tabela de descritores deixa de compilar antes que este teste possa esquecê-la.
	 */
	it.each<{ erro: ErroDeExclusao; esperado: string }>([
		{
			erro: { tipo: 'configuracaoRecusadaPeloEditor', motivo: 'somente leitura' },
			esperado: descreverConfiguracaoRecusada(),
		},
		{
			erro: { tipo: 'diagnosticoNaoExcluivel' },
			esperado: descreverDiagnosticoNaoExcluivel(),
		},
		{
			erro: { tipo: 'semEditorAtivo' },
			esperado: descreverSemEditorAtivo(),
		},
		{
			erro: { tipo: 'semProblemaNaLinha' },
			esperado: descreverSemProblemaNaLinha(),
		},
	])('entrega o erro $erro.tipo à função que o descreve', ({ erro, esperado }) => {
		expect(descreverErroDeExclusao(erro)).toBe(esperado);
	});
});
