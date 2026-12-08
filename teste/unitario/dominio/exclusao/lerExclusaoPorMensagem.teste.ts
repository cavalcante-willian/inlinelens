import { describe, expect, it } from 'vitest';

import { lerExclusaoPorMensagem } from '@/dominio/exclusao/lerExclusaoPorMensagem';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';

/**
 * Verifica a leitura de uma exclusão por trecho: a regra do trecho, e a recusa do trecho vazio, que esconderia todas
 * as mensagens.
 */
describe('lerExclusaoPorMensagem', () => {
	/** O trecho vira a regra que exclui a mensagem que o contém. */
	it('devolve a regra do trecho, que exclui a mensagem que o contém', () => {
		const leitura = lerExclusaoPorMensagem('sem uso');

		expect(
			leitura.tipo === 'sucesso' && leitura.valor.exclui(construirDiagnostico({ mensagem: 'Variável sem uso' })),
		).toBe(true);
	});

	/**
	 * Um trecho vazio ou só de espaços casaria com toda mensagem e esconderia tudo, por isso é recusado, com o
	 * erro da opção `exclusao.mensagens`.
	 */
	it.each<{ texto: string }>([{ texto: '' }, { texto: '   ' }, { texto: '\t' }])(
		'recusa o trecho vazio, que esconderia todas as mensagens: "$texto"',
		({ texto }) => {
			expect(lerExclusaoPorMensagem(texto)).toEqual({
				tipo: 'falha',
				erro: { tipo: 'opcaoInvalida', opcao: 'exclusao.mensagens', recebido: texto },
			});
		},
	);
});
