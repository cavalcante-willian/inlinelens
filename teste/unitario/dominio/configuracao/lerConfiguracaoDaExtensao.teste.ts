import { describe, expect, it } from 'vitest';

import { CONFIGURACAO_PADRAO } from '@/dominio/configuracao/CONFIGURACAO_PADRAO';
import { lerConfiguracaoDaExtensao } from '@/dominio/configuracao/lerConfiguracaoDaExtensao';

/**
 * Verifica a leitura da configuração inteira: padrão para objeto vazio, valor que nem é objeto e opção inválida que
 * não derruba as demais.
 */
describe('lerConfiguracaoDaExtensao', () => {
	/** Um objeto vazio é uma configuração válida: todas as opções caem no padrão, sem erro. */
	it('devolve a configuração padrão, sem erros, para um objeto vazio', () => {
		expect(lerConfiguracaoDaExtensao({})).toEqual({ configuracao: CONFIGURACAO_PADRAO, erros: [] });
	});

	/**
	 * Se o valor nem é um objeto (`null`, texto, lista), a extensão não para: devolve a configuração padrão
	 * completa e um erro de configuração mal formada.
	 */
	it.each<{ bruta: unknown }>([{ bruta: null }, { bruta: undefined }, { bruta: 'texto' }, { bruta: [1] }])(
		'devolve a configuração padrão completa e um erro quando o valor nem é um objeto: $bruta',
		({ bruta }) => {
			expect(lerConfiguracaoDaExtensao(bruta)).toEqual({
				configuracao: CONFIGURACAO_PADRAO,
				erros: [{ tipo: 'configuracaoMalFormada', recebido: bruta }],
			});
		},
	);

	/**
	 * Cada grupo é lido pelo seu leitor e o resultado é montado numa só configuração; o que não foi definido fica
	 * no padrão.
	 */
	it('lê cada grupo e junta o resultado', () => {
		const leitura = lerConfiguracaoDaExtensao({
			mensagem: { modelo: '$mensagem ($fonte)' },
			exclusao: { fontes: ['eslint'] },
			atraso: { atrasoEmMs: 0 },
		});

		expect(leitura.erros).toEqual([]);
		expect(leitura.configuracao).toEqual({
			mensagem: { ...CONFIGURACAO_PADRAO.mensagem, modelo: '$mensagem ($fonte)' },
			exclusao: { ...CONFIGURACAO_PADRAO.exclusao, fontes: ['eslint'] },
			atraso: { atrasoEmMs: 0 },
		});
	});

	/**
	 * Uma opção inválida não derruba as demais nem os outros grupos: ela vai ao padrão e o erro dela é devolvido
	 * junto, na ordem dos grupos.
	 */
	it('uma opção inválida nunca derruba as demais: ela vai ao padrão e o erro é devolvido', () => {
		const leitura = lerConfiguracaoDaExtensao({
			mensagem: { margem: 'larga', modelo: '[$codigo] $mensagem' },
			atraso: { atrasoEmMs: 'logo' },
		});

		expect(leitura.configuracao.mensagem).toEqual({
			...CONFIGURACAO_PADRAO.mensagem,
			modelo: '[$codigo] $mensagem',
		});
		expect(leitura.configuracao.atraso).toEqual(CONFIGURACAO_PADRAO.atraso);
		expect(leitura.erros.map(erro => erro.tipo)).toEqual(['margemInvalida', 'opcaoInvalida']);
	});
});
