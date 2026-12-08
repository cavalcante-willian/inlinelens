import { describe, expect, it } from 'vitest';

import { CONFIGURACAO_PADRAO } from '@/dominio/configuracao/CONFIGURACAO_PADRAO';
import { lerConfiguracaoDeMensagem } from '@/dominio/configuracao/mensagem/lerConfiguracaoDeMensagem';

/**
 * Verifica a leitura do grupo `mensagem`: opções válidas, a inválida caindo no padrão sozinha e os erros acumulados.
 */
describe('lerConfiguracaoDeMensagem', () => {
	/** Sem o grupo `mensagem` na configuração valem as opções padrão, sem erro. */
	it('usa o padrão, sem erro, quando o grupo não foi definido', () => {
		expect(lerConfiguracaoDeMensagem(undefined)).toEqual({ valor: CONFIGURACAO_PADRAO.mensagem, erros: [] });
	});

	/** Lê todas as opções válidas, inclusive `maximoDeMensagens` igual a zero (sem limite). */
	it('lê todas as opções válidas', () => {
		const bruto = { modelo: '[$codigo] $mensagem', maximoDeCaracteres: 80, maximoDeMensagens: 0, margem: '2ch' };

		expect(lerConfiguracaoDeMensagem(bruto)).toEqual({ valor: bruto, erros: [] });
	});

	/**
	 * Cada opção é lida por si: a inválida (`maximoDeCaracteres` igual a zero) volta ao padrão sozinha e as demais
	 * valem como o usuário escreveu.
	 */
	it('mantém as opções válidas e troca só a inválida pelo padrão, com o erro dela', () => {
		const leitura = lerConfiguracaoDeMensagem({
			modelo: '$mensagem ($fonte)',
			maximoDeCaracteres: 0,
			maximoDeMensagens: 50,
			margem: '3ch',
		});

		expect(leitura.valor).toEqual({
			modelo: '$mensagem ($fonte)',
			maximoDeCaracteres: CONFIGURACAO_PADRAO.mensagem.maximoDeCaracteres,
			maximoDeMensagens: 50,
			margem: '3ch',
		});
		expect(leitura.erros).toEqual([{ tipo: 'opcaoInvalida', opcao: 'mensagem.maximoDeCaracteres', recebido: 0 }]);
	});

	/**
	 * Com todas as opções inválidas a configuração inteira cai no padrão e todos os erros vêm, na ordem das
	 * opções; a margem inválida devolve o erro próprio de margem.
	 */
	it('acumula os erros de todas as opções inválidas', () => {
		const leitura = lerConfiguracaoDeMensagem({
			modelo: '',
			maximoDeCaracteres: 'muito',
			maximoDeMensagens: -1,
			margem: 'larga',
		});

		expect(leitura.valor).toEqual(CONFIGURACAO_PADRAO.mensagem);
		expect(leitura.erros.map(erro => erro.tipo)).toEqual([
			'opcaoInvalida',
			'opcaoInvalida',
			'opcaoInvalida',
			'margemInvalida',
		]);
	});

	/** Um grupo que não é objeto é ignorado inteiro, com o erro do grupo. */
	it('ignora um grupo que não é um objeto, com o erro do grupo', () => {
		expect(lerConfiguracaoDeMensagem('texto')).toEqual({
			valor: CONFIGURACAO_PADRAO.mensagem,
			erros: [{ tipo: 'opcaoInvalida', opcao: 'mensagem', recebido: 'texto' }],
		});
	});
});
