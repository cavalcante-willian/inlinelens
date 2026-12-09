import { describe, expect, it } from 'vitest';

import { acrescentarRegraNaListaDeExclusao } from '@/adaptadores/vscode/configuracao/acrescentarRegraNaListaDeExclusao';

/**
 * Verifica `acrescentarRegraNaListaDeExclusao`: a regra vai ao fim de uma lista de textos ou de uma lista ausente, e
 * qualquer outro valor atual recusa a operação, em vez de ser sobrescrito.
 */
describe('acrescentarRegraNaListaDeExclusao', () => {
	/** Sem valor atual, a lista nova é só a regra. */
	it('começa uma lista nova quando não há valor atual', () => {
		expect(acrescentarRegraNaListaDeExclusao(undefined, 'eslint')).toStrictEqual({
			tipo: 'sucesso',
			valor: ['eslint'],
		});
	});

	/** Com uma lista de textos, a regra vai ao fim e as anteriores ficam como estavam, na mesma ordem. */
	it('acrescenta a regra ao fim da lista atual', () => {
		expect(acrescentarRegraNaListaDeExclusao(['ts(2322)', 'eslint'], 'cspell')).toStrictEqual({
			tipo: 'sucesso',
			valor: ['ts(2322)', 'eslint', 'cspell'],
		});
	});

	/** Uma lista vazia, que o usuário escreveu de propósito, é uma lista como as outras. */
	it('acrescenta a regra a uma lista vazia', () => {
		expect(acrescentarRegraNaListaDeExclusao([], 'eslint')).toStrictEqual({ tipo: 'sucesso', valor: ['eslint'] });
	});

	/** A lista recebida não é alterada: a nova é outra, para quem a leu não ver a lista mudar embaixo dele. */
	it('não altera a lista recebida', () => {
		const atuais = ['eslint'];

		acrescentarRegraNaListaDeExclusao(atuais, 'ts');

		expect(atuais).toStrictEqual(['eslint']);
	});

	/** Um valor que não é uma lista de textos recusa a operação, sem a lista nova e sem sobrescrever o do usuário. */
	it.each<{ atuais: unknown }>([
		{ atuais: 'eslint' },
		{ atuais: 42 },
		{ atuais: null },
		{ atuais: { fontes: [] } },
		{ atuais: ['eslint', 7] },
	])('recusa o valor atual $atuais, que não é uma lista de textos', ({ atuais }) => {
		expect(acrescentarRegraNaListaDeExclusao(atuais, 'ts')).toStrictEqual({
			tipo: 'falha',
			erro: {
				tipo: 'configuracaoRecusadaPeloEditor',
				motivo: 'O valor atual de exclusao.fontes não é uma lista de textos, e não foi sobrescrito.',
			},
		});
	});
});
