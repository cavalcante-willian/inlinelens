import { describe, expect, it } from 'vitest';

import { CONFIGURACAO_PADRAO } from '@/dominio/configuracao/CONFIGURACAO_PADRAO';
import { lerConfiguracaoDeExclusao } from '@/dominio/configuracao/exclusao/lerConfiguracaoDeExclusao';

/**
 * Verifica a leitura do grupo `exclusao`: listas de texto válidas, lista inválida caindo no padrão com erro e
 * conteúdo dos textos fora do escopo da leitura.
 */
describe('lerConfiguracaoDeExclusao', () => {
	/** Sem o grupo `exclusao` na configuração valem as listas vazias padrão, sem erro. */
	it('usa o padrão, sem erro, quando o grupo não foi definido', () => {
		expect(lerConfiguracaoDeExclusao(undefined)).toEqual({ valor: CONFIGURACAO_PADRAO.exclusao, erros: [] });
	});

	/** Todas as listas válidas são lidas como o usuário as escreveu, sem alteração. */
	it('lê todas as listas válidas', () => {
		const bruto = {
			fontes: ['eslint(semi)'],
			mensagens: ['sem uso'],
			expressoes: ['^erro \\d+$'],
			padroesDeArquivo: ['**/*.min.js'],
		};

		expect(lerConfiguracaoDeExclusao(bruto)).toEqual({ valor: bruto, erros: [] });
	});

	/** Cada lista é validada por si: a inválida cai no padrão e gera o seu erro, sem derrubar as outras. */
	it('troca só a lista inválida pelo padrão, com o erro dela', () => {
		const leitura = lerConfiguracaoDeExclusao({
			fontes: ['eslint'],
			mensagens: 'sem uso',
			expressoes: [],
			padroesDeArquivo: [3],
		});

		expect(leitura.valor).toEqual({ fontes: ['eslint'], mensagens: [], expressoes: [], padroesDeArquivo: [] });
		expect(leitura.erros).toEqual([
			{ tipo: 'opcaoInvalida', opcao: 'exclusao.mensagens', recebido: 'sem uso' },
			{ tipo: 'opcaoInvalida', opcao: 'exclusao.padroesDeArquivo', recebido: [3] },
		]);
	});

	/**
	 * Esta leitura só garante que cada opção é uma lista de textos. Fonte sem nome, trecho vazio e expressão que
	 * não compila passam por aqui, e quem os avalia é `montarRegrasDeExclusao`, que ignora só a regra inválida.
	 */
	it('não verifica o conteúdo dos textos: isso é de montarRegrasDeExclusao', () => {
		const bruto = { fontes: ['(sem-fonte)'], mensagens: [''], expressoes: ['('], padroesDeArquivo: [] };

		expect(lerConfiguracaoDeExclusao(bruto)).toEqual({ valor: bruto, erros: [] });
	});

	/** Um grupo que não é objeto é ignorado inteiro, com um erro que diz qual grupo. */
	it('ignora um grupo que não é um objeto, com o erro do grupo', () => {
		expect(lerConfiguracaoDeExclusao(7)).toEqual({
			valor: CONFIGURACAO_PADRAO.exclusao,
			erros: [{ tipo: 'opcaoInvalida', opcao: 'exclusao', recebido: 7 }],
		});
	});
});
