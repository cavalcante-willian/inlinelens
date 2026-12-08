import { describe, expect, it } from 'vitest';

import type { ConfiguracaoDeExclusao } from '@/dominio/configuracao/exclusao/ConfiguracaoDeExclusao';
import { montarRegrasDeExclusao } from '@/dominio/exclusao/montarRegrasDeExclusao';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';

/** Configuração de exclusão sem nenhuma lista preenchida, base que cada teste completa só no que importa. */
const VAZIA: ConfiguracaoDeExclusao = { fontes: [], mensagens: [], expressoes: [], padroesDeArquivo: [] };

/**
 * Verifica a montagem das regras a partir das listas de texto: uma regra por texto válido, e a inválida ignorada
 * sozinha, com o erro dela.
 */
describe('montarRegrasDeExclusao', () => {
	/** Uma configuração sem listas preenchidas não gera regras nem erros. */
	it('não monta regra nem erro para uma configuração vazia', () => {
		expect(montarRegrasDeExclusao(VAZIA)).toEqual({ valor: [], erros: [] });
	});

	/**
	 * Cada texto válido (fonte, trecho ou expressão) vira uma regra, e cada regra exclui o que o texto descreve e
	 * só isso.
	 */
	it('monta uma regra por texto válido, e cada uma exclui o que o texto descreve', () => {
		const montagem = montarRegrasDeExclusao({
			...VAZIA,
			fontes: ['eslint(semi)'],
			mensagens: ['sem uso'],
			expressoes: ['^cannot find'],
		});
		const excluidoPor = (alvo: Parameters<typeof construirDiagnostico>[0]): number =>
			montagem.valor.filter(regra => regra.exclui(construirDiagnostico(alvo))).length;

		expect(montagem.erros).toEqual([]);
		expect(montagem.valor).toHaveLength(3);
		expect(excluidoPor({ fonte: 'eslint', codigo: 'semi' })).toBe(1);
		expect(excluidoPor({ mensagem: 'variável SEM USO' })).toBe(1);
		expect(excluidoPor({ mensagem: "Cannot find name 'x'" })).toBe(1);
		expect(excluidoPor({ fonte: 'ts', mensagem: 'outra coisa' })).toBe(0);
	});

	/**
	 * Uma regra inválida é ignorada sozinha: o erro dela é devolvido, na ordem fontes, mensagens e expressões, e
	 * as válidas continuam valendo.
	 */
	it('ignora só a regra inválida e devolve o erro dela, sem perder as demais', () => {
		const montagem = montarRegrasDeExclusao({
			...VAZIA,
			fontes: ['(sem-fonte)', 'ts'],
			mensagens: ['  ', 'sem uso'],
			expressoes: ['(', 'erro \\d+'],
		});

		expect(montagem.valor).toHaveLength(3);
		expect(montagem.erros).toEqual([
			{ tipo: 'exclusaoSemFonte', origem: '(sem-fonte)' },
			{ tipo: 'opcaoInvalida', opcao: 'exclusao.mensagens', recebido: '  ' },
			{ tipo: 'expressaoRegularInvalida', origem: '(' },
		]);
	});
});
