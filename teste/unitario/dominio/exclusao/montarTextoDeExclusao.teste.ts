import { describe, expect, it } from 'vitest';

import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import { lerExclusaoPorFonte } from '@/dominio/exclusao/lerExclusaoPorFonte';
import { montarTextoDeExclusao } from '@/dominio/exclusao/montarTextoDeExclusao';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';

/**
 * Verifica `montarTextoDeExclusao`: monta `fonte` ou `fonte(codigo)` e recusa o diagnóstico cuja regra não excluiria
 * ele mesmo.
 */
describe('montarTextoDeExclusao', () => {
	/** Sem código, a regra é a fonte inteira: exclui tudo o que ela produz. */
	it('monta só a fonte quando o diagnóstico não tem código', () => {
		const diagnostico = construirDiagnostico({ fonte: 'eslint' });

		expect(montarTextoDeExclusao(diagnostico)).toEqual({ tipo: 'sucesso', valor: 'eslint' });
	});

	/** Com código, a regra é a fonte e o código, para excluir só aquela regra e não tudo da fonte. */
	it('monta a fonte e o código quando o diagnóstico tem código', () => {
		const diagnostico = construirDiagnostico({ fonte: 'eslint', codigo: 'no-unused-vars' });

		expect(montarTextoDeExclusao(diagnostico)).toEqual({ tipo: 'sucesso', valor: 'eslint(no-unused-vars)' });
	});

	/** O código pode ter parênteses: o formato lê o código até o último parêntese, então a regra volta inteira. */
	it('aceita um código com parênteses', () => {
		const diagnostico = construirDiagnostico({ fonte: 'eslint', codigo: 'regra(x)' });

		expect(montarTextoDeExclusao(diagnostico)).toEqual({ tipo: 'sucesso', valor: 'eslint(regra(x))' });
	});

	/** Um código só de espaços não é código: vale a fonte inteira. */
	it('trata o código só de espaços como ausente', () => {
		const diagnostico = construirDiagnostico({ fonte: 'ts', codigo: '   ' });

		expect(montarTextoDeExclusao(diagnostico)).toEqual({ tipo: 'sucesso', valor: 'ts' });
	});

	/** A regra montada, lida de volta, exclui o diagnóstico que a originou: é a garantia que o texto precisa dar. */
	it('devolve um texto que, lido de volta, exclui o próprio diagnóstico', () => {
		const diagnostico = construirDiagnostico({ fonte: 'eslint', codigo: 'semi' });

		const texto = montarTextoDeExclusao(diagnostico);
		const regra = texto.tipo === 'sucesso' ? lerExclusaoPorFonte(texto.valor) : undefined;

		expect(regra?.tipo === 'sucesso' && regra.valor.exclui(diagnostico)).toBe(true);
	});

	/** Sem fonte não há o que excluir: não existe regra por fonte para um diagnóstico anônimo. */
	it.each<{ diagnostico: Diagnostico }>([
		{ diagnostico: construirDiagnostico() },
		{ diagnostico: construirDiagnostico({ fonte: '' }) },
		{ diagnostico: construirDiagnostico({ fonte: '   ' }) },
		{ diagnostico: construirDiagnostico({ codigo: 'semi' }) },
	])('recusa o diagnóstico sem fonte: $diagnostico', ({ diagnostico }) => {
		expect(montarTextoDeExclusao(diagnostico)).toEqual({
			tipo: 'falha',
			erro: { tipo: 'diagnosticoNaoExcluivel' },
		});
	});

	/**
	 * A fonte com parênteses no nome não cabe no formato: `eslint (v8)` lido de volta vira a fonte `eslint` com o
	 * código `v8`, que não exclui o diagnóstico. Com espaços nas bordas, a regra também não o casa. Recusar evita
	 * gravar uma regra que esconderia outra coisa, ou nada.
	 */
	it.each<{ diagnostico: Diagnostico }>([
		{ diagnostico: construirDiagnostico({ fonte: 'eslint (v8)' }) },
		{ diagnostico: construirDiagnostico({ fonte: ' ts ' }) },
	])('recusa o diagnóstico cuja regra não o excluiria: $diagnostico', ({ diagnostico }) => {
		expect(montarTextoDeExclusao(diagnostico)).toEqual({
			tipo: 'falha',
			erro: { tipo: 'diagnosticoNaoExcluivel' },
		});
	});
});
