import { describe, expect, it } from 'vitest';

import { descreverErroDeConfiguracao } from '@/aplicacao/configuracao/descreverErroDeConfiguracao';
import { descreverConfiguracaoMalFormada } from '@/aplicacao/configuracao/erro/descreverConfiguracaoMalFormada';
import { descreverExclusaoSemFonte } from '@/aplicacao/configuracao/erro/descreverExclusaoSemFonte';
import { descreverExpressaoRegularInvalida } from '@/aplicacao/configuracao/erro/descreverExpressaoRegularInvalida';
import { descreverIdiomaInvalido } from '@/aplicacao/configuracao/erro/descreverIdiomaInvalido';
import { descreverLinhaInvalida } from '@/aplicacao/configuracao/erro/descreverLinhaInvalida';
import { descreverMargemInvalida } from '@/aplicacao/configuracao/erro/descreverMargemInvalida';
import { descreverOpcaoInvalida } from '@/aplicacao/configuracao/erro/descreverOpcaoInvalida';
import type { ErroDeConfiguracao } from '@/dominio/erro/ErroDeConfiguracao';

/**
 * Verifica `descreverErroDeConfiguracao`: cada variante do erro é entregue à função que a descreve. O texto de cada
 * mensagem é conferido no teste da própria função, e aqui só a escolha.
 */
describe('descreverErroDeConfiguracao', () => {
	/**
	 * Uma linha por variante da união, comparando o resultado com o da função esperada. Se uma variante nova entrar em
	 * `ErroDeConfiguracao`, a tabela de descritores deixa de compilar antes que este teste possa esquecê-la.
	 */
	it.each<{ erro: ErroDeConfiguracao; esperado: string }>([
		{
			erro: { tipo: 'configuracaoMalFormada', recebido: 42 },
			esperado: descreverConfiguracaoMalFormada(),
		},
		{
			erro: { tipo: 'exclusaoSemFonte', origem: '(regra)' },
			esperado: descreverExclusaoSemFonte({ tipo: 'exclusaoSemFonte', origem: '(regra)' }),
		},
		{
			erro: { tipo: 'expressaoRegularInvalida', origem: '[' },
			esperado: descreverExpressaoRegularInvalida({ tipo: 'expressaoRegularInvalida', origem: '[' }),
		},
		{
			erro: { tipo: 'idiomaInvalido', recebido: 'klingon' },
			esperado: descreverIdiomaInvalido(),
		},
		{
			erro: { tipo: 'linhaInvalida', recebido: -1 },
			esperado: descreverLinhaInvalida(),
		},
		{
			erro: { tipo: 'margemInvalida', recebido: '4' },
			esperado: descreverMargemInvalida(),
		},
		{
			erro: { tipo: 'opcaoInvalida', opcao: 'mensagem.modelo', recebido: '' },
			esperado: descreverOpcaoInvalida({ tipo: 'opcaoInvalida', opcao: 'mensagem.modelo', recebido: '' }),
		},
	])('entrega o erro $erro.tipo à função que o descreve', ({ erro, esperado }) => {
		expect(descreverErroDeConfiguracao(erro)).toBe(esperado);
	});
});
